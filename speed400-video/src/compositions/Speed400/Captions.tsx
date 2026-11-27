// Word-by-word captions: each word sharpens in; the phrase blurs out as the next arrives.
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CAPTION_Y, clamp, ease } from '../../motion/tokens';
import type { Phrase } from '../../script';

const WORD_IN = 0.2;
const PHRASE_OUT = 0.16;

export const Captions: React.FC<{ phrases: Phrase[] }> = ({ phrases }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  return (
    <>
      {phrases.map((ph, i) => {
        if (T < ph.start - 0.01 || T > ph.end + PHRASE_OUT) return null;
        const words = ph.text.split(' ');
        const gap = Math.min(0.24, (0.6 * (ph.end - ph.start)) / words.length);
        const out = clamp((T - ph.end) / PHRASE_OUT);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: CAPTION_Y,
              textAlign: 'center',
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 500,
              fontSize: 46,
              color: '#fff',
              whiteSpace: 'nowrap',
              opacity: 1 - out,
              filter: out > 0 ? `blur(${out * 10}px)` : undefined,
              textShadow: '0 0 18px rgba(255,255,255,0.35)',
            }}
          >
            {words.map((w, k) => {
              const at = ph.words?.[k] ?? ph.start + k * gap;
              const p = ease.out(clamp((T - at) / WORD_IN));
              return (
                <span
                  key={k}
                  style={{
                    display: 'inline-block',
                    marginRight: k < words.length - 1 ? '0.28em' : 0,
                    opacity: p,
                    filter: p < 1 ? `blur(${(1 - p) * 9}px)` : undefined,
                    transform: `translateY(${(1 - p) * 8}px)`,
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        );
      })}
    </>
  );
};
