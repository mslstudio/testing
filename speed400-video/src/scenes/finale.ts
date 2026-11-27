// Bike returns, headlight flares, camera swings to the front and dives into the headlight,
// which collapses back into the lone dot the film opened on (so it loops).
import { cam, project, unproject } from '../motion/engine';
import { Poly, X, Y, circle, seg, hash, TAU } from '../motion/geo';
import { ease, range, lerp } from '../motion/tokens';
import { BIKE_HEADLIGHT, bikeModel } from './bikeModel';
import type { SceneFn } from './types';

export const finale: SceneFn = (t) => {
  const swing = ease.inOut(range(t, 2.3, 3.9));
  const bikeCam = cam({
    yaw: lerp(18 + 16 * ease.out(range(t, 0, 2.3)), 90, swing),
    pitch: lerp(9, 2, swing),
    scale: lerp(0.84, 2.4, swing),
    y: 0.02 * (1 - swing),
    target: BIKE_HEADLIGHT,
    tb: swing,
  });
  const fadeBike = 1 - range(t, 3.8, 4.4);

  // Light burst on "Big character."
  const burst = range(t, 1.25, 2.4);
  const hp = project(BIKE_HEADLIGHT, bikeCam);
  const hc = unproject(hp[0], hp[1]);
  const rays: Poly[] = [];
  if (burst > 0 && burst < 1) {
    const e = ease.out(burst);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU + hash(k) * 0.3;
      const r0 = 0.08 + 0.25 * e;
      const r1 = r0 + (0.3 + hash(k + 40) * 0.5) * (0.3 + e);
      rays.push(
        seg([hc[0] + Math.cos(a) * r0, hc[1] + Math.sin(a) * r0, 0], [hc[0] + Math.cos(a) * r1, hc[1] + Math.sin(a) * r1, 0], {
          a: 0.55 * (1 - burst),
          w: 3,
        })
      );
    }
    rays.push(circle(hc, 0.1 + 1.3 * e, X, Y, 80, { a: 0.45 * (1 - burst), w: 4 }));
  }

  // Headlight rings collapse into the dot, with two orbit echoes
  const end: Poly[] = [];
  const collapse = ease.inOut(range(t, 4.0, 5.2));
  const ringsA = range(t, 3.7, 4.1) * (1 - range(t, 5.0, 5.4));
  if (ringsA > 0) {
    const R = lerp(0.2, 0.03, collapse);
    end.push(circle([0, 0, 0], R, X, Y, 64, { a: ringsA, w: 3 }));
    end.push(circle([0, 0, 0], R * 0.73, X, Y, 56, { a: ringsA * 0.8 }));
    const orb = range(t, 4.3, 5.7);
    for (const [i, tilt] of [[0, 0.35], [1, -0.5]] as const) {
      const rr = lerp(0.42, 0.3, orb);
      const pts = [] as [number, number, number][];
      for (let k = 0; k < 72; k++) {
        const a = (k / 72) * TAU;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr * 0.92;
        pts.push([x * Math.cos(tilt) - y * Math.sin(tilt) + (i ? 0.03 : -0.02), x * Math.sin(tilt) + y * Math.cos(tilt), 0]);
      }
      end.push({ pts, closed: true, a: 0.45 * range(t, 4.2, 4.7) * (1 - range(t, 5.6, 5.9)), w: 2 });
    }
  }

  return [
    { polys: bikeModel(0.3), cam: bikeCam, a: fadeBike, draw: ease.inOut(range(t, 0, 1.4)), hero: t < 4.1 ? BIKE_HEADLIGHT : undefined },
    { polys: rays, cam: cam() },
    { polys: end, cam: cam(), hero: t >= 4.1 ? [0, 0, 0] : undefined },
  ];
};
