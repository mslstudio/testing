// A winding road scrolls toward camera; the dot rides it with a trail behind.
import { cam } from '../motion/engine';
import { Poly, V3, line, seg } from '../motion/geo';
import { ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

const Y0 = -0.55;
const W = 0.3;

export const road: SceneFn = (t) => {
  const ph = 1.4 * t;
  const cx = (z: number) => (0.12 + 0.1 * Math.max(0, z)) * Math.sin(0.65 * z + ph) - 0.12 * Math.sin(ph);
  const P: Poly[] = [];
  const L: V3[] = [];
  const R: V3[] = [];
  for (let i = 0; i <= 90; i++) {
    const z = -1.3 + (10.3 * i) / 90;
    L.push([cx(z) - W, Y0, z]);
    R.push([cx(z) + W, Y0, z]);
  }
  P.push(line(L, false, { w: 2.8 }), line(R, false, { w: 2.8 }));
  const scroll = (t * 1.8) % 0.7;
  for (let k = 0; k < 15; k++) {
    const z0 = -1.3 + k * 0.7 - scroll;
    if (z0 < -1.3) continue;
    P.push(seg([cx(z0), Y0, z0], [cx(z0 + 0.3), Y0, z0 + 0.3], { a: 0.6 }));
  }
  const hills: V3[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = -7 + (14 * i) / 60;
    hills.push([x, Y0 + 0.55 + 0.45 * Math.abs(Math.sin(x * 0.7 + 1.1)) * (0.6 + 0.4 * Math.sin(x * 1.9)), 9]);
  }
  P.push(line(hills, false, { a: 0.35 }));

  const dots: { p: V3; r: number; a?: number }[] = [];
  for (let k = 0; k < 16; k++) {
    const z = 1.5 - k * 0.17;
    dots.push({ p: [cx(z), Y0 + 0.07, z], r: 0.022, a: 0.9 - k * 0.04 });
  }

  return [
    {
      polys: P,
      dots,
      cam: cam({ pitch: -18, scale: 1, y: 0.05 }),
      draw: ease.out(range(t, 0, 0.9)),
      hero: [cx(1.7), Y0 + 0.08, 1.7],
    },
  ];
};
