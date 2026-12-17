/** Brushes used to paint the scenery. */
export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const seeded = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;

export const paint = {
  sky(c: Ctx, w: number, h: number, stops: string[]) {
    const g = c.createLinearGradient(0, 0, 0, h);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  },
  glow(c: Ctx, x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  },
  disc(c: Ctx, x: number, y: number, r: number, col: string) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  },
  ridge(
    c: Ctx,
    w: number,
    h: number,
    base: number,
    amp: number,
    col: [string, string],
    seed: number,
    sharp = false,
    snow?: string,
  ) {
    const r = seeded(seed),
      ph = [r() * 9, r() * 9, r() * 9],
      top: [number, number][] = [];
    for (let x = 0; x <= w + 6; x += 6) {
      const t = x / Math.max(w, 700);
      const tri = (v: number) => Math.abs((((v % 1) + 1) % 1) - 0.5) * 4 - 1;
      const n = sharp
        ? tri(t * 2.1 + ph[0]) * 0.6 + tri(t * 5.3 + ph[1]) * 0.28 + tri(t * 13 + ph[2]) * 0.1
        : Math.sin(t * 6 + ph[0]) * 0.6 + Math.sin(t * 13 + ph[1]) * 0.3 + Math.sin(t * 29 + ph[2]) * 0.08;
      top.push([x, h * base - n * h * amp]);
    }
    const g = c.createLinearGradient(0, h * (base - amp), 0, h);
    g.addColorStop(0, col[0]);
    g.addColorStop(1, col[1]);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, h);
    top.forEach((p) => c.lineTo(...p));
    c.lineTo(w + 6, h);
    c.fill();
    if (snow) {
      c.fillStyle = snow;
      c.beginPath();
      top.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
      for (let i = top.length - 1; i >= 0; i--) {
        const [x, y] = top[i],
          d = Math.max(0, h * (base + amp * 0.15) - y) * 0.5;
        c.lineTo(x, y + d * (0.65 + 0.35 * Math.sin(i * 1.7)));
      }
      c.fill();
    }
  },
  branch(
    c: Ctx,
    x: number,
    y: number,
    a: number,
    len: number,
    wid: number,
    depth: number,
    col: string,
    r: () => number,
    tips: [number, number][],
  ) {
    const x2 = x + Math.cos(a) * len,
      y2 = y + Math.sin(a) * len;
    c.strokeStyle = col;
    c.lineWidth = wid;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(
      (x + x2) / 2 + (r() - 0.5) * len * 0.3,
      (y + y2) / 2 + (r() - 0.5) * len * 0.3,
      x2,
      y2,
    );
    c.stroke();
    if (depth < 4) tips.push([x2, y2]);
    if (depth) {
      paint.branch(
        c,
        x2,
        y2,
        a + 0.15 + r() * 0.5,
        len * (0.62 + r() * 0.2),
        wid * 0.66,
        depth - 1,
        col,
        r,
        tips,
      );
      paint.branch(
        c,
        x2,
        y2,
        a - 0.15 - r() * 0.5,
        len * (0.62 + r() * 0.2),
        wid * 0.66,
        depth - 1,
        col,
        r,
        tips,
      );
    }
  },
  blossom(c: Ctx, x: number, y: number, r: number, col: string, mid: string) {
    c.fillStyle = col;
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      c.beginPath();
      c.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, 0, TAU);
      c.fill();
    }
    paint.disc(c, x, y, r * 0.28, mid);
  },
  mapleLeaf(c: Ctx, r: number, col: string) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 10,
        d = i % 2 ? r * 0.42 : r * (i === 5 ? 0.5 : 1);
      c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    c.fill();
    c.strokeStyle = col;
    c.lineWidth = r * 0.12;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, r * 1.2);
    c.stroke();
  },
  pine(c: Ctx, x: number, y: number, s: number, col: string, snow: string) {
    for (let i = 0; i < 4; i++) {
      const yy = y - s * (0.18 + i * 0.2),
        ww = s * (0.3 - i * 0.06);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, yy - s * 0.32);
      c.lineTo(x + ww, yy);
      c.lineTo(x - ww, yy);
      c.fill();
      c.fillStyle = snow;
      c.beginPath();
      c.moveTo(x, yy - s * 0.32);
      c.lineTo(x + ww * 0.55, yy - s * 0.14);
      c.lineTo(x + ww * 0.15, yy - s * 0.17);
      c.lineTo(x - ww * 0.2, yy - s * 0.12);
      c.lineTo(x - ww * 0.5, yy - s * 0.16);
      c.fill();
    }
  },
  pagoda(c: Ctx, x: number, y: number, s: number, col: string, light: string) {
    for (let i = 0; i < 5; i++) {
      const ww = s * (0.3 - i * 0.04),
        hh = s * 0.17,
        yy = y - i * hh * 1.05;
      c.fillStyle = col;
      c.fillRect(x - ww * 0.6, yy - hh, ww * 1.2, hh);
      c.beginPath();
      c.moveTo(x - ww * 1.15, yy - hh * 0.78);
      c.quadraticCurveTo(x - ww * 0.6, yy - hh * 0.9, x - ww * 0.4, yy - hh * 1.25);
      c.lineTo(x + ww * 0.4, yy - hh * 1.25);
      c.quadraticCurveTo(x + ww * 0.6, yy - hh * 0.9, x + ww * 1.15, yy - hh * 0.78);
      c.fill();
      c.fillStyle = light;
      for (const k of [-0.3, 0, 0.3])
        c.fillRect(x + ww * k - s * 0.012, yy - hh * 0.55, s * 0.024, hh * 0.35);
    }
    c.fillStyle = col;
    c.fillRect(x - s * 0.008, y - s * 1.12, s * 0.016, s * 0.2);
  },
  lantern(c: Ctx, x: number, y: number, s: number, a = 1) {
    c.globalAlpha = a;
    const g = c.createLinearGradient(0, y - s, 0, y + s);
    g.addColorStop(0, "#ff8a2b");
    g.addColorStop(1, "#ffe08a");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - s * 0.6, y - s * 0.7);
    c.quadraticCurveTo(x, y - s * 1.15, x + s * 0.6, y - s * 0.7);
    c.lineTo(x + s * 0.48, y + s * 0.8);
    c.lineTo(x - s * 0.48, y + s * 0.8);
    c.fill();
    c.fillStyle = "#b3401a";
    c.fillRect(x - s * 0.5, y + s * 0.74, s, s * 0.13);
    c.globalAlpha = 1;
  },
};
