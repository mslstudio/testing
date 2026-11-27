// Single cylinder cut-away: piston, con-rod and crank turning; spark on the firing stroke.
import { cam } from '../motion/engine';
import { Poly, V3, X, Y, Z, arc, circle, seg, tube, TAU } from '../motion/geo';
import { clamp, ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

export const piston: SceneFn = (t, d, labels) => {
  const w = TAU * 1.1;
  const th = w * t;
  const crankC: V3 = [0, -0.55, 0];
  const r = 0.2;
  const L = 0.55;
  const pin: V3 = [r * Math.sin(th), crankC[1] + r * Math.cos(th), 0];
  const py = crankC[1] + r * Math.cos(th) + Math.sqrt(L * L - Math.pow(r * Math.sin(th), 2));
  const P: Poly[] = [];

  // Cylinder barrel with cooling fins
  for (let y = -0.26; y <= 0.4; y += 0.08) P.push(circle([0, y, 0], 0.36, X, Z, 48, { a: 0.4 }));
  P.push(circle([0, -0.3, 0], 0.26, X, Z, 40), circle([0, 0.42, 0], 0.26, X, Z, 40));
  for (let k = 0; k < 4; k++) {
    const a = 0.785 + (k * TAU) / 4;
    P.push(seg([Math.cos(a) * 0.26, -0.3, Math.sin(a) * 0.26], [Math.cos(a) * 0.26, 0.42, Math.sin(a) * 0.26], { a: 0.7 }));
  }
  // Head + spark plug
  P.push(circle([0, 0.42, 0], 0.36, X, Z, 48), circle([0, 0.54, 0], 0.3, X, Z, 44));
  P.push(...tube([0, 0.54, 0], [0, 0.7, 0], 0.04, 12, 4));
  P.push(circle([0, 0.74, 0], 0.025, X, Z, 12));

  // Piston
  const top = py + 0.12;
  const bot = py - 0.1;
  P.push(circle([0, top, 0], 0.24, X, Z, 40, { w: 3 }), circle([0, bot, 0], 0.24, X, Z, 40, { a: 0.8 }));
  P.push(circle([0, top - 0.04, 0], 0.243, X, Z, 40, { a: 0.5 }));
  for (let k = 0; k < 4; k++) {
    const a = (k * TAU) / 4;
    P.push(seg([Math.cos(a) * 0.24, top, Math.sin(a) * 0.24], [Math.cos(a) * 0.24, bot, Math.sin(a) * 0.24], { a: 0.7 }));
  }

  // Con-rod
  const pp: V3 = [0, py, 0];
  const dx = pp[0] - pin[0];
  const dy = pp[1] - pin[1];
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * 0.035;
  const ny = (dx / l) * 0.035;
  P.push(seg([pin[0] + nx, pin[1] + ny, 0], [pp[0] + nx * 0.6, pp[1] + ny * 0.6, 0]));
  P.push(seg([pin[0] - nx, pin[1] - ny, 0], [pp[0] - nx * 0.6, pp[1] - ny * 0.6, 0]));
  P.push(circle(pp, 0.035, X, Y, 16), circle(pin, 0.06, X, Y, 20));

  // Crank webs + counterweight
  for (const z of [-0.06, 0.06]) {
    P.push(circle([crankC[0], crankC[1], z], 0.28, X, Y, 56, { a: 0.75 }));
    P.push(arc([crankC[0], crankC[1], z], 0.2, X, Y, -th - Math.PI / 2 - 1.1 + Math.PI, -th - Math.PI / 2 + 1.1 + Math.PI, 20, { a: 0.6 }));
  }
  P.push(circle(crankC, 0.06, X, Y, 20));

  // Firing stroke flash (every other revolution)
  const firing = Math.floor((th + 0.3) / TAU) % 2 === 0;
  const flash = firing ? clamp((Math.cos(th) - 0.86) / 0.14) : 0;
  const rays: Poly[] = [];
  if (flash > 0) {
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      rays.push(seg([Math.cos(a) * 0.05, 0.47, Math.sin(a) * 0.05], [Math.cos(a) * 0.2, 0.47 - 0.02, Math.sin(a) * 0.2], { a: flash * 0.8 }));
    }
  }

  const c = cam({ yaw: 18 + 12 * (t / d), pitch: 14, scale: 0.95, y: 0.08 });
  return [
    {
      polys: [...P, ...rays],
      labels: [{ p: [0.68, 0.1, 0], text: labels.displacement, size: 42, a: ease.out(range(t, 1.2, 1.7)) }],
      cam: c,
      draw: ease.out(range(t, 0, 0.9)),
      hero: [0, 0.47, 0],
      heroR: 1 + flash * 0.8,
    },
  ];
};
