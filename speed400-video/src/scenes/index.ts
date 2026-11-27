import type { SceneId } from '../script';
import type { SceneFn } from './types';
import { bike } from './bike';
import { brakes } from './brakes';
import { cams } from './cams';
import { finale } from './finale';
import { forks } from './forks';
import { gears } from './gears';
import { intro } from './intro';
import { piston } from './piston';
import { road } from './road';
import { tacho } from './tacho';
import { tech } from './tech';
import { torque } from './torque';

export const SCENES: Record<SceneId, SceneFn> = { intro, bike, piston, cams, tacho, torque, gears, forks, brakes, tech, road, finale };
