// A wrench turns a bolt; an arrow traces the twist and the torque figure appears.
import { cam } from '../motion/engine';
import { Poly, V3, X, Y, circle, line, rotateZ, seg, arc, D2R } from '../motion/geo';
import { ease, lerp, range } from '../motion/tokens';
import type { SceneFn } from './types';

export const torque: SceneFn = (t, d, labels) => {
  const B: V3 = [-0.42, 0.06, 0];
  const twist = ease.inOut(range(t, 0.2, 1.3));
  const ang = lerp(28, -42, twist) * D2R;
  const P: Poly[] = [];

  // Wrench outline (open ring head + handle), extruded
  const out2: [number, number][] = [];
  const a0 = Math.asin(0.06 / 0.22);
  for (let k = 0; k <= 36; k++) {
    const a = a0 + ((Math.PI * 2 - 2 * a0) * k) / 36;
    out2.push([Math.cos(a) * 0.22, Math.sin(a) * 0.22]);
  }
  out2.push([0.98, -0.06]);
  for (let k = 0; k <= 10; k++) {
    const a = -Math.PI / 2 + (Math.PI * k) / 10;
    out2.push([0.98 + Math.cos(a) * 0.06, Math.sin(a) * 0.06]);
  }
  out2.push([0.212, 0.06]);
  const toW = (x: number, y: number, z: number) => rotateZ([B[0] + x, B[1] + y, z], ang, B);
  for (const z of [-0.035, 0.035]) P.push(line(out2.map(([x, y]) => toW(x, y, z)), true, { w: z < 0 ? 3 : 2, a: z < 0 ? 1 : 0.6 }));
  for (const i of [0, 9, 18, 27, 36, 37, 42, 47, 48]) P.push(seg(toW(out2[i][0], out2[i][1], -0.035), toW(out2[i][0], out2[i][1], 0.035), { a: 0.5 }));
  // hex hole + bolt
  const hex = (r: number, z: number, a = 1) => {
    const pts: V3[] = [];
    for (let k = 0; k < 6; k++) pts.push(toW(Math.cos((k * Math.PI) / 3) * r, Math.sin((k * Math.PI) / 3) * r, z));
    return line(pts, true, { a });
  };
  P.push(hex(0.13, -0.035, 0.8), hex(0.1, -0.07), hex(0.1, 0.06, 0.6));
  P.push(circle([B[0], B[1], 0.07], 0.17, X, Y, 40, { a: 0.5 }));

  // Torque arrow
  const sweep = ease.out(range(t, 0.25, 1.45));
  const s0 = 40 * D2R;
  const s1 = lerp(40, -55, sweep) * D2R;
  if (sweep > 0.01) {
    P.push(arc(B, 0.8, X, Y, s0, s1, 48, { w: 3 }));
    const tip: V3 = [B[0] + Math.cos(s1) * 0.8, B[1] + Math.sin(s1) * 0.8, 0];
    const tang: V3 = [Math.sin(s1), -Math.cos(s1), 0];
    const nrm: V3 = [Math.cos(s1), Math.sin(s1), 0];
    for (const s of [-1, 1])
      P.push(seg(tip, [tip[0] - tang[0] * 0.09 + nrm[0] * s * 0.06, tip[1] - tang[1] * 0.09 + nrm[1] * s * 0.06, 0], { w: 3 }));
  }

  return [
    {
      polys: P,
      labels: [{ p: [-0.42, -0.62, 0], text: labels.torque, size: 64, weight: 600, a: ease.out(range(t, 0.7, 1.1)) }],
      cam: cam({ yaw: 24 - 22 * ease.inOut(t / d), pitch: 14, scale: 1, x: 0.05, y: 0.08 }),
      draw: ease.out(range(t, 0, 0.8)),
      hero: [B[0], B[1], -0.08],
    },
  ];
};
