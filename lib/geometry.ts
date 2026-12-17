import { spotsFor } from "./layouts";
import type { Spot } from "./rules";

export interface Size {
  width: number;
  height: number;
}
export interface Geometry {
  w: number;
  h: number;
  d: number;
  left(p: Spot): number;
  top(p: Spot): number;
}
const RATIO = 1.32,
  DEPTH = 0.11,
  MAX_TILE = 92;

/** The largest tile size at which the whole level fits, with the board centred. */
export function fitBoard({ width, height }: Size, level: number, spots: Spot[]): Geometry {
  const all = [...spotsFor(level), ...spots],
    xs = all.map((p) => p.x),
    ys = all.map((p) => p.y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys),
    cols = Math.max(...xs) + 1 - x0,
    rows = Math.max(...ys) + 1 - y0,
    z = Math.max(...all.map((p) => p.z));
  const edge = DEPTH * (z + 1.5);
  const w = Math.max(18, Math.min(width / (cols + edge), height / (rows * RATIO + edge), MAX_TILE)),
    h = w * RATIO,
    d = w * DEPTH;
  const ox = (width - cols * w + d * (z - 1)) / 2 - x0 * w,
    oy = (height - rows * h + d * (z - 1)) / 2 - y0 * h;
  return { w, h, d, left: (p) => ox + p.x * w - p.z * d, top: (p) => oy + p.y * h - p.z * d };
}
/** Higher layers first, then tiles further down and right, so each one covers its neighbour's edge. */
export const stackOrder = (p: Spot) => p.z * 1000 + Math.round((p.y + 10) * 2) * 20 + Math.round(p.x + 10);
