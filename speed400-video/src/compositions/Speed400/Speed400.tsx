import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Surfaces, makeSurfaces, renderFrame } from '../../motion/engine';
import { composeFrame } from '../../motion/timeline';
import { HEIGHT, WIDTH } from '../../motion/tokens';
import type { ScriptProps } from '../../script';
import { Captions } from './Captions';

const fontsReady = (() => {
  if (typeof document === 'undefined') return Promise.resolve();
  const faces = [400, 500, 600].map(
    (w) => new FontFace('Poppins', `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)})`, { weight: String(w) })
  );
  return Promise.all(faces.map((f) => f.load())).then((loaded) => loaded.forEach((f) => (document.fonts as unknown as Set<FontFace>).add(f)));
})();

export const Speed400: React.FC<ScriptProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const surfaces = useRef<Surfaces | null>(null);
  const [handle] = useState(() => delayRender('Loading Poppins'));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);

  useLayoutEffect(() => {
    if (!canvas.current) return;
    if (!surfaces.current) surfaces.current = makeSurfaces(canvas.current);
    const T = frame / fps;
    const f = composeFrame(T, props);
    renderFrame(surfaces.current, f.flats, f.particles, f.hero, T);
  }, [frame, fps, props, ready]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} style={{ position: 'absolute', inset: 0 }} />
      <Captions phrases={props.captions} />
      <Audio src={staticFile(props.audio.voiceover)} />
      <Audio src={staticFile(props.audio.music)} />
      <Audio src={staticFile(props.audio.sfx)} volume={0.55} />
    </AbsoluteFill>
  );
};
