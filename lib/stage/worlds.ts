import { paint, seeded, TAU, type Ctx } from "./paint";

export type Weather = "petal" | "rain" | "firefly" | "leaf" | "snow" | "lantern";
export type Deal = "drop" | "rise" | "flip" | "wind" | "spiral" | "burst";
export interface World {
  name: string;
  /** Colour of the tile backs */
  back: string;
  accent: string;
  weather: Weather;
  /** How the tiles arrive */
  deal: Deal;
  draw(c: Ctx, w: number, h: number): void;
}

export const WORLDS: World[] = [
  {
    name: "Cherry blossom",
    back: "#3a8f6d",
    accent: "#d9487c",
    weather: "petal",
    deal: "drop",
    draw(c: Ctx, w: number, h: number) {
      paint.sky(c, w, h, ["#69b7dd", "#b9dcea", "#fbdbe3", "#fff0e2"]);
      paint.glow(c, w * 0.72, h * 0.24, h * 0.4, "#fff6dccc");
      paint.disc(c, w * 0.72, h * 0.24, h * 0.055, "#fffaf0");
      paint.ridge(c, w, h, 0.56, 0.1, ["#a9b8dc", "#dcc6dd"], 11, true, "#ffffffcc");
      paint.ridge(c, w, h, 0.7, 0.05, ["#d58cab", "#efb9cb"], 5);
      paint.ridge(c, w, h, 0.82, 0.035, ["#8fb573", "#5d9460"], 9);
      paint.ridge(c, w, h, 0.94, 0.03, ["#5f9c5f", "#3d7a4d"], 21);
      const r = seeded(77),
        s = Math.min(w * 0.5, h * 0.42);
      for (const [x, y, a] of [
        [-10, h * 0.05, 0.35],
        [w + 10, h * 0.02, 2.75],
        [w + 10, h * 0.62, 3.6],
      ]) {
        const t: [number, number][] = [];
        paint.branch(c, x, y, a, s * 0.34, s * 0.045, 5, "#5a3542", r, t);
        t.forEach(([X, Y]) => {
          for (let i = 0; i < 4; i++)
            paint.blossom(
              c,
              X + (r() - 0.5) * s * 0.09,
              Y + (r() - 0.5) * s * 0.09,
              s * (0.018 + r() * 0.016),
              ["#ffd3e0", "#ffb3cb", "#ffe9ef", "#f590b2"][Math.floor(r() * 4)],
              "#d9487c",
            );
        });
      }
    },
  },
  {
    name: "Lotus pond",
    back: "#1f6f8b",
    accent: "#e56a90",
    weather: "rain",
    deal: "rise",
    draw(c: Ctx, w: number, h: number) {
      paint.sky(c, w, h, ["#2c6475", "#5aa3a2", "#a5d2bd"]);
      paint.ridge(c, w, h, 0.36, 0.1, ["#4c8a90", "#7cb5aa"], 31);
      paint.ridge(c, w, h, 0.42, 0.05, ["#2f6c70", "#4d918a"], 14);
      const g = c.createLinearGradient(0, h * 0.44, 0, h);
      g.addColorStop(0, "#7fc0b4");
      g.addColorStop(0.3, "#2f8088");
      g.addColorStop(1, "#0d3f52");
      c.fillStyle = g;
      c.fillRect(0, h * 0.44, w, h);
      const r = seeded(40);
      c.strokeStyle = "#ffffff22";
      c.lineWidth = 2;
      for (let i = 0; i < 46; i++) {
        const y = h * (0.46 + r() * 0.54),
          x = r() * w,
          l = 20 + r() * 90;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + l, y);
        c.stroke();
      }
      for (let i = 0; i < 30; i++) {
        const y = h * (0.56 + (i / 30) * 0.46),
          k = (y / h) ** 2 * Math.min(w, h) * 0.12,
          side = r() < 0.5 ? r() * 0.3 : 1 - r() * 0.3,
          x = side * w;
        c.fillStyle = ["#2f8f5b", "#3fa568", "#237a52"][i % 3];
        c.beginPath();
        c.ellipse(x, y, k, k * 0.4, 0, 0.25, TAU - 0.1);
        c.lineTo(x, y);
        c.fill();
        c.strokeStyle = "#ffffff26";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - k * 0.8, y);
        c.moveTo(x, y);
        c.lineTo(x - k * 0.2, y - k * 0.36);
        c.moveTo(x, y);
        c.lineTo(x - k * 0.1, y + k * 0.36);
        c.stroke();
        if (i % 4 === 1)
          for (const [a, col] of [
            [-1.1, "#f7b3c6"],
            [1.1, "#f7b3c6"],
            [-0.55, "#f08aa8"],
            [0.55, "#f08aa8"],
            [0, "#ffd4e0"],
          ] as [number, string][]) {
            c.save();
            c.translate(x, y - k * 0.05);
            c.rotate(a);
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(0, 0);
            c.quadraticCurveTo(k * 0.3, -k * 0.4, 0, -k * 0.8);
            c.quadraticCurveTo(-k * 0.3, -k * 0.4, 0, 0);
            c.fill();
            c.restore();
          }
      }
    },
  },
  {
    name: "Bamboo grove",
    back: "#6a4a9c",
    accent: "#b6d94c",
    weather: "firefly",
    deal: "flip",
    draw(c: Ctx, w: number, h: number) {
      paint.sky(c, w, h, ["#0c2b2c", "#17503f", "#3f8255", "#1a4a3a"]);
      paint.glow(c, w * 0.5, h * 0.42, h * 0.6, "#d8ee9a88");
      const r = seeded(123);
      for (const [n, col, dark, wid] of [
        [26, "#3c7a55", "#2f6748", 0.01],
        [18, "#2a6444", "#1e5038", 0.017],
        [9, "#164a35", "#0d3526", 0.03],
      ] as [number, string, string, number][])
        for (let i = 0; i < n; i++) {
          let x = r();
          if (wid > 0.012) x = x < 0.5 ? x * 0.5 : 1 - (1 - x) * 0.5;
          x *= w;
          const k = Math.max(5, h * wid),
            lean = (r() - 0.5) * 0.05;
          c.save();
          c.translate(x, h);
          c.rotate(lean);
          c.fillStyle = col;
          c.fillRect(-k / 2, -h * 1.1, k, h * 1.2);
          c.fillStyle = "#ffffff18";
          c.fillRect(-k * 0.3, -h * 1.1, k * 0.2, h * 1.2);
          c.fillStyle = dark;
          for (let y = -r() * 80; y > -h * 1.1; y -= h * 0.13) {
            c.fillRect(-k * 0.62, y, k * 1.24, k * 0.22);
            if (r() < 0.6)
              for (let j = 0; j < 3; j++) {
                c.save();
                c.translate(0, y);
                c.rotate((r() < 0.5 ? -1 : 1) * (1 + r() * 1.1));
                c.fillStyle = col;
                c.beginPath();
                c.moveTo(0, 0);
                c.quadraticCurveTo(k * 0.9, -k * 2.5, 0, -k * 6);
                c.quadraticCurveTo(-k * 0.9, -k * 2.5, 0, 0);
                c.fill();
                c.restore();
                c.fillStyle = dark;
              }
          }
          c.restore();
        }
      c.save();
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.2);
        c.fillStyle = "#d8ee9a14";
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + w * 0.07, 0);
        c.lineTo(x - w * 0.06, h);
        c.lineTo(x - w * 0.22, h);
        c.fill();
      }
      c.restore();
      paint.ridge(c, w, h, 0.95, 0.025, ["#0f3a2a", "#08251c"], 4);
    },
  },
  {
    name: "Maple valley",
    back: "#9c3b2e",
    accent: "#f0a029",
    weather: "leaf",
    deal: "wind",
    draw(c: Ctx, w: number, h: number) {
      paint.sky(c, w, h, ["#e2703a", "#f5a852", "#fcdc9a", "#f7c987"]);
      paint.glow(c, w * 0.3, h * 0.34, h * 0.45, "#fff0b8dd");
      paint.disc(c, w * 0.3, h * 0.34, h * 0.07, "#fff6d2");
      paint.ridge(c, w, h, 0.55, 0.11, ["#b76a6a", "#eaae84"], 8, true);
      paint.ridge(c, w, h, 0.68, 0.06, ["#b04a34", "#d97f45"], 17);
      paint.ridge(c, w, h, 0.8, 0.05, ["#8f2f2a", "#bb4b2d"], 29);
      paint.ridge(c, w, h, 0.93, 0.03, ["#5c2328", "#3d181f"], 2);
      const r = seeded(91),
        s = Math.min(w * 0.5, h * 0.42);
      for (const [x, y, a] of [
        [-10, h * 0.1, 0.1],
        [w + 10, 0, 2.6],
        [-10, h * 0.75, -0.5],
      ]) {
        const t: [number, number][] = [];
        paint.branch(c, x, y, a, s * 0.33, s * 0.05, 5, "#3d1c22", r, t);
        t.forEach(([X, Y]) => {
          for (let i = 0; i < 4; i++) {
            c.save();
            c.translate(X + (r() - 0.5) * s * 0.12, Y + (r() - 0.5) * s * 0.12);
            c.rotate(r() * TAU);
            paint.mapleLeaf(
              c,
              s * (0.025 + r() * 0.025),
              ["#c9301f", "#e2571f", "#f08a24", "#a81f24"][Math.floor(r() * 4)],
            );
            c.restore();
          }
        });
      }
    },
  },
  {
    name: "Snow peak",
    back: "#2f5fa8",
    accent: "#7fd0f2",
    weather: "snow",
    deal: "spiral",
    draw(c: Ctx, w: number, h: number) {
      paint.sky(c, w, h, ["#24467f", "#5d8fc4", "#b7d9ee", "#e6f2f8"]);
      paint.glow(c, w * 0.78, h * 0.2, h * 0.35, "#ffffff99");
      paint.ridge(c, w, h, 0.48, 0.2, ["#4b6ea4", "#a9c6e0"], 46, true, "#f7fbffee");
      paint.ridge(c, w, h, 0.64, 0.12, ["#385b92", "#86abd0"], 19, true, "#eaf4fcdd");
      paint.ridge(c, w, h, 0.82, 0.04, ["#dcebf6", "#b5d0e6"], 3);
      const r = seeded(64);
      for (let i = 0; i < 24; i++) {
        const f = i / 24,
          x = (r() < 0.5 ? r() * 0.34 : 1 - r() * 0.34) * w;
        paint.pine(
          c,
          x,
          h * (0.8 + f * 0.2),
          h * (0.1 + f * 0.16),
          ["#2b5470", "#23475f", "#1b3a50"][i % 3],
          "#f2f8fd",
        );
      }
      paint.ridge(c, w, h, 0.97, 0.02, ["#f5fafd", "#cfe2f0"], 12);
    },
  },
  {
    name: "Lantern festival",
    back: "#b0302f",
    accent: "#ffc14d",
    weather: "lantern",
    deal: "burst",
    draw(c: Ctx, w: number, h: number) {
      paint.sky(c, w, h, ["#130f38", "#2e1d5c", "#6f2f6f", "#c65a5e"]);
      const r = seeded(7);
      for (let i = 0; i < 130; i++)
        paint.disc(c, r() * w, r() * h * 0.6, 0.5 + r() * 1.2, `rgba(255,255,240,${0.3 + r() * 0.7})`);
      paint.glow(c, w * 0.24, h * 0.2, h * 0.3, "#ffe9b488");
      paint.disc(c, w * 0.24, h * 0.2, h * 0.065, "#fff2cf");
      paint.ridge(c, w, h, 0.66, 0.07, ["#3b2060", "#6d3468"], 23);
      paint.ridge(c, w, h, 0.76, 0.04, ["#24143f", "#3a1d4c"], 15);
      const s = Math.min(h * 0.42, w * 0.55);
      paint.pagoda(c, w * 0.86, h * 0.83, s, "#170c2b", "#ffc14d");
      paint.pagoda(c, w * 0.1, h * 0.84, s * 0.62, "#1c1034", "#ffc14d");
      const g = c.createLinearGradient(0, h * 0.83, 0, h);
      g.addColorStop(0, "#4a2458");
      g.addColorStop(1, "#120b28");
      c.fillStyle = g;
      c.fillRect(0, h * 0.83, w, h);
      for (let i = 0; i < 60; i++) {
        c.fillStyle = `rgba(255,193,77,${0.06 + r() * 0.22})`;
        c.fillRect(r() * w, h * (0.84 + r() * 0.16), 10 + r() * 46, 2);
      }
      for (const y0 of [0.03, 0.0])
        for (let i = 0; i <= 9; i++) {
          const t = i / 9,
            x = t * w,
            y = h * (y0 + 0.09 * Math.sin(t * Math.PI));
          if (y0) {
            paint.glow(c, x, y + 10, 34, "#ff9a3c66");
            c.fillStyle = "#e2382e";
            c.beginPath();
            c.ellipse(x, y + 10, 11, 9, 0, 0, TAU);
            c.fill();
            c.fillStyle = "#ffc14d";
            c.fillRect(x - 5, y, 10, 2);
            c.fillRect(x - 5, y + 18, 10, 2);
          }
        }
    },
  },
];

export const worldFor = (level: number) => WORLDS[(level - 1) % WORLDS.length];
