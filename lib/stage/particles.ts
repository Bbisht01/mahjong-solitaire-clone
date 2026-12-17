import { paint, TAU, type Ctx } from "./paint";
import type { Weather } from "./worlds";

export type ParticleType = Weather | "crystal" | "drop" | "ripple" | "spark" | "shard";
export interface Particle {
  type: ParticleType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** size, angle, spin, colour */
  s: number;
  a: number;
  spin: number;
  c: string;
  /** age and lifetime in seconds */
  t: number;
  life: number;
  /** gravity and drag */
  g: number;
  drag: number;
  /** ripple flatness */
  flat: number;
  /** y where a raindrop lands */
  end?: number;
  /** runs once when a delayed particle wakes up */
  boom?: () => void;
}
export const newParticle = (p: Partial<Particle> & { type: ParticleType }): Particle => ({
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  s: 8,
  a: Math.random() * TAU,
  spin: Math.random() * 14 - 7,
  c: "#fff",
  t: 0,
  life: 1,
  g: 0,
  drag: 2,
  flat: 1,
  ...p,
});

const glowSprite = (() => {
  const cache: Record<string, HTMLCanvasElement> = {};
  return (col: string) =>
    (cache[col] ||= (() => {
      const k = document.createElement("canvas");
      k.width = k.height = 64;
      paint.glow(k.getContext("2d")!, 32, 32, 32, col);
      return k;
    })());
})();

/* Weather and bursts share one set of particle drawings */
export const COLORS: Record<Weather, string[]> = {
  petal: ["#ffd3e0", "#ffb3cb", "#fff0f4", "#f590b2"],
  leaf: ["#c9301f", "#e2571f", "#f08a24", "#f5b83d"],
  snow: ["#ffffff"],
  rain: ["#dff6f5"],
  firefly: ["#e6ff8a"],
  lantern: ["#ffc14d", "#ff7a3d", "#ff5577", "#fff0b8"],
};
export const drawParticle: Record<ParticleType, (c: Ctx, p: Particle) => void> = {
  petal(c, p) {
    c.rotate(p.a);
    c.scale(1, 0.45 + 0.4 * Math.sin(p.t * 3 + p.s));
    c.fillStyle = p.c;
    c.beginPath();
    c.moveTo(0, -p.s);
    c.quadraticCurveTo(p.s, 0, 0, p.s);
    c.quadraticCurveTo(-p.s, 0, 0, -p.s);
    c.fill();
  },
  leaf(c, p) {
    c.rotate(p.a);
    c.scale(0.5 + 0.5 * Math.abs(Math.sin(p.t * 1.6 + p.s)), 1);
    paint.mapleLeaf(c, p.s, p.c);
  },
  snow(c, p) {
    c.fillStyle = p.c;
    c.beginPath();
    c.arc(0, 0, p.s * 0.45, 0, TAU);
    c.fill();
  },
  crystal(c, p) {
    c.rotate(p.a);
    c.strokeStyle = "#fff";
    c.lineWidth = Math.max(1, p.s * 0.16);
    for (let i = 0; i < 3; i++) {
      c.rotate(TAU / 6);
      c.beginPath();
      c.moveTo(0, -p.s);
      c.lineTo(0, p.s);
      c.moveTo(-p.s * 0.3, -p.s * 0.8);
      c.lineTo(0, -p.s * 0.5);
      c.lineTo(p.s * 0.3, -p.s * 0.8);
      c.stroke();
    }
  },
  rain(c, p) {
    c.strokeStyle = "#e6fbfaaa";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-p.vx * 0.03, -p.vy * 0.03);
    c.stroke();
  },
  drop(c, p) {
    c.fillStyle = "#c9f4f3";
    c.beginPath();
    c.arc(0, 0, p.s * 0.5, 0, TAU);
    c.fill();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(-p.s * 0.15, -p.s * 0.15, p.s * 0.15, 0, TAU);
    c.fill();
  },
  ripple(c, p) {
    const k = p.t / p.life;
    c.globalAlpha *= 1 - k;
    c.strokeStyle = "#ecfffc";
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(0, 0, p.s * k, p.s * k * p.flat, 0, 0, TAU);
    c.stroke();
  },
  firefly(c, p) {
    const k = 0.35 + 0.65 * Math.abs(Math.sin(p.t * 1.5 + p.a));
    c.globalAlpha *= k;
    c.drawImage(glowSprite("#e6ff8aff"), -p.s * 2, -p.s * 2, p.s * 4, p.s * 4);
    c.fillStyle = "#fbffd8";
    c.beginPath();
    c.arc(0, 0, p.s * 0.25, 0, TAU);
    c.fill();
  },
  lantern(c, p) {
    c.rotate(Math.sin(p.t + p.a) * 0.08);
    c.drawImage(glowSprite("#ff9a3caa"), -p.s * 3, -p.s * 3, p.s * 6, p.s * 6);
    paint.lantern(c, 0, 0, p.s);
  },
  spark(c, p) {
    c.strokeStyle = p.c;
    c.lineWidth = p.s * 0.3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-p.vx * 0.045, -p.vy * 0.045);
    c.stroke();
  },
  shard(c, p) {
    c.rotate(p.a);
    c.fillStyle = p.c;
    c.beginPath();
    c.moveTo(-p.s * 0.6, -p.s * 0.5);
    c.lineTo(p.s * 0.7, -p.s * 0.3);
    c.lineTo(p.s * 0.1, p.s * 0.7);
    c.fill();
  },
};
