// Format
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
export const TOTAL_SECONDS = 39;

// Stage: where the wireframe "world" sits on the 9:16 canvas
export const UNIT = 400; // px per world unit at depth 0
export const CX = WIDTH / 2;
export const CY = 820; // object centre ~43% down, like the reference
export const FOCAL = 5; // perspective strength (bigger = flatter)
export const CAPTION_Y = 1500;

// Look
export const LINE_W = 2.6;
export const HERO_R = 9; // the recurring glowing dot
export const PARTICLES = 150; // points used by the morph transition

// Timing (seconds)
export const OVERLAP = 0.45; // scene-to-scene transition length

// Easings (pure functions of 0..1)
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = {
  out: (t: number) => 1 - Math.pow(1 - clamp(t), 3),
  in: (t: number) => Math.pow(clamp(t), 3),
  inOut: (t: number) => {
    const x = clamp(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  },
  outBack: (t: number, s = 1.70158) => {
    const x = clamp(t) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
  },
};
