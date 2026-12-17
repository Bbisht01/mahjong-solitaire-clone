"use client";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { newGame, pairsLeft, reducer, toSaved, type Mode } from "@/lib/game";
import { recordPairs, recordWin, spend, type Progress, type Result } from "@/lib/progress";
import { bestMove, blockers, easyFinish, freeTiles, isFree, magnetMove, type Spot } from "@/lib/rules";
import { sfx } from "@/lib/sound";

/** Tiles in the air: one going to a tray slot, or a pair meeting in the middle when slot is null. */
export interface Flight {
  id: number;
  items: { face: number; spot: Spot }[];
  slot: number | null;
  clears: boolean;
  combo: number;
  points: number;
}
/** A tap on a tile that cannot be played yet */
export interface Refusal {
  tile: number;
  blockers: number[];
}

/** @param active false while a menu is open, so nothing moves behind it */
export function useGame(
  progress: Progress | null,
  update: (change: (p: Progress) => Progress) => void,
  active: boolean,
) {
  const [state, dispatch] = useReducer(reducer, null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const flightId = useRef(0);
  const phase = state?.phase,
    round = state?.round,
    message = state?.message;

  function start(level: number, mode: Mode, fresh = false) {
    const saved = progress?.games[mode];
    setFlights([]);
    setRefusal(null);
    setResult(null);
    sfx.deal();
    dispatch({ type: "start", game: !fresh && saved?.level === level ? saved : newGame(level, mode) });
  }
  useEffect(() => {
    if (!state || state.phase === "gathering") return;
    const over = state.phase === "won" || state.phase === "lost";
    update((p) => ({ ...p, games: { ...p.games, [state.mode]: over ? undefined : toSaved(state) } }));
  }, [state, update]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => dispatch({ type: "say", text: "" }), 3200);
    return () => clearTimeout(timer);
  }, [message, round]);
  useEffect(() => {
    if (!refusal) return;
    const timer = setTimeout(() => setRefusal(null), 550);
    return () => clearTimeout(timer);
  }, [refusal]);

  function take(tiles: number[], base = progress) {
    if (!state || !base) return;
    const action = { type: "take", tiles, now: performance.now() } as const,
      next = reducer(state, action)!;
    const match = state.tray.findIndex((t) => t !== null && state.faces[t] === state.faces[tiles[0]]),
      single = tiles.length === 1;
    const items = tiles
      .map((i) => ({ face: state.faces[i], spot: state.spots[i] }))
      .sort((a, b) => a.spot.x - b.spot.x);
    const flight: Flight = {
      id: ++flightId.current,
      items,
      slot: single ? (match < 0 ? state.tray.indexOf(null) : match) : null,
      clears: !single || match >= 0,
      combo: next.combo,
      points: next.score - state.score,
    };
    dispatch(action);
    setFlights((f) => [...f, flight]);
    sfx.tap();
    const counted = recordPairs(base, pairsLeft(state) - pairsLeft(next), next.combo);
    if (next.phase === "won") {
      const won = recordWin(counted, next);
      setResult(won.result);
      update(() => won.progress);
    } else update(() => counted);
  }

  function tap(tile: number) {
    if (!state || !progress || state.phase !== "playing" || !state.live[tile]) return;
    const { links, live, faces, tray } = state;
    if (!isFree(links, live, tile)) {
      const { covered, tiles } = blockers(links, live, tile);
      sfx.blocked();
      setRefusal({ tile, blockers: tiles });
      return dispatch({
        type: "say",
        text: covered ? "There is a tile on top of that one." : "That tile is blocked on both sides.",
      });
    }
    const inTray = tray.some((t) => t !== null && faces[t] === faces[tile]);
    const twin =
      progress.settings.autoMatch && !inTray
        ? freeTiles(links, live).find((i) => i !== tile && faces[i] === faces[tile])
        : undefined;
    take(twin === undefined ? [tile] : [tile, twin]);
  }

  const can = (boost: "shuffle" | "magnet" | "hint") =>
    state?.phase === "playing" && progress !== null && progress.boosts[boost] > 0;
  function hint() {
    if (!can("hint") || !state || state.hinted.length) return;
    const tiles = bestMove(state.links, state.live, state.faces, state.tray);
    if (tiles) {
      sfx.match(3);
      update((p) => spend(p, "hint"));
      dispatch({ type: "hint", tiles });
    }
  }
  function shuffle() {
    if (can("shuffle")) {
      sfx.shuffle();
      update((p) => spend(p, "shuffle"));
      dispatch({ type: "gather" });
    }
  }
  function magnet() {
    const tiles = can("magnet") && state ? magnetMove(state.live, state.faces, state.tray) : undefined;
    if (tiles) {
      sfx.magnet();
      take(tiles, spend(progress!, "magnet"));
    }
  }
  /** Also works after losing, to take back the last tile. */
  function undo() {
    if (
      !state?.history.length ||
      !progress?.boosts.undo ||
      (state.phase !== "playing" && state.phase !== "lost")
    )
      return;
    sfx.tap();
    setFlights([]);
    update((p) => spend(p, "undo"));
    dispatch({ type: "undo" });
  }

  // When only a few tiles are left and no decisions, finish the board for the player.
  const auto = progress?.settings.autoComplete ?? false;
  const latestTake = useRef(take);
  useEffect(() => {
    latestTake.current = take;
  });
  useEffect(() => {
    if (
      !auto ||
      !active ||
      !state ||
      state.phase !== "playing" ||
      !state.history.length ||
      state.live.filter(Boolean).length > 8
    )
      return;
    const move = easyFinish(state.links, state.live, state.faces, state.tray)?.[0];
    if (!move) return;
    const timer = setTimeout(() => latestTake.current(move), 420);
    return () => clearTimeout(timer);
  }, [state, active, auto]);

  const landFlight = useCallback((id: number) => setFlights((f) => f.filter((x) => x.id !== id)), []);
  const scatter = useCallback(() => dispatch({ type: "scatter" }), []);
  const settle = useCallback(() => dispatch({ type: "settle" }), []);
  return {
    state,
    phase,
    round,
    flights,
    refusal,
    result,
    start,
    tap,
    undo,
    hint,
    shuffle,
    magnet,
    landFlight,
    scatter,
    settle,
  };
}
export type Game = ReturnType<typeof useGame>;
