// Meshing gears count up through six ratios; a clutch pack sits behind the small gear.
import { cam, Label } from '../motion/engine';
import { Poly, V3, X, Y, circle, gear, seg, tube, TAU, D2R } from '../motion/geo';
import { ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

export const gears: SceneFn = (t, d) => {
  const P: Poly[] = [];
  const A: V3 = [-0.32, 0.14, 0];
  const r1 = 0.4;
  const r2 = 0.22;
  const h = 0.05;
  const dist = r1 + r2 + h;
  const B: V3 = [A[0] + dist * Math.cos(-32 * D2R), A[1] + dist * Math.sin(-32 * D2R), 0];
  const phi = 0.9 * t;
  const phi2 = -phi * (24 / 13) + Math.PI / 13;

  for (const z of [-0.05, 0.05]) {
    P.push(gear([A[0], A[1], z], r1, 24, h, phi, X, Y, { a: z < 0 ? 1 : 0.55, w: z < 0 ? 2.6 : 2 }));
    P.push(gear([B[0], B[1], z], r2, 13, h, phi2, X, Y, { a: z < 0 ? 1 : 0.55, w: z < 0 ? 2.6 : 2 }));
  }
  for (let k = 0; k < 24; k += 3) {
    const a = phi + (k * TAU) / 24 + 0.36 * (TAU / 24);
    P.push(seg([A[0] + Math.cos(a) * (r1 + h), A[1] + Math.sin(a) * (r1 + h), -0.05], [A[0] + Math.cos(a) * (r1 + h), A[1] + Math.sin(a) * (r1 + h), 0.05], { a: 0.4 }));
  }
  // lightening holes + hubs + shafts
  for (let k = 0; k < 5; k++) {
    const a = phi + (k * TAU) / 5;
    P.push(circle([A[0] + Math.cos(a) * 0.24, A[1] + Math.sin(a) * 0.24, -0.05], 0.07, X, Y, 24, { a: 0.7 }));
  }
  P.push(circle([A[0], A[1], -0.05], 0.1, X, Y, 24));
  P.push(...tube([A[0], A[1], -0.2], [A[0], A[1], 0.35], 0.04, 12, 4, { a: 0.6 }));
  P.push(...tube([B[0], B[1], -0.2], [B[0], B[1], 0.5], 0.035, 12, 4, { a: 0.6 }));

  // clutch basket + plates behind the small gear
  for (const z of [0.12, 0.42]) P.push(circle([B[0], B[1], z], 0.25, X, Y, 48, { a: 0.7 }));
  for (let k = 0; k < 8; k++) {
    const a = phi2 + (k * TAU) / 8;
    P.push(seg([B[0] + Math.cos(a) * 0.25, B[1] + Math.sin(a) * 0.25, 0.12], [B[0] + Math.cos(a) * 0.25, B[1] + Math.sin(a) * 0.25, 0.42], { a: 0.45 }));
  }
  for (let k = 0; k < 5; k++) P.push(circle([B[0], B[1], 0.17 + k * 0.055], 0.21, X, Y, 40, { a: 0.4 }));

  // gear indicator
  const g = Math.min(6, 1 + Math.floor(Math.max(0, t - 0.3) / 0.34));
  const changeAt = g === 1 ? 0 : 0.3 + (g - 1) * 0.34;
  const pop = Math.exp(-14 * Math.max(0, t - changeAt));
  const L: Label[] = [{ p: [A[0], A[1], -0.07], text: String(g), size: 120 * (1 + 0.22 * pop), weight: 500 }];

  return [
    {
      polys: P,
      labels: L,
      cam: cam({ yaw: 26 + 10 * (t / d), pitch: 18, scale: 0.98, x: 0.04, y: 0.1 }),
      draw: ease.out(range(t, 0, 0.9)),
      hero: [B[0], B[1], -0.07],
    },
  ];
};
