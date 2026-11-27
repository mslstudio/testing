// Wireframe roadster modelled on the Speed 400's proportions (metres-ish, x = forward).
// Rider's right side is at negative z so it faces the camera when yaw is positive.
import {
  Poly,
  V3,
  X,
  Y,
  Z,
  add,
  arc,
  circle,
  extrude,
  helix,
  line,
  norm,
  seg,
  sub,
  scl,
  tube,
  TAU,
} from '../motion/geo';

const RIGHT = -1;
const OFF_Y = -0.55; // recentre vertically

const p = (x: number, y: number, z = 0): V3 => [x, y + OFF_Y, z];

export const BIKE_HEADLIGHT: V3 = p(0.745, 0.84, 0);

export const bikeModel = (wheelRot = 0.3): Poly[] => {
  const P: Poly[] = [];
  const push = (...ps: (Poly | Poly[])[]) => ps.forEach((q) => (Array.isArray(q) ? P.push(...q) : P.push(q)));

  // Wheels
  const wheel = (ax: number, discZ: number, discR: number) => {
    const c = p(ax, 0.31);
    for (const z of [-0.055, 0.055]) push(circle(add(c, [0, 0, z]), 0.31, X, Y, 64));
    for (const z of [-0.035, 0.035]) push(circle(add(c, [0, 0, z]), 0.225, X, Y, 56, { a: 0.7 }));
    push(circle(c, 0.045, X, Y, 20));
    for (let k = 0; k < 5; k++) {
      const ang = wheelRot + (k * TAU) / 5;
      for (const off of [-0.1, 0.1]) {
        push(
          seg(
            add(c, [Math.cos(ang) * 0.05, Math.sin(ang) * 0.05, 0]),
            add(c, [Math.cos(ang + off) * 0.222, Math.sin(ang + off) * 0.222, 0]),
            { a: 0.75 }
          )
        );
      }
    }
    push(circle(add(c, [0, 0, discZ]), discR, X, Y, 48, { a: 0.8 }));
    push(circle(add(c, [0, 0, discZ]), discR * 0.62, X, Y, 32, { a: 0.5 }));
  };
  wheel(-0.69, -RIGHT * 0.075, 0.115);
  wheel(0.69, RIGHT * 0.075, 0.15);

  // Front caliper on the disc
  push(extrude([[0.78, 0.47], [0.84, 0.38], [0.8, 0.35], [0.74, 0.44]].map(([x, y]) => [x, y + OFF_Y]) as [number, number][], RIGHT * 0.06, RIGHT * 0.1, 1, { a: 0.9 }));

  // Upside-down forks
  const axle = p(0.69, 0.31);
  const top = p(0.555, 0.92);
  const dir = norm(sub(top, axle));
  for (const z of [-0.1, 0.1]) {
    const a = add(axle, [0, 0, z]);
    const t = add(top, [0, 0, z]);
    push(tube(a, add(a, scl(dir, 0.3)), 0.017, 10, 2));
    push(tube(add(a, scl(dir, 0.24)), t, 0.028, 12, 4));
  }
  // Triple clamps
  for (const c of [add(axle, scl(dir, 0.5)), top]) push(seg(add(c, [0, 0, -0.13]), add(c, [0, 0, 0.13])));

  // Front fender
  for (const z of [-0.05, 0.05]) push(arc(add(axle, [0, 0, z]), 0.36, X, Y, 0.62, 2.35, 24, { a: 0.85 }));
  push(seg(add(axle, [Math.cos(0.62) * 0.36, Math.sin(0.62) * 0.36, -0.05]), add(axle, [Math.cos(0.62) * 0.36, Math.sin(0.62) * 0.36, 0.05])));
  push(seg(add(axle, [Math.cos(2.35) * 0.36, Math.sin(2.35) * 0.36, -0.05]), add(axle, [Math.cos(2.35) * 0.36, Math.sin(2.35) * 0.36, 0.05])));

  // Round headlight
  const H = BIKE_HEADLIGHT;
  push(circle(H, 0.085, Z, Y, 40, { w: 3 }));
  push(circle(add(H, [0.003, 0, 0]), 0.062, Z, Y, 36, { a: 0.85 }));
  push(circle(add(H, [0.003, 0, 0]), 0.025, Z, Y, 18, { a: 0.6 }));
  push(circle(add(H, [-0.09, 0, 0]), 0.068, Z, Y, 28, { a: 0.55 }));
  for (let k = 0; k < 6; k++) {
    const a = (k * TAU) / 6 + 0.3;
    push(
      seg(
        add(H, [0, Math.sin(a) * 0.085, Math.cos(a) * 0.085]),
        add(H, [-0.09, Math.sin(a) * 0.068, Math.cos(a) * 0.068]),
        { a: 0.5 }
      )
    );
  }

  // Handlebar, grips, levers, mirrors, clock
  push(line([p(0.5, 0.99, -0.36), p(0.53, 1.0, -0.2), p(0.53, 1.0, 0.2), p(0.5, 0.99, 0.36)]));
  for (const s of [-1, 1]) {
    push(seg(p(0.555, 0.93, s * 0.05), p(0.53, 1.0, s * 0.05)));
    push(tube(p(0.5, 0.99, s * 0.28), p(0.495, 0.99, s * 0.38), 0.02, 10, 4, { a: 0.9 }));
    push(seg(p(0.525, 1.0, s * 0.25), p(0.57, 0.975, s * 0.36), { a: 0.8 }));
    push(seg(p(0.51, 0.995, s * 0.3), p(0.47, 1.17, s * 0.34)));
    push(circle(p(0.47, 1.21, s * 0.345), 0.045, Z, Y, 24));
  }
  push(circle(p(0.57, 1.02, 0), 0.05, Z, norm([-0.6, 0.8, 0]), 24));

  // Tank: three slices joined by arched ribs
  const tank: [number, number][] = [
    [0.5, 0.92],
    [0.38, 0.985],
    [0.18, 0.995],
    [0.03, 0.935],
    [0.0, 0.83],
    [0.12, 0.775],
    [0.46, 0.79],
  ];
  const cx = 0.25;
  const cy = 0.88;
  const slice = (z: number, k: number) => tank.map(([x, y]) => p(cx + (x - cx) * k, cy + (y - cy) * k - (k < 1 ? 0.015 : 0), z));
  const L = slice(-0.15, 0.86);
  const C = slice(0, 1);
  const R = slice(0.15, 0.86);
  push(line(C, true, { w: 3 }), line(L, true, { a: 0.8 }), line(R, true, { a: 0.8 }));
  for (let i = 0; i < tank.length; i++) push(line([L[i], C[i], R[i]], false, { a: 0.55 }));
  push(circle(p(0.33, 0.995, 0), 0.035, X, Z, 20));

  // Seat
  const seat: [number, number][] = [
    [0.03, 0.93],
    [-0.18, 0.885],
    [-0.48, 0.885],
    [-0.62, 0.87],
    [-0.64, 0.83],
    [-0.45, 0.815],
    [0.0, 0.83],
  ];
  push(extrude(seat.map(([x, y]) => [x, y + OFF_Y]) as [number, number][], -0.12, 0.12, 1, { a: 0.9 }));
  push(line(seat.slice(0, 5).map(([x, y]) => p(x, y + 0.015, 0)), false, { a: 0.6 }));

  // Side panel + badge
  const panel: [number, number][] = [
    [-0.02, 0.82],
    [-0.32, 0.81],
    [-0.14, 0.58],
    [-0.02, 0.6],
  ];
  push(extrude(panel.map(([x, y]) => [x, y + OFF_Y]) as [number, number][], -0.13, 0.13, 1, { a: 0.85 }));
  push(line([p(-0.24, 0.765, RIGHT * 0.135), p(-0.08, 0.765, RIGHT * 0.135), p(-0.08, 0.735, RIGHT * 0.135), p(-0.22, 0.735, RIGHT * 0.135)], true, { a: 0.8 }));

  // Rear: subframe, grab rail, tail light, hugger + plate
  for (const s of [-1, 1]) {
    push(seg(p(-0.3, 0.81, s * 0.09), p(-0.68, 0.84, s * 0.09), { a: 0.7 }));
    push(line([p(-0.4, 0.9, s * 0.13), p(-0.62, 0.925, s * 0.13), p(-0.7, 0.88, s * 0.11)]));
  }
  push(seg(p(-0.7, 0.88, -0.11), p(-0.7, 0.88, 0.11)));
  push(circle(p(-0.705, 0.835, 0), 0.025, Z, Y, 16));
  push(line([p(-0.66, 0.8), p(-0.8, 0.66), p(-0.82, 0.6)]));
  push(line([p(-0.83, 0.6, -0.09), p(-0.83, 0.6, 0.09), p(-0.85, 0.47, 0.09), p(-0.85, 0.47, -0.09)], true));
  push(seg(p(-0.78, 0.68, -0.13), p(-0.78, 0.68, 0.13), { a: 0.7 }));

  // Monoshock with spring
  push(seg(p(-0.1, 0.8), p(-0.28, 0.44), { a: 0.8 }));
  push(helix(p(-0.13, 0.74), p(-0.25, 0.5), 0.03, 6, { a: 0.7 }));

  // Swingarm
  for (const s of [-1, 1]) {
    push(line([p(-0.08, 0.42, s * 0.085), p(-0.69, 0.31, s * 0.085)]));
    push(line([p(-0.08, 0.37, s * 0.085), p(-0.66, 0.27, s * 0.085)], false, { a: 0.7 }));
  }
  push(seg(p(-0.25, 0.4, -0.085), p(-0.25, 0.4, 0.085), { a: 0.7 }));
  push(circle(p(-0.08, 0.4, RIGHT * 0.09), 0.03, X, Y, 16));

  // Frame
  push(line([p(0.555, 0.92), p(0.45, 0.8), p(0.05, 0.8)], false, { a: 0.45 }));
  for (const s of [-1, 1]) {
    push(
      line(
        [p(0.52, 0.8, s * 0.06), p(0.4, 0.55, s * 0.06), p(0.3, 0.22, s * 0.06), p(0.1, 0.12, s * 0.06), p(-0.08, 0.18, s * 0.06), p(-0.1, 0.4, s * 0.06), p(-0.04, 0.8, s * 0.06)],
        false,
        { a: 0.6 }
      )
    );
  }

  // Engine: crankcase, finned cylinder, head, covers
  const crank: [number, number][] = [
    [0.3, 0.22],
    [0.31, 0.4],
    [0.2, 0.46],
    [-0.08, 0.46],
    [-0.11, 0.3],
    [-0.04, 0.17],
    [0.14, 0.13],
  ];
  push(extrude(crank.map(([x, y]) => [x, y + OFF_Y]) as [number, number][], -0.13, 0.13, 1, { a: 0.9 }));
  for (let k = 0; k < 7; k++) {
    const y = 0.48 + 0.035 * k;
    const x0 = 0.04 + 0.015 * k;
    const x1 = 0.3 + 0.015 * k;
    push(line([p(x0, y, -0.12), p(x1, y, -0.12), p(x1, y, 0.12), p(x0, y, 0.12)], true, { a: k === 0 || k === 6 ? 0.9 : 0.55 }));
  }
  push(extrude([[0.13, 0.73], [0.42, 0.73], [0.42, 0.79], [0.13, 0.79]].map(([x, y]) => [x, y + OFF_Y]) as [number, number][], -0.11, 0.11, 1, { a: 0.8 }));
  push(circle(p(0.06, 0.3, RIGHT * 0.135), 0.09, X, Y, 40));
  push(circle(p(0.06, 0.3, RIGHT * 0.135), 0.05, X, Y, 28, { a: 0.6 }));
  push(circle(p(0.1, 0.29, -RIGHT * 0.135), 0.08, X, Y, 36, { a: 0.8 }));

  // Radiator
  push(line([p(0.42, 0.74, -0.14), p(0.42, 0.74, 0.14), p(0.37, 0.44, 0.14), p(0.37, 0.44, -0.14)], true));
  for (let k = 1; k < 7; k++) {
    const z = -0.14 + (0.28 * k) / 7;
    push(seg(p(0.42, 0.74, z), p(0.37, 0.44, z), { a: 0.4 }));
  }

  // Exhaust header + muffler
  const header: [number, number][] = [
    [0.33, 0.62],
    [0.4, 0.55],
    [0.4, 0.36],
    [0.33, 0.18],
    [0.18, 0.1],
    [-0.05, 0.1],
    [-0.2, 0.17],
  ];
  for (const dy of [-0.018, 0.018]) push(line(header.map(([x, y]) => p(x, y + dy, RIGHT * 0.07)), false, { a: 0.9 }));
  push(tube(p(-0.18, 0.18, RIGHT * 0.15), p(-0.6, 0.36, RIGHT * 0.16), 0.065, 18, 6));
  push(circle(p(-0.6, 0.36, RIGHT * 0.16), 0.04, norm([0.42, 0.9, 0]), Z, 16, { a: 0.7 }));

  // Chain + sprockets (left side)
  const cz = -RIGHT * 0.11;
  push(circle(p(-0.02, 0.3, cz), 0.05, X, Y, 20, { a: 0.7 }));
  push(circle(p(-0.69, 0.31, cz), 0.1, X, Y, 32, { a: 0.7 }));
  push(seg(p(-0.02, 0.35, cz), p(-0.69, 0.41, cz), { a: 0.6 }));
  push(seg(p(-0.02, 0.25, cz), p(-0.69, 0.21, cz), { a: 0.6 }));

  // Footpegs
  for (const s of [-1, 1]) push(seg(p(-0.06, 0.32, s * 0.12), p(-0.06, 0.32, s * 0.24)));

  // Ground line
  push(seg(p(-1.05, 0, 0), p(1.05, 0, 0), { a: 0.25 }));

  return P;
};
