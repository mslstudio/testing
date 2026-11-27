// Rev counter sweeps to 8 (x1000 rpm) and the peak power figure lights up.
import { cam, Label } from '../motion/engine';
import { Poly, V3, X, Y, arc, circle, seg } from '../motion/geo';
import { D2R } from '../motion/geo';
import { ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

const angle = (v: number) => (225 - 27 * v) * D2R;
const at = (v: number, r: number, z = 0): V3 => [Math.cos(angle(v)) * r, Math.sin(angle(v)) * r, z];

export const tacho: SceneFn = (t, d, labels) => {
  const P: Poly[] = [];
  P.push(circle([0, 0, 0], 0.74, X, Y, 96, { w: 3 }), circle([0, 0, 0], 0.7, X, Y, 96, { a: 0.6 }));
  P.push(circle([0, 0, 0.1], 0.74, X, Y, 96, { a: 0.4 }));
  for (let k = 0; k < 8; k++) P.push(seg(at(k * 1.25, 0.74), at(k * 1.25, 0.74, 0.1), { a: 0.4 }));
  for (let i = 0; i <= 20; i++) {
    const v = i / 2;
    const major = i % 2 === 0;
    P.push(seg(at(v, 0.62), at(v, major ? 0.54 : 0.58), { a: major ? 1 : 0.6, w: major ? 3 : 2 }));
  }
  // red-line band
  P.push(arc([0, 0, 0], 0.6, X, Y, angle(8.5), angle(10), 20, { w: 5, a: 0.9 }));
  const val =
    8 * ease.outBack(range(t, 0.25, 1.35), 2.2) + (t > 1.35 ? 0.06 * Math.sin(t * 38) : 0);
  // glowing progress arc
  if (val > 0.02) P.push(arc([0, 0, 0], 0.66, X, Y, angle(0), angle(Math.min(10, val)), 60, { w: 3.5 }));
  // needle
  P.push(seg(at(val + 5, 0.1), at(val, 0.5), { w: 3.4 }));

  const L: Label[] = [];
  for (let v = 0; v <= 10; v++) L.push({ p: at(v, 0.43), text: String(v), size: 30, a: 0.75 });
  L.push({ p: [0, -0.22, 0], text: labels.power, size: 54, weight: 600, a: ease.out(range(t, 0.95, 1.3)) });
  L.push({ p: [0, 0.22, 0], text: labels.rpmUnit, size: 22, a: 0.55 });

  return [
    {
      polys: P,
      labels: L,
      cam: cam({ yaw: 22 - 36 * ease.inOut(t / d), pitch: -6, scale: 0.98, y: 0.05 }),
      draw: ease.out(range(t, 0, 0.8)),
      hero: [0, 0, -0.01],
    },
  ];
};
