import type { Spot } from "./rules";

/** A row is a number of tiles, or a string where X is a tile and . is a gap. Rows and layers are centred. */
type Row = number | string;
interface Layout {
  name: string;
  layers: Row[][];
}

export const LAYOUTS: Layout[] = [
  {
    name: "Stepping stones",
    layers: [
      [4, 6, 6, 4],
      [2, 2],
    ],
  },
  { name: "Little pyramid", layers: [[6, 6, 6, 6], [4, 4], [2]] },
  {
    name: "Diamond",
    layers: [
      [2, 4, 6, 6, 4, 2],
      [2, 4, 4, 2],
      [2, 2],
    ],
  },
  {
    name: "Butterfly",
    layers: [
      ["XX...XX", "XXX.XXX", "XXX.XXX", "XXX.XXX", "XX...XX"],
      ["X.....X", "XX...XX", "XX...XX", "X.....X"],
      ["X.....X", "X.....X"],
    ],
  },
  {
    name: "Temple",
    layers: [
      [4, 6, 8, 8, 6, 4],
      [4, 4, 4, 4],
      [2, 2],
    ],
  },
  {
    name: "Four towers",
    layers: [
      ["XXX.XXX", "XXX.XXX", "X.....X", "XXX.XXX", "XXX.XXX"],
      ["XX...XX", "XX...XX", "", "XX...XX", "XX...XX"],
      ["X.....X", "X.....X", "", "X.....X", "X.....X"],
      ["X.....X", "", "", "", "X.....X"],
    ],
  },
  {
    name: "Hourglass",
    layers: [
      [8, 6, 4, 4, 6, 8],
      [6, 4, 2, 2, 4, 6],
      [4, 2, "", "", 2, 4],
    ],
  },
  {
    name: "Lake",
    layers: [
      ["XXXXXXXX", "XXXXXXXX", "XX....XX", "XX....XX", "XXXXXXXX", "XXXXXXXX"],
      ["XXXXXXX", "X.....X", "X.....X", "X.....X", "XXXXXXX"],
      ["XX..XX", "X....X", "X....X", "XX..XX"],
    ],
  },
  {
    name: "Crossroads",
    layers: [
      ["..XXXX..", "..XXXX..", "XXXXXXXX", "XXXXXXXX", "..XXXX..", "..XXXX.."],
      [2, 2, 6, 6, 2, 2],
      [2, 4, 4, 2],
      [2, 2],
    ],
  },
  {
    name: "Dragon",
    layers: [
      ["XXXX....", "XXXXXX..", "..XXXXXX", "..XXXXXX", "XXXXXX..", "XXXXXXXX", "....XXXX"],
      ["XX......", "XXXX....", "...XXXX.", "...XXXX.", "XXXX....", "....XXXX", ".....XX."],
      ["........", "XX......", "....XX..", "....XX..", "XX......", ".....XX.", "........"],
    ],
  },
  {
    name: "Fortress",
    layers: [
      [8, 8, 8, 8, 8, 8, 8],
      ["XXXXXX", "X....X", "X....X", "X....X", "XXXXXX"],
      ["XX..XX", "X....X", "X....X", "XX..XX"],
      ["X....X", "X....X"],
    ],
  },
  {
    name: "Great mountain",
    layers: [
      [6, 8, 8, 8, 8, 8, 6],
      [6, 6, 6, 6, 6],
      [4, 4, 4],
      [2, 2],
    ],
  },
];

export const layoutFor = (level: number) => LAYOUTS[(level - 1) % LAYOUTS.length];

export function spotsFor(level: number): Spot[] {
  return layoutFor(level).layers.flatMap((rows, z) =>
    rows.flatMap((row, r) => {
      const cells = typeof row === "number" ? "X".repeat(row) : row;
      return [...cells].flatMap((cell, i) =>
        cell === "X" ? [{ x: i - cells.length / 2, y: r - rows.length / 2, z }] : [],
      );
    }),
  );
}
