import { FACE_COUNT, TILE_SETS, type TileSet } from "./faces";
import { starsFor, type GameState, type Mode, type SavedGame } from "./game";
import { WORLDS } from "./stage/worlds";

export type Boost = "shuffle" | "magnet" | "hint" | "undo";
export type Boosts = Record<Boost, number>;
export interface Settings {
  music: boolean;
  sound: boolean;
  voice: boolean;
  vibration: boolean;
  /** Finish the last few tiles when no decisions are left */
  autoComplete: boolean;
  /** Take both tiles when the match is also free */
  autoMatch: boolean;
  hiddenTiles: boolean;
  /** Falling petals, rain and snow */
  weather: boolean;
  tiles: TileSet;
  /** A world, or null to change with each level */
  background: number | null;
}
/** Counts for today. They start again at midnight. */
interface Today {
  day: number;
  pairs: number;
  wins: number;
  combo: number;
  daily: boolean;
  claimed: string[];
}
export interface Progress {
  unlocked: number;
  best: Record<number, number>;
  stars: Record<number, number>;
  games: Partial<Record<Mode, SavedGame>>;
  settings: Settings;
  boosts: Boosts;
  today: Today;
  /** Wins in a row, up to the next gift */
  streak: number;
  pieces: number;
  pairs: number;
  wins: number;
  topCombo: number;
  dailyWins: number;
  name: string;
  avatar: number;
}

export const dayNumber = (date = new Date()) =>
  Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
const newDay = (day: number): Today => ({ day, pairs: 0, wins: 0, combo: 0, daily: false, claimed: [] });
export const FRESH: Progress = {
  unlocked: 1,
  best: {},
  stars: {},
  games: {},
  settings: {
    music: true,
    sound: true,
    voice: true,
    vibration: true,
    autoComplete: true,
    autoMatch: false,
    hiddenTiles: true,
    weather: true,
    tiles: "classic",
    background: null,
  },
  boosts: { shuffle: 3, magnet: 3, hint: 5, undo: 10 },
  today: newDay(0),
  streak: 0,
  pieces: 0,
  pairs: 0,
  wins: 0,
  topCombo: 0,
  dailyWins: 0,
  name: "Player",
  avatar: 26,
};

export const PIECES = 9;
export const STREAK = 3;
const addBoosts = (a: Boosts, b: Partial<Boosts>): Boosts => ({
  shuffle: a.shuffle + (b.shuffle ?? 0),
  magnet: a.magnet + (b.magnet ?? 0),
  hint: a.hint + (b.hint ?? 0),
  undo: a.undo + (b.undo ?? 0),
});
export const refreshDay = (p: Progress): Progress =>
  p.today.day === dayNumber() ? p : { ...p, today: newDay(dayNumber()) };
export const spend = (p: Progress, boost: Boost): Progress => ({
  ...p,
  boosts: { ...p.boosts, [boost]: p.boosts[boost] - 1 },
});

/* ---------- Daily tasks and awards ---------- */
export interface Task {
  id: string;
  text: string;
  goal: number;
  done(p: Progress): number;
  reward: Partial<Boosts>;
}
export const TASKS: Task[] = [
  { id: "win", text: "Clear a level", goal: 1, done: (p) => p.today.wins, reward: { hint: 2 } },
  { id: "pairs", text: "Match 40 pairs", goal: 40, done: (p) => p.today.pairs, reward: { undo: 3 } },
  { id: "combo", text: "Reach a combo of 6", goal: 6, done: (p) => p.today.combo, reward: { shuffle: 1 } },
  {
    id: "daily",
    text: "Clear the daily board",
    goal: 1,
    done: (p) => Number(p.today.daily),
    reward: { magnet: 1 },
  },
];
export const canClaim = (p: Progress, t: Task) => t.done(p) >= t.goal && !p.today.claimed.includes(t.id);
export const claim = (p: Progress, t: Task): Progress =>
  canClaim(p, t)
    ? {
        ...p,
        boosts: addBoosts(p.boosts, t.reward),
        today: { ...p.today, claimed: [...p.today.claimed, t.id] },
      }
    : p;

export const totalStars = (p: Progress) => Object.values(p.stars).reduce((a, b) => a + b, 0);
export const AWARDS: { name: string; text: string; goal: number; done(p: Progress): number }[] = [
  { name: "First steps", text: "Clear your first board", goal: 1, done: (p) => p.wins },
  {
    name: "World traveller",
    text: "Reach level 7, after visiting every world",
    goal: 7,
    done: (p) => p.unlocked,
  },
  { name: "Matchmaker", text: "Match 500 pairs", goal: 500, done: (p) => p.pairs },
  { name: "Quick hands", text: "Reach a combo of 12", goal: 12, done: (p) => p.topCombo },
  { name: "Star collector", text: "Collect 30 stars", goal: 30, done: totalStars },
  { name: "Every day counts", text: "Clear 7 daily boards", goal: 7, done: (p) => p.dailyWins },
  { name: "Picture perfect", text: "Finish a picture puzzle", goal: PIECES, done: (p) => p.pieces },
  { name: "Grand master", text: "Clear all 12 layouts", goal: 12, done: (p) => Object.keys(p.stars).length },
];

/* ---------- Results ---------- */
export interface Result {
  mode: Mode;
  level: number;
  score: number;
  topCombo: number;
  stars: number;
  record: boolean;
  gift: boolean;
  picture: boolean;
}

