/** The rules of the game. Pure functions with no React or browser code, so they are easy to test. */

/** Position in tile units. z is the layer. */
export interface Spot {
  x: number;
  y: number;
  z: number;
}
/** For each tile: the tiles on top of it, and its neighbours on each side. */
export interface Links {
  on: number[];
  left: number[];
  right: number[];
}
/** Tiles waiting for a match. Filling every slot loses the level. */
export type Tray = (number | null)[];
export const SLOTS = 4;

export function buildLinks(spots: Spot[]): Links[] {
  return spots.map((a, i) => {
    const links: Links = { on: [], left: [], right: [] };
    spots.forEach((b, j) => {
      if (i === j || Math.abs(a.y - b.y) >= 1) return;
      const dx = b.x - a.x;
      if (b.z > a.z && Math.abs(dx) < 1) links.on.push(j);
      if (b.z === a.z && Math.abs(dx) < 1.5) links[dx < 0 ? "left" : "right"].push(j);
    });
    return links;
  });
}

/** A tile is free when nothing lies on it and its left or right side is open. */
export function isFree(links: Links[], live: boolean[], i: number): boolean {
  const { on, left, right } = links[i],
    there = (j: number) => live[j];
  return live[i] && !on.some(there) && !(left.some(there) && right.some(there));
}
export const freeTiles = (links: Links[], live: boolean[]) =>
  live.flatMap((_, i) => (isFree(links, live, i) ? [i] : []));

/** The tiles that stop this one from being played: those on top, or else those beside it. */
export function blockers(links: Links[], live: boolean[], i: number) {
  const on = links[i].on.filter((j) => live[j]);
  return {
    covered: on.length > 0,
    tiles: on.length ? on : [...links[i].left, ...links[i].right].filter((j) => live[j]),
  };
}

export function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Deals pictures so the board can always be cleared. It plays a game on the bare shape, taking free tiles one by
 * one, and gives each tile a picture as it goes. The order it used is therefore a solution, and is returned for tests.
 * @param waiting pictures already in the tray
 * @param hold how many tiles the solution may keep waiting at once. More makes a harder board.
 */
export function deal(
  spots: Spot[],
  pairs: number[],
  waiting: number[] = [],
  hold = 1,
): { faces: number[]; order: number[] } {
  const links = buildLinks(spots),
    live = spots.map(() => true),
    faces: number[] = Array(spots.length),
    order: number[] = [];
  const todo = shuffled(pairs),
    open = [...waiting];
  const place = (face: number) => {
    // Prefer higher tiles, with some luck, so tall stacks do not get left until last.
    let best = -1,
      score = -1;
    for (const i of freeTiles(links, live)) {
      const s = spots[i].z + Math.random() * 1.5;
      if (s > score) {
        score = s;
        best = i;
      }
    }
    live[best] = false;
    faces[best] = face;
    order.push(best);
  };
  while (order.length < spots.length) {
    const close =
      open.length > 0 && (open.length >= hold || !todo.length || Math.random() < (hold > 1 ? 0.2 : 0.45));
    if (close) place(open.splice(Math.floor(Math.random() * open.length), 1)[0]);
    else {
      const face = todo.pop()!;
      place(face);
      open.push(face);
    }
  }
  return { faces, order };
}

/** New pictures for the tiles still on the board. Keeps the tray, and always leaves a board that can be cleared. */
export function reshuffle(spots: Spot[], live: boolean[], faces: number[], tray: Tray): number[] {
  const ids = live.flatMap((l, i) => (l ? [i] : [])),
    counts = new Map<number, number>();
  for (const i of ids) counts.set(faces[i], (counts.get(faces[i]) ?? 0) + 1);
  const pairs = [...counts].flatMap(([face, n]) => Array<number>(Math.floor(n / 2)).fill(face));
  const dealt = deal(
      ids.map((i) => spots[i]),
      pairs,
      trayFaces(tray, faces),
    ).faces,
    next = [...faces];
  ids.forEach((i, k) => {
    next[i] = dealt[k];
  });
  return next;
}
export const trayFaces = (tray: Tray, faces: number[]) => tray.flatMap((i) => (i === null ? [] : [faces[i]]));

