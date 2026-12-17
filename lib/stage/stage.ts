import { COLORS, drawParticle, newParticle, type Particle, type ParticleType } from "./particles";
import { TAU, type Ctx } from "./paint";
import { WORLDS, type Weather } from "./worlds";

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const BURST: Record<Weather, { type: ParticleType; gravity: number }> = {
  petal: { type: "petal", gravity: 90 },
  rain: { type: "drop", gravity: 620 },
  firefly: { type: "firefly", gravity: -50 },
  leaf: { type: "leaf", gravity: 130 },
  snow: { type: "crystal", gravity: 60 },
  lantern: { type: "spark", gravity: 190 },
};
const DENSITY: Record<Weather, number> = {
  petal: 34,
  rain: 60,
  firefly: 34,
  leaf: 26,
  snow: 80,
  lantern: 18,
};

export interface StageHandle {
  /** Turns drifting petals, rain and snow on or off */
  setWeather(on: boolean): void;
  setWorld(index: number): void;
  burst(x: number, y: number, size: number, power: number): void;
  celebrate(onBoom: () => void): void;
  destroy(): void;
}

/** Owns the canvases behind and above the board. Kept outside React so 60 frames a second cost no renders. */
export function createStage(
  host: HTMLElement,
  ambient: HTMLCanvasElement,
  fx: HTMLCanvasElement,
): StageHandle {
  const A = ambient.getContext("2d")!,
    F = fx.getContext("2d")!;
  let W = 0,
    H = 0,
    dpr = 1,
    world = -1,
    weather: Particle[] = [],
    bits: Particle[] = [],
    last = 0,
    dirty = false,
    raf = 0;

  let moving = true;

  function spawn(type: Weather, first = false): Particle {
    const p = newParticle({
      type,
      t: rand(0, 9),
      c: pick(COLORS[type]),
      x: rand(0, W),
      y: first ? rand(0, H) : -20,
      spin: rand(-1.5, 1.5),
      life: Infinity,
    });
    switch (type) {
      case "petal":
      case "leaf":
        p.s = rand(5, 10) + (type === "leaf" ? 4 : 0);
        p.vx = rand(-14, 30);
        p.vy = rand(26, 58);
        break;
      case "snow":
        p.s = rand(3, 10);
        p.vx = rand(-12, 12);
        p.vy = 16 + p.s * 6;
        break;
      case "rain":
        p.vx = -60;
        p.vy = rand(560, 820);
        p.end = H * rand(0.5, 1);
        break;
      case "firefly":
        p.s = rand(6, 13);
        p.y = rand(0, H);
        p.vx = rand(-14, 14);
        p.vy = rand(-10, 10);
        break;
      case "lantern":
        p.s = rand(7, 20);
        p.y = first ? rand(0, H) : H + 40;
        p.vx = rand(-5, 5);
        p.vy = -8 - p.s;
        break;
    }
    return p;
  }

  function showWorld(index: number, animate: boolean) {
    world = index;
    const scene = document.createElement("canvas"),
      old = [...host.children];
    scene.width = W * dpr;
    scene.height = H * dpr;
    const c = scene.getContext("2d")!;
    c.scale(dpr, dpr);
    WORLDS[index].draw(c, W, H);
    host.append(scene);
    const clear = () => old.forEach((o) => o.remove());
    if (animate && old.length && !calm())
      scene
        .animate([{ clipPath: "circle(0% at 50% 55%)" }, { clipPath: "circle(120% at 50% 55%)" }], {
          duration: 1300,
          easing: "cubic-bezier(.6,0,.3,1)",
        })
        .finished.then(clear, clear);
    else clear();
    const type = WORLDS[index].weather,
      scale = Math.min(1.4, Math.max(0.6, (W * H) / 700000));
    weather =
      calm() || !moving
        ? []
        : Array.from({ length: Math.round(DENSITY[type] * scale) }, () => spawn(type, true));
  }

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    for (const k of [ambient, fx]) {
      k.width = W * dpr;
      k.height = H * dpr;
    }
    if (world >= 0) showWorld(world, false);
  }

  function put(c: Ctx, p: Particle, alpha = 1) {
    c.save();
    c.translate(p.x, p.y);
    c.globalAlpha = alpha;
    drawParticle[p.type](c, p);
    c.restore();
  }

  function stepWeather(dt: number) {
    weather.forEach((p, i) => {
      const steady = p.type === "lantern" || p.type === "rain" || p.type === "ripple";
      p.t += dt;
      if (p.type !== "lantern" && p.type !== "firefly") p.a += p.spin * dt;
      p.x += (p.vx + (steady ? 0 : Math.sin(p.t * 1.1 + p.s) * 22)) * dt;
      p.y += p.vy * dt;
      if (p.type === "firefly") {
        p.x = (p.x + W) % W;
        p.y = (p.y + H) % H;
      }
      const gone =
        p.type === "ripple" ? p.t > p.life : p.type === "lantern" ? p.y < -50 : p.y > (p.end ?? H + 24);
      if (gone)
        weather[i] =
          p.type === "rain"
            ? newParticle({ type: "ripple", x: p.x, y: p.y, s: rand(10, 24), life: 0.8, flat: 0.35 })
            : spawn(WORLDS[world].weather);
      put(A, weather[i]);
    });
  }
  function stepBits(dt: number) {
    bits = bits.filter((p) => p.t < p.life);
    for (const p of [...bits]) {
      p.t += dt;
      if (p.t < 0) continue;
      if (p.boom) {
        const boom = p.boom;
        p.boom = undefined;
        boom();
      }
      const f = Math.exp(-p.drag * dt);
      p.vx *= f;
      p.vy = (p.vy + p.g * dt) * f;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.spin * dt;
      put(F, p, Math.max(0, Math.min(1, (p.life - p.t) / (p.life * 0.45))));
    }
  }
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    A.setTransform(dpr, 0, 0, dpr, 0, 0);
    A.clearRect(0, 0, W, H);
    stepWeather(dt);
    if (bits.length || dirty) {
      F.setTransform(dpr, 0, 0, dpr, 0, 0);
      F.clearRect(0, 0, W, H);
      dirty = bits.length > 0;
      stepBits(dt);
    }
    raf = requestAnimationFrame(frame);
  }
  const add = (p: Parameters<typeof newParticle>[0]) => {
    bits.push(newParticle(p));
  };

  function firework(x: number, y: number, delay: number, onBoom: () => void) {
    const c = pick(["#ffd166", "#ff6b8b", "#7fe0d0", "#9db8ff", "#fff3c9", WORLDS[world].accent]);
    add({
      type: "spark",
      x,
      y,
      s: 1,
      t: -delay,
      life: 0.05,
      boom() {
        onBoom();
        for (let i = 0; i < 46; i++) {
          const a = (i * TAU) / 46,
            v = rand(230, 330) * (i % 2 ? 1 : 0.6);
          add({
            type: "spark",
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            s: rand(6, 10),
            c,
            life: rand(0.9, 1.5),
            g: 130,
            drag: 1.8,
          });
        }
      },
    });
  }

  addEventListener("resize", resize);
  resize();
  raf = requestAnimationFrame(frame);
  return {
    setWeather(on) {
      if (on === moving) return;
      moving = on;
      if (world >= 0) showWorld(world, false);
    },
    setWorld(index) {
      if (index !== world) showWorld(index, world >= 0);
    },
    /** A match bursts into whatever the current world is made of. */
    burst(x, y, size, power) {
      if (calm()) return;
      const w = WORLDS[world],
        { type, gravity } = BURST[w.weather];
      for (let i = 0; i < 14 + power * 5; i++) {
        const a = rand(0, TAU),
          v = rand(90, 330) * (0.8 + power * 0.1);
        add({
          type,
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 60,
          s: size * rand(0.1, 0.2),
          c: pick(COLORS[w.weather]),
          life: rand(0.8, 1.5),
          g: gravity,
          drag: type === "drop" ? 0.6 : 2.4,
        });
      }
      for (let i = 0; i < 12; i++) {
        const a = rand(0, TAU),
          v = rand(120, 380);
        add({
          type: "shard",
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 120,
          s: size * rand(0.06, 0.15),
          c: pick(["#fffaf0", "#eadfc4", w.back]),
          life: rand(0.5, 0.95),
          g: 900,
          drag: 1,
        });
      }
      if (type === "drop")
        for (let i = 0; i < 3; i++)
          add({ type: "ripple", x, y, s: size * (1 + i * 0.5), t: -i * 0.1, life: 0.7, a: 0, spin: 0 });
    },
    celebrate(onBoom) {
      if (calm()) return;
      for (let i = 0; i < 9; i++)
        firework(rand(W * 0.12, W * 0.88), rand(H * 0.1, H * 0.5), i * 0.28, onBoom);
      const w = WORLDS[world].weather,
        up = w === "lantern" || w === "firefly",
        type = w === "lantern" ? "lantern" : BURST[w].type;
      for (let i = 0; i < 70; i++)
        add({
          type,
          x: rand(0, W),
          y: up ? H + 20 : -20,
          vx: rand(-30, 30),
          vy: (up ? -1 : 1) * rand(120, 300),
          s: rand(7, 14),
          c: pick(COLORS[w]),
          t: -rand(0, 1.6),
          life: 4.5,
          drag: 0.1,
          spin: rand(-3, 3),
        });
    },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      host.replaceChildren();
    },
  };
}
