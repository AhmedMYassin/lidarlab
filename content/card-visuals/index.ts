import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';
import { hardwareVisuals } from './hardware';
import { artifactVisuals } from './artifacts';
import { weatherVisuals } from './weather';
import { preprocessingVisuals } from './preprocessing';
import { representationVisuals } from './representations';
import { detectionVisuals } from './detection';
import { segmentationVisuals } from './segmentation';
import { calibrationVisuals } from './calibration';
import { healthVisuals } from './health';
import { adasVisuals } from './adas';
import { systemsVisuals } from './systems';
import { interviewVisuals } from './interview';

export const cardVisuals: Record<string, CardVisualConfig> = {
  ...hardwareVisuals,
  ...artifactVisuals,
  ...weatherVisuals,
  ...preprocessingVisuals,
  ...representationVisuals,
  ...detectionVisuals,
  ...segmentationVisuals,
  ...calibrationVisuals,
  ...healthVisuals,
  ...adasVisuals,
  ...systemsVisuals,
  ...interviewVisuals,
};
