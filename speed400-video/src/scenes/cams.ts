// Twin overhead cams driven by a chain from the crank, opening four valves; coolant loop around them.
import { cam } from '../motion/engine';
import { Poly, V3, X, Y, Z, circle, gear, helix, hull2D, line, pointAlong, seg, TAU } from '../motion/geo';
import { ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

export const cams: SceneFn = (t, d) => {
  const w = 2.4;
  const phi = -w * t;
  const P: Poly[] = [];
  const dots: { p: V3; r: number; a?: number }[] = [];
  const C = [
    { c: [-0.38, 0.45, 0] as V3, ph: 0 },
    { c: [0.38, 0.45, 0] as V3, ph: Math.PI / 2 },
  ];
  const crank: V3 = [0, -0.6, 0];

  for (const { c, ph } of C) {
    P.push(gear(c, 0.2, 20, 0.035, phi, X, Y, { w: 2.4 }));
    P.push(circle(c, 0.05, X, Y, 16));
    // cam lobe (in front of the sprocket)
    const lobe: V3[] = [];
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * TAU;
      const rr = 0.075 + 0.06 * Math.pow(Math.max(0, Math.cos(a)), 3);
      const aa = a + phi + ph;
      lobe.push([c[0] + Math.cos(aa) * rr, c[1] + Math.sin(aa) * rr, 0.14]);
    }
    P.push(line(lobe, true, { w: 2.6 }));
    P.push(seg([c[0], c[1], 0], [c[0], c[1], 0.14], { a: 0.6 }));
    // two valves per cam
    const lift = 0.07 * Math.pow(Math.max(0, Math.cos(phi + ph + Math.PI / 2)), 2);
    for (const z of [0.07, 0.21]) {
      const x = c[0];
      const topY = c[1] - 0.11 - lift;
      const headY = -0.08 - lift;
      P.push(circle([x, topY, z], 0.038, X, Z, 14));
      P.push(seg([x, topY, z], [x, headY, z]));
      P.push(circle([x, headY, z], 0.06, X, Z, 18, { w: 2.4 }));
      P.push(helix([x, headY + 0.08, z], [x, topY - 0.02, z], 0.03, 5, { a: 0.6 }));
    }
  }
  P.push(gear(crank, 0.11, 12, 0.03, 2 * phi, X, Y));
  P.push(circle(crank, 0.04, X, Y, 14));

  // Chain loop + moving links
  const pts: [number, number][] = [];
  for (const c of [C[0].c, C[1].c, crank]) {
    const rr = c === crank ? 0.17 : 0.26;
    for (let k = 0; k < 24; k++) pts.push([c[0] + Math.cos((k / 24) * TAU) * rr, c[1] + Math.sin((k / 24) * TAU) * rr]);
  }
  const loop = hull2D(pts).map(([x, y]) => [x, y, 0] as V3);
  P.push(line(loop, true, { a: 0.5 }));
  const off = (t * 0.45) % 1;
  for (let k = 0; k < 44; k++) dots.push({ p: pointAlong(loop, k / 44 - off, true), r: 0.012, a: 0.9 });

  return [
    {
      polys: P,
      dots,
      cam: cam({ yaw: -22 + 30 * (t / d), pitch: 10, scale: 0.92, y: 0.08 }),
      draw: ease.out(range(t, 0, 0.9)),
      hero: pointAlong(loop, 0.62 - off, true),
    },
  ];
};
