// Wireframe renderer: projects 3D layers to 2D, then draws them as glowing white lines on black.
import { CX, CY, FOCAL, HEIGHT, HERO_R, LINE_W, UNIT, WIDTH, clamp } from './tokens';
import { D2R, Poly, V3, hash } from './geo';

export type Cam = {
  yaw: number; // degrees, positive turns the +x side toward the viewer
  pitch: number; // degrees, positive looks down on the object
  roll: number; // degrees
  scale: number;
  x: number; // screen offset in world units
  y: number;
  target?: V3; // object-space point to pull toward screen centre…
  tb?: number; // …by this amount (0..1)
};
export const cam = (o: Partial<Cam> = {}): Cam => ({ yaw: 0, pitch: 0, roll: 0, scale: 1, x: 0, y: 0, ...o });

export type Label = { p: V3; text: string; size: number; a?: number; weight?: number };
export type Dot = { p: V3; r: number; a?: number };

export type Layer = {
  polys: Poly[];
  dots?: Dot[];
  labels?: Label[];
  cam: Cam;
  a?: number; // layer opacity
  draw?: number; // 0..1 draw-on progress (staggered per poly)
  hero?: V3; // where the recurring glowing dot sits in this layer
  heroR?: number; // hero radius multiplier
};

/** Per-scene modifier applied by transitions on top of the scene's own camera. */
export type Mod = { yawAdd: number; scaleMul: number; a: number; draw: number };
export const NO_MOD: Mod = { yawAdd: 0, scaleMul: 1, a: 1, draw: 1 };

export type P2 = { pts: [number, number][]; closed: boolean; a: number; w: number };
export type Flat = {
  lines: P2[];
  dots: { x: number; y: number; r: number; a: number }[];
  labels: { x: number; y: number; text: string; size: number; a: number; weight: number }[];
  hero?: { x: number; y: number; r: number };
};

const rotate = (p: V3, c: Cam): V3 => {
  const r = c.roll * D2R;
  const ya = c.yaw * D2R;
  const pi = c.pitch * D2R;
  const x1 = p[0] * Math.cos(r) - p[1] * Math.sin(r);
  const y1 = p[0] * Math.sin(r) + p[1] * Math.cos(r);
  const z1 = p[2];
  const x2 = x1 * Math.cos(ya) + z1 * Math.sin(ya);
  const z2 = -x1 * Math.sin(ya) + z1 * Math.cos(ya);
  const y3 = y1 * Math.cos(pi) - z2 * Math.sin(pi);
  const z3 = y1 * Math.sin(pi) + z2 * Math.cos(pi);
  return [x2, y3, z3];
};

/** Object space → screen pixels (x, y) plus scaled depth. */
export const project = (p: V3, c: Cam): [number, number, number] => {
  let q = rotate(p, c);
  if (c.target && c.tb) {
    const t = rotate(c.target, c);
    q = [q[0] - t[0] * c.tb, q[1] - t[1] * c.tb, q[2] - t[2] * c.tb];
  }
  const x = q[0] * c.scale;
  const y = q[1] * c.scale;
  const z = q[2] * c.scale;
  const s = FOCAL / Math.max(0.25, FOCAL + z);
  return [CX + c.x * UNIT + x * s * UNIT, CY - c.y * UNIT - y * s * UNIT, z];
};

/** Screen pixel → camera-space point at depth 0 (for overlays that must sit on a projected point). */
export const unproject = (sx: number, sy: number): V3 => [(sx - CX) / UNIT, (CY - sy) / UNIT, 0];

const cutPolyline = (pts: [number, number][], closed: boolean, p: number): [number, number][] => {
  if (p >= 1) return closed ? [...pts, pts[0]] : pts;
  const all = closed ? [...pts, pts[0]] : pts;
  let total = 0;
  const segs: number[] = [];
  for (let i = 1; i < all.length; i++) {
    const l = Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]);
    segs.push(l);
    total += l;
  }
  let d = total * p;
  const out: [number, number][] = [all[0]];
  for (let i = 0; i < segs.length; i++) {
    if (d >= segs[i]) {
      out.push(all[i + 1]);
      d -= segs[i];
    } else {
      const t = segs[i] ? d / segs[i] : 0;
      out.push([all[i][0] + (all[i + 1][0] - all[i][0]) * t, all[i][1] + (all[i + 1][1] - all[i][1]) * t]);
      break;
    }
  }
  return out;
};

