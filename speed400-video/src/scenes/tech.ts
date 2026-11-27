// Twist grip → signal → ECU → throttle butterfly opens; wheel-speed sensor feeds traction control.
import { cam } from '../motion/engine';
import { Poly, V3, X, Y, Z, circle, gear, line, pointAlong, seg, tube, TAU } from '../motion/geo';
import { ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

const bez = (a: V3, b: V3, c: V3, d: V3, n = 24): V3[] => {
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as V3);
  }
  return out;
};

export const tech: SceneFn = (t, d) => {
  const P: Poly[] = [];
  const dots: { p: V3; r: number; a?: number }[] = [];
  const twist = ease.inOut(range(t, 0.2, 0.7)) - 0.6 * ease.inOut(range(t, 1.7, 2.2));

  // Twist grip
  const gy = 0.5;
  P.push(...tube([-1.08, gy, 0], [-0.55, gy, 0], 0.085, 20, 0, { w: 2.6 }));
  for (let k = 1; k < 6; k++) P.push(circle([-1.08 + k * 0.088, gy, 0], 0.088, Z, Y, 20, { a: 0.4 }));
  for (let k = 0; k < 6; k++) {
    const a = -twist * 1.4 + (k * TAU) / 6;
    P.push(seg([-1.08, gy + Math.sin(a) * 0.088, Math.cos(a) * 0.088], [-0.55, gy + Math.sin(a) * 0.088, Math.cos(a) * 0.088], { a: 0.75 }));
  }
  P.push(...tube([-0.55, gy, 0], [-0.38, gy, 0], 0.03, 12, 2, { a: 0.7 }));

  // ECU chip
  const E: V3 = [0.3, 0.46, 0];
  const sq = (h: number, z: number, a = 1) =>
    line([[E[0] - h, E[1] - h, z], [E[0] + h, E[1] - h, z], [E[0] + h, E[1] + h, z], [E[0] - h, E[1] + h, z]] as V3[], true, { a });
  P.push(sq(0.17, -0.03), sq(0.17, 0.03, 0.5), sq(0.09, -0.03, 0.7));
  for (let k = 0; k < 4; k++) {
    const o = -0.12 + k * 0.08;
    P.push(seg([E[0] + o, E[1] + 0.17, -0.03], [E[0] + o, E[1] + 0.23, -0.03], { a: 0.7 }));
    P.push(seg([E[0] + o, E[1] - 0.17, -0.03], [E[0] + o, E[1] - 0.23, -0.03], { a: 0.7 }));
    P.push(seg([E[0] - 0.17, E[1] + o, -0.03], [E[0] - 0.23, E[1] + o, -0.03], { a: 0.7 }));
    P.push(seg([E[0] + 0.17, E[1] + o, -0.03], [E[0] + 0.23, E[1] + o, -0.03], { a: 0.7 }));
  }

  // Throttle body with butterfly
  const TB: V3 = [0.3, -0.48, 0];
  P.push(...tube([TB[0], TB[1], -0.16], [TB[0], TB[1], 0.16], 0.2, 40, 4));
  const beta = 1.25 * Math.max(0, twist);
  P.push(circle(TB, 0.19, X, [0, Math.cos(beta), Math.sin(beta)], 36, { w: 2.6 }));
  P.push(seg([TB[0] - 0.26, TB[1], 0], [TB[0] + 0.26, TB[1], 0], { a: 0.7 }));

  // Rear wheel speed sensor (traction control)
  const W: V3 = [0.98, -0.44, 0];
  P.push(circle(W, 0.26, X, Y, 56, { a: 0.8 }));
  P.push(gear(W, 0.13, 16, 0.03, -3 * t, X, Y, { a: 0.9 }));
  P.push(circle(W, 0.04, X, Y, 14));
  P.push(line([[W[0] - 0.05, W[1] + 0.17, 0], [W[0] + 0.05, W[1] + 0.17, 0], [W[0] + 0.05, W[1] + 0.26, 0], [W[0] - 0.05, W[1] + 0.26, 0]] as V3[], true));

  // Wires + signal pulses
  const w1 = bez([-0.38, gy, 0], [-0.15, gy - 0.18, 0], [-0.05, E[1], 0], [E[0] - 0.23, E[1], 0]);
  const w2: V3[] = [[E[0], E[1] - 0.23, 0], [TB[0], TB[1] + 0.2, 0]];
  const w3: V3[] = [[W[0], W[1] + 0.26, 0], [W[0], E[1], 0], [E[0] + 0.23, E[1], 0]];
  for (const w of [w1, w2, w3]) P.push(line(w, false, { a: 0.55 }));
  for (const [w, sp, n] of [
    [w1, 1.1, 3],
    [w2, 1.4, 2],
    [w3, 0.9, 3],
  ] as [V3[], number, number][]) {
    for (let k = 0; k < n; k++) {
      const s = (t * sp + k / n) % 1;
      dots.push({ p: pointAlong(w, s), r: 0.016, a: Math.sin(s * Math.PI) });
    }
  }

  return [
    {
      polys: P,
      dots,
      cam: cam({ yaw: 12 - 20 * (t / d), pitch: 10, scale: 0.9, y: 0.04 }),
      draw: ease.out(range(t, 0, 0.9)),
      hero: [E[0], E[1], -0.05],
    },
  ];
};
