# Speed 400 wireframe explainer (Remotion)

38-second, 1080×1920 explainer of the Triumph Speed 400 in a glowing white wireframe-on-black style,
with word-by-word captions, spin / particle-morph transitions and a synthesised soundtrack.

- Copy, timings and on-screen figures: `src/script.ts`
- One scene per file: `src/scenes/` (the bike model is `bikeModel.ts`)
- Look and timing tokens: `src/motion/tokens.ts`; renderer: `src/motion/engine.ts`; transitions: `src/motion/timeline.ts`
- Soundtrack: `python3 scripts/make_audio.py` (numpy) → `public/audio/soundtrack.wav`

```
npm install
npm run studio          # preview at localhost:3000
npm run render          # → out/speed400.mp4
```