export const flatten = (layers: Layer[], mod: Mod = NO_MOD): Flat => {
  const out: Flat = { lines: [], dots: [], labels: [] };
  for (const L of layers) {
    const c: Cam = { ...L.cam, yaw: L.cam.yaw + mod.yawAdd, scale: L.cam.scale * mod.scaleMul };
    const la = (L.a ?? 1) * mod.a;
    const draw = Math.min(L.draw ?? 1, mod.draw);
    if (la <= 0.002 || draw <= 0) {
      if (L.hero) {
        const h = project(L.hero, c);
        out.hero = { x: h[0], y: h[1], r: (L.heroR ?? 1) * HERO_R * Math.min(1, la * 4) };
      }
      continue;
    }
    const n = L.polys.length;
    const K = 0.6; // stagger amount for draw-on
    L.polys.forEach((poly, i) => {
      const p = clamp(draw * (1 + K) - (K * i) / Math.max(1, n));
      if (p <= 0) return;
      const proj = poly.pts.map((q) => project(q, c));
      const zAvg = proj.reduce((s, q) => s + q[2], 0) / proj.length;
      const depthA = clamp(1.05 - zAvg * 0.28, 0.35, 1);
      const pts2 = proj.map((q) => [q[0], q[1]] as [number, number]);
      const pts = cutPolyline(pts2, !!poly.closed, p);
      out.lines.push({ pts, closed: false, a: la * (poly.a ?? 1) * depthA, w: poly.w ?? LINE_W });
    });
    for (const d of L.dots ?? []) {
      const q = project(d.p, c);
      const s = FOCAL / Math.max(0.25, FOCAL + q[2]);
      out.dots.push({ x: q[0], y: q[1], r: d.r * s * c.scale, a: la * (d.a ?? 1) * clamp(draw * 1.5) });
    }
    for (const lb of L.labels ?? []) {
      const q = project(lb.p, c);
      out.labels.push({
        x: q[0],
        y: q[1],
        text: lb.text,
        size: lb.size,
        a: la * (lb.a ?? 1) * clamp(draw * 1.5),
        weight: lb.weight ?? 500,
      });
    }
    if (L.hero) {
      const h = project(L.hero, c);
      out.hero = { x: h[0], y: h[1], r: (L.heroR ?? 1) * HERO_R };
    }
  }
  return out;
};

/** Evenly spaced sample points along all lines (used by the particle morph). */
export const samplePoints = (f: Flat, n: number): [number, number][] => {
  const segs: { a: [number, number]; b: [number, number]; l: number }[] = [];
  let total = 0;
  for (const L of f.lines) {
    if (L.a < 0.05) continue;
    for (let i = 1; i < L.pts.length; i++) {
      const l = Math.hypot(L.pts[i][0] - L.pts[i - 1][0], L.pts[i][1] - L.pts[i - 1][1]);
      if (l <= 0) continue;
      segs.push({ a: L.pts[i - 1], b: L.pts[i], l });
      total += l;
    }
  }
  const out: [number, number][] = [];
  if (!segs.length) {
    for (let i = 0; i < n; i++) out.push([CX, CY]);
    return out;
  }
  const step = total / n;
  let si = 0;
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const d = (i + 0.5) * step;
    while (si < segs.length - 1 && acc + segs[si].l < d) {
      acc += segs[si].l;
      si++;
    }
    const s = segs[si];
    const t = clamp((d - acc) / s.l);
    out.push([s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t]);
  }
  return out;
};

export type Surfaces = {
  main: CanvasRenderingContext2D;
  lines: CanvasRenderingContext2D;
  half: CanvasRenderingContext2D;
  quarter: CanvasRenderingContext2D;
};

export const makeSurfaces = (main: HTMLCanvasElement): Surfaces => {
  const mk = (w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d')!;
  };
  return {
    main: main.getContext('2d')!,
    lines: mk(WIDTH, HEIGHT),
    half: mk(WIDTH / 2, HEIGHT / 2),
    quarter: mk(WIDTH / 4, HEIGHT / 4),
  };
};

