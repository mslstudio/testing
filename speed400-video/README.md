# Speed 400 wireframe explainer (Remotion)

39-second, 1080×1920 explainer of the Triumph Speed 400 in a glowing white wireframe-on-black style,
with word-by-word captions, spin / particle-morph transitions voiceover, music bed and a synthesised sound-design layer.

- Copy, timings and on-screen figures: `src/script.ts`
- One scene per file: `src/scenes/` (the bike model is `bikeModel.ts`)
- Look and timing tokens: `src/motion/tokens.ts`; renderer: `src/motion/engine.ts`; transitions: `src/motion/timeline.ts`
- Audio: `public/audio/voiceover.wav` and `public/audio/music.mp3` are the source tracks.
  Caption word timings and scene starts in `src/script.ts` are aligned to the voiceover.

```
npm install
./scripts/mix_music.sh            # music.mp3 → music_bed.wav (trimmed, faded, ducked under the voice)
python3 scripts/make_audio.py     # → sfx.wav (whooshes and hits, needs numpy)
npm run studio                    # preview at localhost:3000
npm run render                    # → out/speed400.mp4
./scripts/finalize.sh             # loudness-normalise to -14 LUFS for social
```

If you replace the voiceover, update the `words` timings and scene `start` values in `src/script.ts`.