export function recordPairs(p: Progress, pairs: number, combo: number): Progress {
  if (!pairs) return p;
  const q = refreshDay(p);
  return {
    ...q,
    pairs: q.pairs + pairs,
    topCombo: Math.max(q.topCombo, combo),
    today: { ...q.today, pairs: q.today.pairs + pairs, combo: Math.max(q.today.combo, combo) },
  };
}
export function recordWin(p: Progress, g: GameState): { progress: Progress; result: Result } {
  const q = refreshDay(p),
    { mode, level, score, topCombo } = g,
    stars = starsFor(g.helps),
    isLevel = mode === "level",
    best = q.best[level] ?? 0;
  const gift = q.streak + 1 >= STREAK,
    pieces = Math.min(q.pieces + 1, PIECES * WORLDS.length),
    picture = pieces > q.pieces && pieces % PIECES === 0;
  let boosts = addBoosts(q.boosts, { undo: 1 });
  if (gift) boosts = addBoosts(boosts, { shuffle: 1, magnet: 1, hint: 1 });
  if (picture) boosts = addBoosts(boosts, { shuffle: 2, magnet: 2 });
  return {
    result: { mode, level, score, topCombo, stars, gift, picture, record: isLevel && score > best },
    progress: {
      ...q,
      boosts,
      pieces,
      streak: gift ? 0 : q.streak + 1,
      wins: q.wins + 1,
      dailyWins: q.dailyWins + Number(!isLevel && !q.today.daily),
      today: { ...q.today, wins: q.today.wins + 1, daily: q.today.daily || !isLevel },
      games: { ...q.games, [mode]: undefined },
      ...(isLevel && {
        unlocked: Math.max(q.unlocked, level + 1),
        best: { ...q.best, [level]: Math.max(best, score) },
        stars: { ...q.stars, [level]: Math.max(q.stars[level] ?? 0, stars) },
      }),
    },
  };
}

/* ---------- Saving ---------- */
const KEY = "mahjong-solitaire-v2",
  OLD_KEY = "mahjong-solitaire-v1";
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Fills gaps in saved data and drops anything of the wrong type, so an old or damaged save cannot break the game. */
export function clean(data: unknown): Progress {
  if (!isRecord(data)) return FRESH;
  const match = <T extends object>(base: T, from: unknown): T =>
    Object.fromEntries(
      Object.entries(base).map(([k, v]) => [
        k,
        isRecord(from) &&
        typeof from[k] === typeof v &&
        from[k] !== null &&
        Array.isArray(from[k]) === Array.isArray(v)
          ? from[k]
          : v,
      ]),
    ) as T;
  const p = match(FRESH, data);
  p.settings = match(FRESH.settings, data.settings);
  p.boosts = match(FRESH.boosts, data.boosts);
  p.today = match(FRESH.today, data.today);
  const bg = isRecord(data.settings) ? data.settings.background : null;
  p.settings.background = typeof bg === "number" && bg in WORLDS ? bg : null;
  if (!Object.hasOwn(TILE_SETS, p.settings.tiles)) p.settings.tiles = "classic";
  p.games = Object.fromEntries(
    Object.entries(p.games).filter(
      ([, g]) => isRecord(g) && Array.isArray(g.tray) && Array.isArray(g.hidden),
    ),
  );
  p.unlocked = Math.max(1, Math.floor(p.unlocked));
  p.name = p.name.slice(0, 16);
  p.avatar = Math.min(FACE_COUNT - 1, Math.max(0, Math.floor(p.avatar)));
  return refreshDay(p);
}
/** Joins two saves, such as this phone and the cloud, keeping the best of each. */
export function merge(a: Progress, b: Progress): Progress {
  const best = (x: Record<number, number>, y: Record<number, number>) => {
    const out = { ...x };
    for (const [k, v] of Object.entries(y)) out[Number(k)] = Math.max(out[Number(k)] ?? 0, v);
    return out;
  };
  const ahead = b.wins > a.wins ? b : a;
  return {
    ...ahead,
    settings: a.settings,
    unlocked: Math.max(a.unlocked, b.unlocked),
    best: best(a.best, b.best),
    stars: best(a.stars, b.stars),
    pieces: Math.max(a.pieces, b.pieces),
    pairs: Math.max(a.pairs, b.pairs),
    topCombo: Math.max(a.topCombo, b.topCombo),
    dailyWins: Math.max(a.dailyWins, b.dailyWins),
  };
}
export function loadProgress(): Progress {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? "null"));
  } catch {
    return refreshDay(FRESH);
  }
}
export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private mode: progress lasts until the page closes */
  }
}
/** A short text that carries progress to another device, without the board in play. */
export const toCode = (p: Progress) =>
  "MJ2." +
  btoa(
    Array.from(new TextEncoder().encode(JSON.stringify({ ...p, games: {} })), (b) =>
      String.fromCharCode(b),
    ).join(""),
  );
export function fromCode(code: string): Progress | null {
  try {
    if (!code.trim().startsWith("MJ2.")) return null;
    return clean(
      JSON.parse(
        new TextDecoder().decode(Uint8Array.from(atob(code.trim().slice(4)), (c) => c.charCodeAt(0))),
      ),
    );
  } catch {
    return null;
  }
}