export type Particles = { pts: [number, number][]; a: number };

/** Draw one frame: flat scenes + particles + hero, then bloom. */
export const renderFrame = (S: Surfaces, flats: Flat[], particles: Particles | null, hero: Flat['hero'], time: number) => {
  const g = S.lines;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, WIDTH, HEIGHT);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = '#fff';
  g.fillStyle = '#fff';

  for (const f of flats) {
    for (const L of f.lines) {
      if (L.pts.length < 2 || L.a <= 0.003) continue;
      g.globalAlpha = clamp(L.a);
      g.lineWidth = L.w;
      g.beginPath();
      g.moveTo(L.pts[0][0], L.pts[0][1]);
      for (let i = 1; i < L.pts.length; i++) g.lineTo(L.pts[i][0], L.pts[i][1]);
      g.stroke();
    }
    for (const d of f.dots) {
      if (d.a <= 0.003) continue;
      g.globalAlpha = clamp(d.a);
      g.beginPath();
      g.arc(d.x, d.y, Math.max(0.5, d.r), 0, Math.PI * 2);
      g.fill();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const lb of f.labels) {
      if (lb.a <= 0.003) continue;
      g.globalAlpha = clamp(lb.a);
      g.font = `${lb.weight} ${lb.size}px Poppins, sans-serif`;
      g.fillText(lb.text, lb.x, lb.y);
    }
  }

  if (particles && particles.a > 0.003) {
    g.globalAlpha = clamp(particles.a);
    for (const [x, y] of particles.pts) {
      g.beginPath();
      g.arc(x, y, 2.6, 0, Math.PI * 2);
      g.fill();
    }
  }

  if (hero && hero.r > 0.2) {
    g.globalAlpha = 1;
    const halo = g.createRadialGradient(hero.x, hero.y, 0, hero.x, hero.y, hero.r * 4);
    halo.addColorStop(0, 'rgba(255,255,255,0.55)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(hero.x, hero.y, hero.r * 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(hero.x, hero.y, hero.r, 0, Math.PI * 2);
    g.fill();
  }

  // Faint drifting dust, like the specks in the reference
  g.fillStyle = '#fff';
  for (let i = 0; i < 46; i++) {
    const x = (hash(i) * WIDTH + time * (6 + hash(i + 99) * 10)) % WIDTH;
    const y = (hash(i + 7) * HEIGHT - time * (4 + hash(i + 55) * 8) + HEIGHT * 4) % HEIGHT;
    g.globalAlpha = 0.05 + hash(i + 3) * 0.08;
    g.beginPath();
    g.arc(x, y, 1 + hash(i + 11) * 1.4, 0, Math.PI * 2);
    g.fill();
  }

  // Bloom: blur downscaled copies and add them under the sharp lines.
  const src = g.canvas;
  const q = S.quarter;
  q.globalAlpha = 1;
  q.filter = 'none';
  q.clearRect(0, 0, q.canvas.width, q.canvas.height);
  q.filter = 'blur(6px)';
  q.drawImage(src, 0, 0, q.canvas.width, q.canvas.height);
  q.filter = 'none';

  const h = S.half;
  h.globalAlpha = 1;
  h.filter = 'none';
  h.clearRect(0, 0, h.canvas.width, h.canvas.height);
  h.filter = 'blur(3px)';
  h.drawImage(src, 0, 0, h.canvas.width, h.canvas.height);
  h.filter = 'none';

  const m = S.main;
  m.globalCompositeOperation = 'source-over';
  m.globalAlpha = 1;
  m.fillStyle = '#000';
  m.fillRect(0, 0, WIDTH, HEIGHT);
  m.globalCompositeOperation = 'lighter';
  m.imageSmoothingEnabled = true;
  m.globalAlpha = 1;
  m.drawImage(q.canvas, 0, 0, WIDTH, HEIGHT);
  m.globalAlpha = 0.85;
  m.drawImage(h.canvas, 0, 0, WIDTH, HEIGHT);
  m.globalAlpha = 1;
  m.drawImage(src, 0, 0);
  m.globalCompositeOperation = 'source-over';
};
