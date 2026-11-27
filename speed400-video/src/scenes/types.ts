import type { Layer } from '../motion/engine';
import type { ScriptProps } from '../script';

/** A scene is a pure function of its local time t (seconds) and its own duration d. */
export type SceneFn = (t: number, d: number, labels: ScriptProps['labels']) => Layer[];