/** A move that costs nothing: a match for the tray, or two free tiles that match each other. */
function easyMoves(links: Links[], live: boolean[], faces: number[], waiting: number[]): number[][] {
  const free = freeTiles(links, live),
    matches = free.filter((i) => waiting.includes(faces[i]));
  if (matches.length) return matches.map((i) => [i]);
  return free.flatMap((a, n) => free.slice(n + 1).flatMap((b) => (faces[a] === faces[b] ? [[a, b]] : [])));
}
function apply(move: number[], live: boolean[], faces: number[], waiting: number[]) {
  for (const i of move) {
    live[i] = false;
    const at = waiting.indexOf(faces[i]);
    if (at >= 0) waiting.splice(at, 1);
    else waiting.push(faces[i]);
  }
}

/** If the rest of the board can be cleared with easy moves only, returns them in order. */
export function easyFinish(links: Links[], live: boolean[], faces: number[], tray: Tray): number[][] | null {
  const l = [...live],
    waiting = trayFaces(tray, faces),
    moves: number[][] = [];
  while (l.some(Boolean)) {
    const move = easyMoves(links, l, faces, waiting)[0];
    if (!move) return null;
    moves.push(move);
    apply(move, l, faces, waiting);
  }
  return moves;
}

/** Finds the tiles to point at for a hint, by playing the rest out at random a few times. */
export function bestMove(
  links: Links[],
  live: boolean[],
  faces: number[],
  tray: Tray,
  budgetMs = 150,
): number[] | undefined {
  const waiting = trayFaces(tray, faces),
    easy = easyMoves(links, live, faces, waiting);
  if (easy[0]?.length === 1) return easy[0];
  const singles = waiting.length < SLOTS - 1 ? freeTiles(links, live).map((i) => [i]) : [];
  const options = [...shuffled(easy), ...shuffled(singles)],
    stop = performance.now() + budgetMs;
  let best = options[0],
    fewest = Infinity;
  while (options.length > 1 && performance.now() < stop) {
    for (const option of options) {
      const l = [...live],
        w = [...waiting];
      let move: number[] | undefined = option;
      while (move) {
        apply(move, l, faces, w);
        const next = easyMoves(links, l, faces, w),
          free = next.length ? next : w.length < SLOTS - 1 ? freeTiles(links, l).map((i) => [i]) : [];
        move = free[Math.floor(Math.random() * free.length)];
      }
      const left = l.filter(Boolean).length;
      if (left === 0) return option;
      if (left < fewest) {
        fewest = left;
        best = option;
      }
      if (performance.now() > stop) break;
    }
  }
  return best;
}

/** The magnet pulls a match from anywhere, even from under other tiles. It helps the tray first. */
export function magnetMove(live: boolean[], faces: number[], tray: Tray): number[] | undefined {
  const onBoard = (face: number) => live.flatMap((l, i) => (l && faces[i] === face ? [i] : []));
  const waiting = trayFaces(tray, faces).at(-1);
  if (waiting !== undefined) return onBoard(waiting).slice(0, 1);
  const first = live.findIndex(Boolean);
  return first < 0 ? undefined : onBoard(faces[first]).slice(0, 2);
}

/** How often someone who plays quickly, taking any match they see, clears this board. 1 is easy, 0 is very hard. */
export function easeOf(links: Links[], faces: number[], games = 24): number {
  let wins = 0;
  for (let g = 0; g < games; g++) {
    const live = faces.map(() => true),
      waiting: number[] = [];
    while (waiting.length < SLOTS && live.some(Boolean)) {
      const free = freeTiles(links, live),
        matches = free.filter((i) => waiting.includes(faces[i])),
        twins = matches.length ? [] : free.filter((i) => free.some((j) => j !== i && faces[j] === faces[i]));
      const from = matches.length ? matches : twins.length ? twins : free;
      apply([from[Math.floor(Math.random() * from.length)]], live, faces, waiting);
    }
    if (waiting.length < SLOTS) wins++;
  }
  return wins / games;
}
