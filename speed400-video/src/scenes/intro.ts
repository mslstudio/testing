// Dot → headlight ring → turns to reveal its depth.
import { cam } from '../motion/engine';
import { Poly, X, Y, circle, seg, arc, TAU } from '../motion/geo';
import { ease, range } from '../motion/tokens';
import type { SceneFn } from './types';

export const intro: SceneFn = (t, d) => {
  const ring = ease.outBack(range(t, 0.45, 1.15));
  const spin = ease.inOut(range(t, 1.3, d + 0.4));
  const P: Poly[] = [];
  if (ring > 0.01) {
    const R = 0.55 * ring;
    P.push(circle([0, 0, 0], R, X, Y, 72, { w: 3.2 }));
    P.push(arc([0, 0, 0], R * 0.78, X, Y, Math.PI / 2, Math.PI / 2 + TAU * ease.out(range(t, 0.7, 1.5)), 64, { a: 0.85 }));
    P.push(circle([0, 0, 0], R * 0.36, X, Y, 40, { a: 0.6 }));
    // headlight bucket (only reads once it turns)
    const back = circle([0, 0, 0.35 * ring], R * 0.82, X, Y, 56, { a: 0.55 });
    P.push(back);
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10;
      P.push(seg([Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82, 0.35 * ring], { a: 0.45 }));
    }
  }
  const shock = range(t, 0.5, 1.5);
  const overlay: Poly[] =
    shock > 0 && shock < 1 ? [circle([0, 0, 0], 0.6 + 1.1 * ease.out(shock), X, Y, 90, { a: 0.5 * (1 - shock), w: 5 })] : [];
  return [
    {
      polys: P,
      cam: cam({ yaw: 42 * spin, pitch: 12 * spin, scale: 1 }),
      hero: [0, 0, 0],
      heroR: ease.outBack(range(t, 0, 0.4)),
    },
    { polys: overlay, cam: cam() },
  ];
};
