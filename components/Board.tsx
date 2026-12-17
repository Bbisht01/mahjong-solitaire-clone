"use client";
import {
  useImperativeHandle,
  type Ref,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type MouseEvent,
} from "react";
import type { Refusal } from "@/hooks/useGame";
import { useSize } from "@/hooks/useSize";
import { animate } from "@/lib/animate";
import type { GameState } from "@/lib/game";
import { fitBoard, stackOrder, type Geometry } from "@/lib/geometry";
import { isFree, type Spot } from "@/lib/rules";
import { WORLDS, type Deal } from "@/lib/stage/worlds";
import { Tile } from "./Tile";

/** What the flying tiles need to know about the board */
export interface BoardHandle {
  rectOf(spot: Spot): DOMRect | null;
  shake(): void;
}
interface Props {
  ref: Ref<BoardHandle>;
  state: GameState;
  refusal: Refusal | null;
  world: number;
  hiddenTiles: boolean;
  onTap(tile: number): void;
  onGathered(): void;
  onSettled(): void;
}

/** Each world brings its tiles in a different way. */
function entrance(deal: Deal, p: Spot, geo: Geometry): { from: string; delay: number; easing: string } {
  const W = innerWidth,
    H = innerHeight,
    r = Math.random() - 0.5,
    layer = p.z * 170;
  switch (deal) {
    case "drop":
      return {
        from: `translateY(${-H * 0.9}px) rotate(${r * 40}deg)`,
        delay: layer + (p.x + p.y + 8) * 28,
        easing: "cubic-bezier(.3,1.25,.5,1)",
      };
    case "rise":
      return {
        from: `translateY(${H * 0.8}px) scale(.4)`,
        delay: layer + Math.hypot(p.x, p.y) * 70,
        easing: "cubic-bezier(.2,1.2,.4,1)",
      };
    case "flip":
      return {
        from: "perspective(600px) rotateY(180deg) scale(0)",
        delay: layer + (p.x + 5) * 70,
        easing: "cubic-bezier(.3,1.4,.5,1)",
      };
    case "wind":
      return {
        from: `translate(${-W}px,${r * H * 0.7}px) rotate(${r * 200 - 300}deg)`,
        delay: layer + (p.y + 6) * 45 + r * 90,
        easing: "cubic-bezier(.15,.9,.3,1)",
      };
    case "spiral":
      return {
        from: `rotate(200deg) translate(${(p.x < 0 ? -1 : 1) * W * 0.6}px,${(p.y < 0 ? -1 : 1) * H * 0.5}px) scale(1.6)`,
        delay: layer + (Math.atan2(p.y + 0.5, p.x + 0.5) + Math.PI) * 75,
        easing: "cubic-bezier(.2,.9,.3,1)",
      };
    case "burst":
      return {
        from: `translate(${-(p.x + 0.5) * geo.w}px,${-(p.y + 0.5) * geo.h}px) scale(0) rotate(${r * 720}deg)`,
        delay: layer + Math.random() * 180,
        easing: "cubic-bezier(.2,1.5,.4,1)",
      };
  }
}

