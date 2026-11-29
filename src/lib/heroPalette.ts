/**
 * The home hero ring's colour cycle (SceneStage's sets), for the 2D particle
 * pieces elsewhere on the site (BubbleText, ParticleSphere, ParticleGlyph):
 * four sets, each held a few seconds and then blended into the next, so
 * everything made of bubbles changes colour together with the home ring.
 */
export type RGB = [number, number, number];

const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** each set: its band, its lit side, its bright arc, and white */
const CYCLE: RGB[][] = [
  ["#7f87f2", "#8fe3e4", "#9df3a6", "#ffffff"], // the hero's own
  ["#4fd6a0", "#b4f5c9", "#e6ff9a", "#ffffff"], // green
  ["#4fb8f7", "#8ff0ff", "#c9b8ff", "#ffffff"], // sky
  ["#a78bfa", "#f0abfc", "#ff9fb8", "#ffffff"], // violet and rose
].map((set) => set.map(hex));

const HOLD = 3;
const MIX = 1.4;

const mix = (a: RGB, b: RGB, f: number): RGB => [
  a[0] + (b[0] - a[0]) * f,
  a[1] + (b[1] - a[1]) * f,
  a[2] + (b[2] - a[2]) * f,
];

/** the four colours at time t (seconds) */
export function paletteAt(t: number): RGB[] {
  // the first frame can land a hair before the clock's start
  t = Math.max(0, t);
  const step = HOLD + MIX;
  const k = Math.floor(t / step);
  let f = Math.min(1, Math.max(0, (t - k * step - HOLD) / MIX));
  f = f * f * (3 - 2 * f);
  const a = CYCLE[k % CYCLE.length];
  const b = CYCLE[(k + 1) % CYCLE.length];
  return a.map((c, i) => mix(c, b[i], f));
}

/** "r,g,b" for an rgba() string */
export const rgb = (c: RGB) => `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;

/** a shared clock, so every piece on a page cycles in step */
const epoch = typeof performance !== "undefined" ? performance.now() : 0;
export const clock = () => (performance.now() - epoch) / 1000;
