// Drilled disc spins down; radial 4-piston caliper clamps; ABS pulses ripple out from the hub.
import { cam } from '../motion/engine';
import { Poly, V3, X, Y, circle, extrude, line, seg, D2R, TAU } from '../motion/geo';
import { ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

const polar = (r: number, aDeg: number, z: number, c: V3): V3 => [c[0] + Math.cos(aDeg * D2R) * r, c[1] + Math.sin(aDeg * D2R) * r, z];

export const brakes: SceneFn = (t, d) => {
  const C: V3 = [0, 0.06, 0];
  const T = 1.9;
  const w0 = 7;
  const tb = Math.min(t, T);
  const phi = w0 * (tb - (tb * tb) / (2 * T));
  const P: Poly[] = [];

  // Disc
  P.push(circle(C, 0.56, X, Y, 96, { w: 3 }), circle(C, 0.3, X, Y, 64, { a: 0.8 }));
  for (let k = 0; k < 18; k++) {
    for (const [r, off] of [
      [0.42, 0],
      [0.49, 0.5],
    ]) {
      const a = phi + ((k + off) * TAU) / 18;
      P.push(circle([C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, 0], 0.016, X, Y, 8, { a: 0.7 }));
    }
  }
  for (let k = 0; k < 8; k++) {
    const a = phi + (k * TAU) / 8;
    P.push(circle([C[0] + Math.cos(a) * 0.3, C[1] + Math.sin(a) * 0.3, 0], 0.022, X, Y, 10));
  }
  for (let k = 0; k < 6; k++) {
    const a = phi + (k * TAU) / 6 + 0.26;
    P.push(seg([C[0] + Math.cos(a) * 0.13, C[1] + Math.sin(a) * 0.13, 0], [C[0] + Math.cos(a) * 0.29, C[1] + Math.sin(a) * 0.29, 0], { a: 0.75 }));
  }
  P.push(circle(C, 0.13, X, Y, 32), circle(C, 0.05, X, Y, 16, { a: 0.7 }));

  // Caliper (radial mount) and pads
  const clampP = ease.out(range(t, 0.3, 0.45));
  const braking = t > 0.35 && t < T;
  const chatter = braking ? 0.006 * Math.sin(t * TAU * 7) : 0;
  const gap = 0.035 * (1 - clampP) + chatter + 0.008;
  const body: [number, number][] = [];
  for (let k = 0; k <= 8; k++) body.push([0.39, 12 + (36 * k) / 8]);
  for (let k = 8; k >= 0; k--) body.push([0.7, 12 + (36 * k) / 8]);
  const bodyXY = body.map(([r, a]) => [C[0] + Math.cos(a * D2R) * r, C[1] + Math.sin(a * D2R) * r] as [number, number]);
  P.push(...extrude(bodyXY, -0.1, 0.1, 3, { w: 2.8 }));
  for (const z of [-0.1, 0.1]) for (const a of [21, 39]) P.push(circle(polar(0.545, a, z, C), 0.045, X, Y, 18, { a: 0.85 }));
  for (const a of [18, 42]) P.push(seg(polar(0.7, a, 0, C), polar(0.84, a, 0, C), { w: 3 }));
  for (const s of [-1, 1]) {
    const pad: V3[] = [];
    for (let k = 0; k <= 8; k++) pad.push(polar(0.43, 15 + (30 * k) / 8, s * gap, C));
    for (let k = 8; k >= 0; k--) pad.push(polar(0.64, 15 + (30 * k) / 8, s * gap, C));
    P.push(line(pad, true, { a: 0.9 }));
  }

  // ABS pulses
  const ripples: Poly[] = [];
  if (t > 0.4 && t < T + 0.4) {
    for (let k = 0; k < 6; k++) {
      const ph = (t - 0.4 - k * 0.28) / 0.6;
      if (ph > 0 && ph < 1) ripples.push(circle(C, 0.14 + 0.75 * ease.out(ph), X, Y, 72, { a: 0.4 * (1 - ph), w: 3 }));
    }
  }

  return [
    {
      polys: P,
      cam: cam({ yaw: 30 - 12 * (t / d), pitch: 6, scale: 0.95, y: 0.06 }),
      draw: ease.out(range(t, 0, 0.9)),
      hero: [C[0], C[1], -0.04],
    },
    { polys: ripples, cam: cam({ yaw: 30 - 12 * (t / d), pitch: 6, scale: 0.95, y: 0.06 }) },
  ];
};
