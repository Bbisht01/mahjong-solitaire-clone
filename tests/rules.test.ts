import { describe, expect, it } from "vitest";
import { FACE_COUNT, TILE_SETS } from "@/lib/faces";
import { difficultyOf, newGame, pairsLeft, reducer, type GameState } from "@/lib/game";
import { LAYOUTS, spotsFor } from "@/lib/layouts";
import { clean, FRESH, fromCode, merge, recordWin, toCode } from "@/lib/progress";
import { bestMove, buildLinks, deal, easyFinish, freeTiles, isFree, magnetMove } from "@/lib/rules";

const start = (level = 1) => reducer(null, { type: "start", game: newGame(level) })!;
const take = (s: GameState, ...tiles: number[]) => reducer(s, { type: "take", tiles, now: 0 })!;
/** A three-tile-per-face board laid out in one open row of separate tiles, so every tile is free. */
const open = (faces: number[]): GameState => {
  const spots = faces.map((_, i) => ({ x: i * 3, y: 0, z: 0 }));
  return {
    ...start(),
    spots,
    faces,
    live: faces.map(() => true),
    hidden: faces.map(() => false),
    links: buildLinks(spots),
  };
};

describe("free tiles", () => {
  const row = [0, 1, 2].map((x) => ({ x, y: 0, z: 0 })),
    links = buildLinks(row);
  it("blocks a tile with neighbours on both sides", () =>
    expect(freeTiles(links, [true, true, true])).toEqual([0, 2]));
  it("frees it when one side opens", () => expect(isFree(links, [false, true, true], 1)).toBe(true));
  it("blocks a tile that has another half over it", () =>
    expect(
      isFree(
        buildLinks([
          { x: 0, y: 0, z: 0 },
          { x: 0.5, y: 0.5, z: 1 },
        ]),
        [true, true],
        0,
      ),
    ).toBe(false));
});

describe.each(LAYOUTS.map((l, i) => [l.name, i + 1] as const))("%s", (_, level) => {
  const spots = spotsFor(level);
  it("has an even number of tiles in different places", () => {
    expect(spots.length % 2).toBe(0);
    expect(new Set(spots.map((p) => `${p.x},${p.y},${p.z}`)).size).toBe(spots.length);
  });
  it.each([1, 2])("can be cleared without filling the tray (hold %i)", (hold) => {
    const { faces, order } = deal(
      spots,
      Array.from({ length: spots.length / 2 }, (_, i) => i % 20),
      [],
      hold,
    );
    let s: GameState = { ...start(level), faces };
    for (const tile of order) {
      expect(isFree(s.links, s.live, tile)).toBe(true);
      s = take(s, tile);
      expect(s.phase).not.toBe("lost");
    }
    expect(s.phase).toBe("won");
  });
  it("is won by following hints", () => {
    let s = start(level);
    for (let m; s.phase === "playing" && (m = bestMove(s.links, s.live, s.faces, s.tray, 60));)
      s = take(s, ...m);
    if (difficultyOf(level) === "Normal") expect(s.phase).toBe("won");
  });
});

describe("tray", () => {
  it("clears a pair", () => {
    const s = take(take(open([1, 2, 1, 2]), 0), 2);
    expect(s).toMatchObject({ tray: [null, null, null, null], score: 100, phase: "playing" });
  });
  it("loses when four different tiles wait", () =>
    expect(take(take(take(take(open([1, 2, 3, 4, 1, 2, 3, 4]), 0), 1), 2), 3).phase).toBe("lost"));
  it("can take back the losing tile", () => {
    const three = take(take(take(open([1, 2, 3, 4, 1, 2, 3, 4]), 0), 1), 2);
    expect(reducer(take(three, 3), { type: "undo" })).toMatchObject({
      phase: "playing",
      tray: three.tray,
      live: three.live,
    });
  });
  it("shuffles into a board that still works with the tray", () => {
    for (let i = 0; i < 30; i++) {
      let s = start(5);
      s = take(s, freeTiles(s.links, s.live)[0]);
      const before = [...s.faces].sort();
      s = reducer(s, { type: "scatter" })!;
      expect([...s.faces].sort()).toEqual(before);
      for (const face of new Set(s.faces))
        expect(
          (s.live.filter((l, t) => l && s.faces[t] === face).length +
            s.tray.filter((t) => t !== null && s.faces[t] === face).length) %
            2,
        ).toBe(0);
    }
  });
});

describe("helpers", () => {
  it("magnet always clears a pair", () => {
    let s = start(7);
    const n = pairsLeft(s);
    s = take(s, ...magnetMove(s.live, s.faces, s.tray)!);
    expect(pairsLeft(s)).toBe(n - 1);
    s = take(s, freeTiles(s.links, s.live)[0]);
    const m = pairsLeft(s),
      waiting = s.tray.some((t) => t !== null);
    s = take(s, ...magnetMove(s.live, s.faces, s.tray)!);
    expect(waiting && pairsLeft(s) === m - 1).toBe(true);
  });
  it("only finishes by itself when no decisions are left", () => {
    const s = open([1, 2, 1, 2]);
    expect(easyFinish(s.links, s.live, s.faces, s.tray)).toHaveLength(2);
    const stack = { ...open([1, 2, 1, 2]), links: buildLinks([0, 1, 2, 3].map((z) => ({ x: 0, y: 0, z }))) };
    expect(easyFinish(stack.links, stack.live, stack.faces, stack.tray)).toBeNull();
  });
  it("tile sets are interchangeable", () => {
    for (const { faces } of Object.values(TILE_SETS)) {
      expect(faces).toHaveLength(FACE_COUNT);
      expect(new Set(faces.map((f) => f.name)).size).toBe(FACE_COUNT);
    }
  });
});

describe("progress", () => {
  it("survives a trip through a code", () => {
    const p = { ...clean({}), unlocked: 9, name: "桜" };
    expect(fromCode(toCode(p))).toEqual(p);
  });
  it("rejects nonsense", () => {
    expect(fromCode("hello")).toBeNull();
    expect(
      clean({ unlocked: "x", boosts: 4, settings: { tiles: "toString", background: 99 } }),
    ).toMatchObject({ unlocked: 1, boosts: FRESH.boosts, settings: FRESH.settings });
  });
  it("keeps the best of two saves", () =>
    expect(
      merge(
        { ...FRESH, unlocked: 3, stars: { 1: 3 } },
        { ...FRESH, unlocked: 5, wins: 4, stars: { 1: 1, 2: 2 } },
      ),
    ).toMatchObject({ unlocked: 5, wins: 4, stars: { 1: 3, 2: 2 } }));
  it("gives a gift after three wins in a row", () => {
    let p = clean({});
    const gifts = [1, 2, 3].map((l) => {
      const r = recordWin(p, start(l));
      p = r.progress;
      return r.result.gift;
    });
    expect(gifts).toEqual([false, false, true]);
    expect(p).toMatchObject({ streak: 0, unlocked: 4, pieces: 3 });
  });
});
