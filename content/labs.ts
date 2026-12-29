import type { Lab } from '../src/types';
import { labsPartA } from './labs-a';
import { labsPartB } from './labs-b';
import { labsPartC } from './labs-c';
import { labsPartD } from './labs-d';
import { labsPartE } from './labs-e';

/** All 29 LiDARLab labs, ordered by teaching phase. */
export const rawLabs: Lab[] = [...labsPartA, ...labsPartB, ...labsPartC, ...labsPartD, ...labsPartE];
