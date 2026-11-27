// Decides which scenes are on screen at time T and blends them with spin or particle-morph transitions.
import { Flat, Mod, NO_MOD, Particles, flatten, samplePoints } from './engine';
import { CX, CY, OVERLAP, PARTICLES, TOTAL_SECONDS, clamp, ease, lerp, range } from './tokens';
import { SCENES } from '../scenes';
import type { ScriptProps } from '../script';

export type FrameData = { flats: Flat[]; particles: Particles | null; hero: Flat['hero'] };

export const composeFrame = (T: number, script: ScriptProps): FrameData => {
  const { scenes, labels } = script;
  const bounds = scenes.map((s, i) => ({ ...s, end: i < scenes.length - 1 ? scenes[i + 1].start : TOTAL_SECONDS }));
  const flats: Flat[] = [];
  let particles: Particles | null = null;
  let hero: Flat['hero'];

  // Find the scene that owns T, and whether we're inside a transition into the next one.
  let i = bounds.findIndex((b) => T >= b.start && T < b.end);
  if (i < 0) i = bounds.length - 1;
  const cur = bounds[i];
  const prev = i > 0 ? bounds[i - 1] : null;
  const inTransition = prev !== null && T - cur.start < OVERLAP;

  const run = (b: (typeof bounds)[number], local: number, mod: Mod = NO_MOD) =>
    flatten(SCENES[b.id](local, b.end - b.start, labels), mod);

  if (!inTransition || !prev) {
    const f = run(cur, T - cur.start);
    flats.push(f);
    hero = f.hero;
    return { flats, particles, hero };
  }

  const p = clamp((T - cur.start) / OVERLAP);
  const outLocal = prev.end - prev.start + (T - cur.start);
  const inLocal = T - cur.start;

  if (prev.exit === 'spin') {
    const outF = run(prev, outLocal, { yawAdd: 110 * ease.in(p), scaleMul: 1 - 0.35 * ease.in(p), a: 1 - ease.in(range(p, 0, 0.8)), draw: 1 });
    const inF = run(cur, inLocal, { yawAdd: -110 * (1 - ease.out(p)), scaleMul: 0.65 + 0.35 * ease.outBack(p), a: ease.out(range(p, 0.15, 0.7)), draw: 1 });
    flats.push(outF, inF);
    if (outF.hero && inF.hero) {
      const e = ease.inOut(p);
      hero = { x: lerp(outF.hero.x, inF.hero.x, e), y: lerp(outF.hero.y, inF.hero.y, e), r: lerp(outF.hero.r, inF.hero.r, e) };
    } else hero = inF.hero ?? outF.hero;
    return { flats, particles, hero };
  }

  // Particle morph: outgoing lines dissolve into points that swirl into the incoming drawing.
  const outLive = run(prev, outLocal, { ...NO_MOD, a: 1 - range(p, 0, 0.3) });
  const inLive = run(cur, inLocal, { ...NO_MOD, a: range(p, 0.6, 1), draw: range(p, 0.45, 1) });
  flats.push(outLive, inLive);
  const A = samplePoints(run(prev, prev.end - prev.start), PARTICLES);
  const B = samplePoints(run(cur, OVERLAP), PARTICLES);
  const e = ease.inOut(p);
  const swirl = Math.sin(Math.PI * p) * 0.9;
  const pts = A.map(([ax, ay], k) => {
    const x = lerp(ax, B[k][0], e) - CX;
    const y = lerp(ay, B[k][1], e) - CY;
    const s = 1 - 0.25 * Math.sin(Math.PI * p);
    return [CX + (x * Math.cos(swirl) - y * Math.sin(swirl)) * s, CY + (x * Math.sin(swirl) + y * Math.cos(swirl)) * s] as [number, number];
  });
  particles = { pts, a: range(p, 0, 0.2) * (1 - range(p, 0.75, 1)) };
  const hA = run(prev, prev.end - prev.start).hero;
  const hB = inLive.hero;
  if (hA && hB) hero = { x: lerp(hA.x, hB.x, e), y: lerp(hA.y, hB.y, e), r: lerp(hA.r, hB.r, e) };
  else hero = hB ?? hA;
  return { flats, particles, hero };
};
