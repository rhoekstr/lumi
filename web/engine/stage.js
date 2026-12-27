/* ---------- The stage. x is across, z is depth (bigger is nearer), y is height in screen units ---------- */
export const W = 1920,
  H = 1080,
  G0 = 790,
  GK = 0.35,
  Z0 = -720,
  Z1 = 1160;
export const groundY = z => G0 + z * GK,
  zAt = y => (y - G0) / GK,
  scaleAt = z => 1 + z / 1400;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t,
  ease = t => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const any = list => list[(Math.random() * list.length) | 0];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const SNOW = '#dfe8f4',
  SNOWS = new Set([SNOW, '#b9c8dd', '#cfe4f4']); // the last is ice, which hangs from the snow and goes with it
export let gl, cv;
export function openStage(canvas) {
  cv = canvas;
  gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw Error('no-webgl');
}
