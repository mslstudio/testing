import { Composition } from 'remotion';
import { Speed400 } from './compositions/Speed400/Speed400';
import { FPS, HEIGHT, TOTAL_SECONDS, WIDTH } from './motion/tokens';
import { defaultScript } from './script';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Speed400"
    component={Speed400}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={Math.round(TOTAL_SECONDS * FPS)}
    defaultProps={defaultScript}
  />
);
