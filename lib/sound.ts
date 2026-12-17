/** Music and effects made with the Web Audio API, so there are no audio files to load. */
let audio: AudioContext | undefined;
const on = { sound: true, voice: true, vibration: true };
export const configureSound = (s: typeof on) =>
  Object.assign(on, { sound: s.sound, voice: s.voice, vibration: s.vibration });

function context() {
  // Browsers only allow sound after the first tap or key press.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    return audio;
  } catch {
    return;
  }
}
function note(
  freq: number,
  at: number,
  len: number,
  vol: number,
  type: OscillatorType = "sine",
  to?: number,
  attack = 0.008,
) {
  const ctx = context();
  if (!ctx) return;
  const t = ctx.currentTime + at,
    osc = ctx.createOscillator(),
    gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + len + 0.02);
}
const tone = (freq: number, at = 0, len = 0.25, vol = 0.12, type: OscillatorType = "sine", to?: number) => {
  if (on.sound) note(freq, at, len, vol, type, to);
};
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const clatter = (n: number, gap: number, low: number, range: number) => {
  for (let i = 0; i < n; i++) tone(low + Math.random() * range, i * gap, 0.045, 0.045, "triangle");
};

export const sfx = {
  tap: () => tone(1250, 0, 0.06, 0.09, "triangle", 700),
  blocked: () => {
    tone(190, 0, 0.16, 0.12, "triangle", 130);
    buzz(30);
  },
  slot: () => tone(420, 0, 0.09, 0.14, "triangle", 260),
  /** The note climbs with the combo */
  match(combo: number) {
    const f = SCALE[Math.min(combo, 9) - 1];
    tone(230, 0, 0.08, 0.18, "triangle", 90);
    tone(f, 0.03, 0.45, 0.13);
    tone(f * 1.5, 0.1, 0.5, 0.08);
    buzz(14);
  },
  magnet: () => tone(160, 0, 0.4, 0.1, "triangle", 900),
  deal: () => clatter(10, 0.06, 900, 500),
  shuffle: () => clatter(16, 0.045, 500, 900),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.12, 0.7, 0.11)),
  lose: () => {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 0.11, "triangle"));
    buzz([60, 50, 90]);
  },
  boom: () => tone(150, 0, 0.4, 0.1, "triangle", 45),
};

export const canVibrate = () =>
  typeof navigator.vibrate === "function" && matchMedia("(pointer: coarse)").matches;
function buzz(pattern: number | number[]) {
  if (on.vibration && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(pattern);
}
export function say(text: string) {
  if (!on.voice || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 1.1;
  u.pitch = 1.2;
  speechSynthesis.speak(u);
}

/** Quiet music that writes itself: a slow walk up and down a five-note scale over a low note. */
export function playMusic(): () => void {
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19],
    hz = (step: number) => 220 * 2 ** (scale[step] / 12);
  let step = 4,
    bar = 0;
  const timer = setInterval(() => {
    if (document.hidden) return;
    if (bar++ % 2 === 0) note([110, 165, 147, 110][(bar >> 1) % 4], 0, 4.6, 0.035, "sine", undefined, 0.6);
    for (let i = 0; i < 4; i++) {
      if (Math.random() < 0.3) continue;
      step = Math.max(0, Math.min(scale.length - 1, step + Math.floor(Math.random() * 5) - 2));
      note(hz(step) * 2, i * 0.6, 1.7, 0.028, "triangle");
    }
  }, 2400);
  return () => clearInterval(timer);
}