export function Board({
  ref: handle,
  state,
  refusal,
  world,
  hiddenTiles,
  onTap,
  onGathered,
  onSettled,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const size = useSize(ref);
  const { level, spots, faces, hidden, live, links, phase, round, restored } = state;
  const geo = useMemo(() => (size ? fitBoard(size, level, spots) : null), [size, level, spots]);
  const ready = geo !== null;

  // Animations need the board as it is when they begin, without starting again whenever it changes.
  const latest = useRef({ spots, geo, world });
  useLayoutEffect(() => {
    latest.current = { spots, geo, world };
  });
  const tileElements = () =>
    [...ref.current!.querySelectorAll<HTMLElement>("[data-tile]")].map((el) => ({
      el,
      spot: latest.current.spots[Number(el.dataset.tile)],
    }));

  useLayoutEffect(() => {
    if (!ready) return;
    const { deal } = WORLDS[latest.current.world],
      tiles = tileElements();
    for (const { el, spot } of tiles) {
      const { from, delay, easing } = entrance(deal, spot, latest.current.geo!);
      void animate(
        el,
        [
          { transform: from, opacity: 0 },
          { opacity: 1, offset: 0.35 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 720, delay: Math.max(0, delay), easing },
      );
    }
    return () => tiles.forEach(({ el }) => el.getAnimations().forEach((a) => a.cancel()));
  }, [round, ready]);

  useLayoutEffect(() => {
    for (const i of restored) {
      const el = ref.current!.querySelector(`[data-tile="${i}"]`);
      if (el)
        void animate(
          el,
          [
            { transform: "scale(0) rotate(-90deg)", opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 320, easing: "cubic-bezier(.2,1.4,.4,1)" },
        );
    }
  }, [restored]);

  // Shuffle: every tile spins into the middle, changes place and picture, then flies back out.
  useLayoutEffect(() => {
    if ((phase !== "gathering" && phase !== "scattering") || !ready) return;
    let cancelled = false;
    const box = ref.current!,
      g = latest.current.geo!,
      gathering = phase === "gathering",
      tiles = tileElements();
    const moves = tiles.map(({ el, spot }, k) => {
      const middle = `translate(${(box.clientWidth - g.w) / 2 - g.left(spot)}px,${(box.clientHeight - g.h) / 2 - g.top(spot)}px) rotate(${360 + Math.random() * 120}deg) scale(.7)`;
      const frames = [{ transform: "none" }, { transform: middle }];
      return gathering
        ? animate(el, frames, { duration: 480, delay: k * 4, easing: "ease-in", fill: "both" })
        : animate(el, frames.reverse(), { duration: 560, delay: k * 4, easing: "cubic-bezier(.2,1.2,.4,1)" });
    });
    void Promise.all(moves).then(() => {
      if (!cancelled) (gathering ? onGathered : onSettled)();
    });
    return () => {
      cancelled = true;
      tiles.forEach(({ el }) => el.getAnimations().forEach((a) => a.cancel()));
    };
  }, [phase, ready, onGathered, onSettled]);

  useEffect(() => {
    const el = refusal && ref.current!.querySelector(`[data-tile="${refusal.tile}"]`);
    if (el)
      void animate(
        el,
        [0, -5, 5, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 300 },
      );
  }, [refusal]);

  useImperativeHandle(
    handle,
    () => ({
      rectOf(spot) {
        const box = ref.current?.getBoundingClientRect(),
          g = latest.current.geo;
        return box && g ? new DOMRect(box.left + g.left(spot), box.top + g.top(spot), g.w, g.h) : null;
      },
      shake: () =>
        void animate(
          ref.current!,
          [0, -5, 5, -3, 2, 0].map((v) => ({ transform: `translate(${v}px,${-v * 0.6}px)` })),
          { duration: 260 },
        ),
    }),
    [],
  );

  function handleClick(e: MouseEvent) {
    const tile = (e.target as Element).closest<HTMLElement>("[data-tile]");
    if (tile) onTap(Number(tile.dataset.tile));
  }

  return (
    <main
      ref={ref}
      className="board"
      aria-label="Game board"
      onClick={handleClick}
      style={
        geo ? ({ "--w": `${geo.w}px`, "--h": `${geo.h}px`, "--d": `${geo.d}px` } as CSSProperties) : undefined
      }
    >
      {geo &&
        spots.map(
          (p, i) =>
            live[i] && (
              <Tile
                key={`${round}-${i}`}
                index={i}
                face={faces[i]}
                left={geo.left(p)}
                top={geo.top(p)}
                order={stackOrder(p)}
                blocked={!isFree(links, live, i)}
                down={hiddenTiles && hidden[i] && !isFree(links, live, i)}
                hinted={state.hinted.includes(i)}
                wall={refusal?.blockers.includes(i) ?? false}
              />
            ),
        )}
    </main>
  );
}
