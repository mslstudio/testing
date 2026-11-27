// The full bike draws itself on while turning into a three-quarter view.
import { cam } from '../motion/engine';
import { ease, range } from '../motion/tokens';
import { BIKE_HEADLIGHT, bikeModel } from './bikeModel';
import type { SceneFn } from './types';

export const bike: SceneFn = (t, d) => {
  const turn = ease.out(range(t, 0, d + 0.4));
  return [
    {
      polys: bikeModel(0.3),
      cam: cam({ yaw: 70 - 42 * turn, pitch: 9, scale: 0.84, y: 0.02 }),
      draw: ease.inOut(range(t, 0, 1.5)),
      hero: BIKE_HEADLIGHT,
    },
  ];
};
