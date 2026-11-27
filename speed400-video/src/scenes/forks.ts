// Front wheel rides over two bumps; upside-down fork legs compress and rebound.
import { cam } from '../motion/engine';
import { Poly, V3, X, Y, add, arc, circle, extrude, helix, line, norm, scl, seg, tube, TAU } from '../motion/geo';
import { clamp, ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

const BUMPS = [0.55, 1.6];
const SPEED = 2.6;

export const forks: SceneFn = (t, d) => {
  const dir = norm([-0.42, 1, 0]);
  const A0: V3 = [0.12, -0.42, 0];
  let c = 0;
  for (const tb of BUMPS) if (t > tb) c += 0.17 * Math.exp(-3.6 * (t - tb)) * Math.sin(8.5 * (t - tb));
  c = clamp(c, -0.04, 0.2);
  const A = add(A0, scl(dir, c));
  const P: Poly[] = [];

  // Wheel
  const rot = -2.4 * t;
  for (const z of [-0.07, 0.07]) P.push(circle(add(A, [0, 0, z]), 0.48, X, Y, 80));
  for (const z of [-0.04, 0.04]) P.push(circle(add(A, [0, 0, z]), 0.36, X, Y, 64, { a: 0.6 }));
  P.push(circle(A, 0.06, X, Y, 20));
  for (let k = 0; k < 5; k++) {
    const a = rot + (k * TAU) / 5;
    for (const off of [-0.1, 0.1])
      P.push(seg(add(A, [Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0]), add(A, [Math.cos(a + off) * 0.355, Math.sin(a + off) * 0.355, 0]), { a: 0.7 }));
  }
  P.push(circle(add(A, [0, 0, -0.11]), 0.24, X, Y, 56, { a: 0.8 }));
  P.push(circle(add(A, [0, 0, -0.11]), 0.15, X, Y, 40, { a: 0.5 }));
  P.push(
    ...extrude(
      [[0.12, 0.2], [0.2, 0.08], [0.15, 0.04], [0.07, 0.16]].map(([x, y]) => [A[0] + x, A[1] + y]) as [number, number][],
      -0.08,
      -0.15,
      1,
      { a: 0.9 }
    )
  );
  // Mudguard moves with the wheel
  for (const z of [-0.06, 0.06]) P.push(arc(add(A, [0, 0, z]), 0.55, X, Y, 0.7, 2.3, 28, { a: 0.75 }));

  // Fork legs: thin lower tubes move with the axle, thick upper tubes are fixed (upside-down)
  for (const z of [-0.17, 0.17]) {
    const a = add(A, [0, 0, z]);
    const a0 = add(A0, [0, 0, z]);
    P.push(...tube(a, add(a, scl(dir, 0.5)), 0.024, 12, 4));
    P.push(...tube(add(a0, scl(dir, 0.4)), add(a0, scl(dir, 1.22)), 0.04, 16, 4, { w: 2.8 }));
    if (z < 0) P.push(helix(add(a, scl(dir, 0.5)), add(a0, scl(dir, 1.15)), 0.026, 9, { a: 0.55 }));
  }
  // Triple clamps + steering stem
  for (const s of [0.95, 1.18]) {
    const cc = add(A0, scl(dir, s));
    P.push(line([add(cc, [0.06, 0, -0.22]), add(cc, [0.06, 0, 0.22]), add(cc, [-0.08, 0, 0.12]), add(cc, [-0.08, 0, -0.12])], true, { a: 0.85 }));
  }
  P.push(...tube(add(A0, scl(dir, 0.95)), add(A0, scl(dir, 1.18)), 0.03, 12, 4, { a: 0.6 }));

  // Road with bumps rolling toward the wheel
  const ground: V3[] = [];
  const gy = A0[1] - 0.48;
  for (let i = 0; i <= 80; i++) {
    const x = -1.2 + (2.4 * i) / 80;
    let y = gy;
    for (const tb of BUMPS) {
      const xb = A0[0] - SPEED * (t - tb);
      y += 0.07 * Math.exp(-Math.pow((x - xb) / 0.1, 2));
    }
    ground.push([x, y, 0]);
  }
  P.push(line(ground, false, { a: 0.55 }));

  return [
    {
      polys: P,
      cam: cam({ yaw: 34 - 14 * (t / d), pitch: 8, scale: 0.95, x: -0.05, y: 0.12 }),
      draw: ease.out(range(t, 0, 0.9)),
      hero: add(A, [0, 0, -0.12]),
    },
  ];
};
