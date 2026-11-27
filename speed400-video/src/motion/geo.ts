// Small geometry kit for building wireframe objects in 3D object space.
// x = right/forward, y = up, z = depth (positive = away from camera before rotation).

export type V3 = [number, number, number];
export type Poly = { pts: V3[]; closed?: boolean; a?: number; w?: number };

export const TAU = Math.PI * 2;
export const D2R = Math.PI / 180;
export const X: V3 = [1, 0, 0];
export const Y: V3 = [0, 1, 0];
export const Z: V3 = [0, 0, 1];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const mix = (a: V3, b: V3, t: number): V3 => add(a, scl(sub(b, a), t));
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => scl(a, 1 / (len(a) || 1));

type Style = { a?: number; w?: number };

export const seg = (a: V3, b: V3, s: Style = {}): Poly => ({ pts: [a, b], ...s });
export const line = (pts: V3[], closed = false, s: Style = {}): Poly => ({ pts, closed, ...s });

/** Point on a circle of radius r around c, in the plane spanned by u and w. */
export const onCircle = (c: V3, r: number, u: V3, w: V3, ang: number): V3 =>
  add(c, add(scl(u, Math.cos(ang) * r), scl(w, Math.sin(ang) * r)));

export const arc = (
  c: V3,
  r: number,
  u: V3,
  w: V3,
  a0: number,
  a1: number,
  n = 40,
  s: Style = {}
): Poly => {
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) pts.push(onCircle(c, r, u, w, a0 + ((a1 - a0) * i) / n));
  return { pts, ...s };
};

export const circle = (c: V3, r: number, u: V3 = X, w: V3 = Y, n = 48, s: Style = {}): Poly => {
  const pts: V3[] = [];
  for (let i = 0; i < n; i++) pts.push(onCircle(c, r, u, w, (TAU * i) / n));
  return { pts, closed: true, ...s };
};

/** Two unit vectors perpendicular to axis. */
export const basis = (axis: V3): [V3, V3] => {
  const n = norm(axis);
  const ref: V3 = Math.abs(n[1]) < 0.9 ? Y : X;
  const u = norm(cross(n, ref));
  const w = norm(cross(n, u));
  return [u, w];
};

/** Wireframe tube: end rings plus a few lengthwise lines. */
export const tube = (a: V3, b: V3, r: number, n = 14, lines = 4, s: Style = {}, phase = 0.785): Poly[] => {
  const [u, w] = basis(sub(b, a));
  const out: Poly[] = [circle(a, r, u, w, n, s), circle(b, r, u, w, n, s)];
  for (let i = 0; i < lines; i++) {
    const ang = phase + (TAU * i) / lines;
    out.push(seg(onCircle(a, r, u, w, ang), onCircle(b, r, u, w, ang), s));
  }
  return out;
};

export const helix = (a: V3, b: V3, r: number, turns: number, s: Style = {}): Poly => {
  const [u, w] = basis(sub(b, a));
  const n = Math.max(12, Math.round(turns * 18));
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(onCircle(mix(a, b, t), r, u, w, t * turns * TAU));
  }
  return { pts, ...s };
};

/** Gear outline with trapezoid teeth. */
export const gear = (
  c: V3,
  r: number,
  teeth: number,
  h: number,
  rot: number,
  u: V3 = X,
  w: V3 = Y,
  s: Style = {}
): Poly => {
  const pts: V3[] = [];
  const p = TAU / teeth;
  for (let k = 0; k < teeth; k++) {
    const a = rot + k * p;
    pts.push(onCircle(c, r, u, w, a));
    pts.push(onCircle(c, r + h, u, w, a + 0.22 * p));
    pts.push(onCircle(c, r + h, u, w, a + 0.5 * p));
    pts.push(onCircle(c, r, u, w, a + 0.72 * p));
  }
  return { pts, closed: true, ...s };
};

/** Extrude a 2D outline (x,y) between two depths, with connectors every `every` vertices. */
export const extrude = (
  pts2: [number, number][],
  z0: number,
  z1: number,
  every = 1,
  s: Style = {},
  closed = true
): Poly[] => {
  const f = pts2.map(([x, y]) => [x, y, z0] as V3);
  const b = pts2.map(([x, y]) => [x, y, z1] as V3);
  const out: Poly[] = [line(f, closed, s), line(b, closed, s)];
  for (let i = 0; i < pts2.length; i += every) out.push(seg(f[i], b[i], { ...s, a: (s.a ?? 1) * 0.7 }));
  return out;
};

export const translate = (polys: Poly[], d: V3): Poly[] =>
  polys.map((p) => ({ ...p, pts: p.pts.map((q) => add(q, d)) }));

export const rotateZ = (p: V3, ang: number, c: V3 = [0, 0, 0]): V3 => {
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [c[0] + x * Math.cos(ang) - y * Math.sin(ang), c[1] + x * Math.sin(ang) + y * Math.cos(ang), p[2]];
};

/** Convex hull (Andrew's monotone chain), counter-clockwise. */
export const hull2D = (pts: [number, number][]): [number, number][] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const crossZ = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const q of p) {
    while (lower.length >= 2 && crossZ(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: [number, number][] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (upper.length >= 2 && crossZ(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
};

/** Point at fraction s (0..1, wraps if closed) along a polyline. */
export const pointAlong = (pts: V3[], s: number, closed = false): V3 => {
  const all = closed ? [...pts, pts[0]] : pts;
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < all.length; i++) {
    const l = len(sub(all[i], all[i - 1]));
    lens.push(l);
    total += l;
  }
  let d = (closed ? ((s % 1) + 1) % 1 : Math.min(1, Math.max(0, s))) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) return mix(all[i], all[i + 1], lens[i] ? d / lens[i] : 0);
    d -= lens[i];
  }
  return all[all.length - 1];
};

/** Deterministic pseudo-random in [0,1) from an integer seed. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
