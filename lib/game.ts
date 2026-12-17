import { FACE_COUNT } from "./faces";
import { layoutFor, LAYOUTS, spotsFor } from "./layouts";
import {
  buildLinks,
  deal,
  easeOf,
  isFree,
  reshuffle,
  shuffled,
  SLOTS,
  type Links,
  type Spot,
  type Tray,
} from "./rules";

export type Mode = "level" | "daily";
export type Difficulty = "Normal" | "Hard" | "Super hard";
/** gathering and scattering are the two halves of the shuffle animation */
export type Phase = "playing" | "gathering" | "scattering" | "won" | "lost";
interface Move {
  tiles: number[];
  tray: Tray;
  points: number;
}

/** What is saved between visits */
export interface SavedGame {
  mode: Mode;
  level: number;
  spots: Spot[];
  faces: number[];
  live: boolean[];
  tray: Tray;
  /** Tiles that stay face down until they are free */
  hidden: boolean[];
  score: number;
  topCombo: number;
  helps: number;
  history: Move[];
}
export interface GameState extends SavedGame {
  links: Links[];
  phase: Phase;
  hinted: number[];
  combo: number;
  lastMatch: number;
  message: string;
  /** Goes up each time a level starts, so animations know to run again */
  round: number;
  /** Tiles just brought back by undo */
  restored: number[];
}
export type Action =
  | { type: "start"; game: SavedGame }
  | { type: "take"; tiles: number[]; now: number }
  | { type: "undo" }
  | { type: "hint"; tiles: number[] }
  | { type: "gather" }
  | { type: "scatter" }
  | { type: "settle" }
  | { type: "say"; text: string };

const COMBO_MS = 7000;
const EMPTY: Tray = Array(SLOTS).fill(null);

export const difficultyOf = (level: number, mode: Mode = "level"): Difficulty =>
  mode === "daily" || level % 6 === 3 ? "Hard" : level % 6 === 0 ? "Super hard" : "Normal";
export const dailyLevel = (day: number) => (day % LAYOUTS.length) + 1;

export function newGame(level: number, mode: Mode = "level"): SavedGame {
  const spots = spotsFor(level),
    n = spots.length / 2,
    difficulty = difficultyOf(level, mode),
    hard = difficulty !== "Normal";
  // Early levels use fewer pictures, so more tiles match each other.
  const kinds = hard
    ? Math.min(FACE_COUNT, n)
    : Math.min(FACE_COUNT, Math.max(8, Math.round(n * Math.min(1, 0.55 + level * 0.035))));
  const set = shuffled(Array.from({ length: FACE_COUNT }, (_, i) => i)).slice(0, kinds);
  const pairs = Array.from({ length: n }, (_, i) => set[i % kinds]);
  const links = buildLinks(spots);
  let { faces } = deal(spots, pairs);
  // Harder levels: deal several boards, try each one out, and keep the one closest to the difficulty we want.
  if (hard) {
    const target = difficulty === "Hard" ? 0.4 : 0.15;
    let closest = Infinity;
    for (let i = 0; i < 24; i++) {
      const board = deal(spots, pairs, [], difficulty === "Hard" ? 2 : 3).faces,
        distance = Math.abs(easeOf(links, board) - target);
      if (distance < closest) {
        closest = distance;
        faces = board;
      }
    }
  }
  const live = spots.map(() => true),
    chance = { Normal: 0, Hard: 0.35, "Super hard": 0.7 }[difficulty];
  const hidden = spots.map((_, i) => !isFree(links, live, i) && Math.random() < chance);
  return {
    mode,
    level,
    spots,
    faces,
    live,
    hidden,
    tray: EMPTY,
    score: 0,
    topCombo: 0,
    helps: 0,
    history: [],
  };
}
export const toSaved = ({
  mode,
  level,
  spots,
  faces,
  live,
  hidden,
  tray,
  score,
  topCombo,
  helps,
  history,
}: GameState): SavedGame => ({
  mode,
  level,
  spots,
  faces,
  live,
  hidden,
  tray,
  score,
  topCombo,
  helps,
  history,
});
export const starsFor = (helps: number) => (helps === 0 ? 3 : helps <= 2 ? 2 : 1);
export const pairsLeft = (g: Pick<SavedGame, "live" | "tray">) =>
  (g.live.filter(Boolean).length + g.tray.filter((t) => t !== null).length) / 2;

/** Moves tiles into the tray. A tile that meets its match there clears both. */
function take(state: GameState, tiles: number[], now: number): GameState {
  const live = [...state.live],
    tray = [...state.tray];
  let { combo, score, lastMatch } = state;
  for (const tile of tiles) {
    live[tile] = false;
    const match = tray.findIndex((t) => t !== null && state.faces[t] === state.faces[tile]);
    if (match < 0) {
      tray[tray.indexOf(null)] = tile;
      continue;
    }
    tray[match] = null;
    combo = now - lastMatch < COMBO_MS ? combo + 1 : 1;
    lastMatch = now;
    score += 100 * Math.min(combo, 9);
  }
  const phase: Phase = !live.some(Boolean) ? "won" : tray.includes(null) ? "playing" : "lost";
  return {
    ...state,
    live,
    tray,
    combo,
    lastMatch,
    score,
    phase,
    topCombo: Math.max(state.topCombo, combo),
    history: [...state.history, { tiles, tray: state.tray, points: score - state.score }],
    hinted: [],
    restored: [],
    message: tray.filter((t) => t !== null).length === SLOTS - 1 ? "Careful, only one empty slot left." : "",
  };
}

export function reducer(state: GameState | null, action: Action): GameState | null {
  if (action.type === "start") {
    const { game } = action;
    return {
      ...game,
      links: buildLinks(game.spots),
      phase: "playing",
      hinted: [],
      combo: 0,
      lastMatch: -Infinity,
      restored: [],
      round: (state?.round ?? 0) + 1,
      message:
        game.level === 1 && game.mode === "level"
          ? "Tap a free tile, then its match."
          : layoutFor(game.level).name,
    };
  }
  if (!state) return state;
  switch (action.type) {
    case "take":
      return take(state, action.tiles, action.now);
    case "undo": {
      const move = state.history.at(-1);
      if (!move) return state;
      return {
        ...state,
        live: state.live.map((l, i) => l || move.tiles.includes(i)),
        tray: move.tray,
        score: state.score - move.points,
        history: state.history.slice(0, -1),
        phase: "playing",
        combo: 0,
        lastMatch: -Infinity,
        hinted: [],
        restored: move.tiles,
        message: "",
      };
    }
    case "hint":
      return { ...state, helps: state.helps + 1, hinted: action.tiles };
    case "gather":
      return {
        ...state,
        phase: "gathering",
        helps: state.helps + 1,
        history: [],
        combo: 0,
        hinted: [],
        restored: [],
      };
    case "scatter":
      return {
        ...state,
        faces: reshuffle(state.spots, state.live, state.faces, state.tray),
        phase: "scattering",
      };
    case "settle":
      return { ...state, phase: "playing", message: "Tiles shuffled." };
    case "say":
      return { ...state, message: action.text };
  }
}
