import type { Card, CardType, Competency, Domain, Grade, Lab, LabKind, Level } from '../types';

export const DOMAINS: Domain[] = ['hardware', 'pointcloud', 'perception', 'systems', 'shared'];

export const DOMAIN_META: Record<Domain, { label: string; short: string; description: string }> = {
  hardware: {
    label: 'Hardware',
    short: 'Hardware',
    description: 'Optics, emitters, ranging, scanning, detectors, and electronics.',
  },
  pointcloud: {
    label: 'Point cloud',
    short: 'Point cloud',
    description: 'Data anatomy, artifacts, weather, preprocessing, representations, and features.',
  },
  perception: {
    label: 'Perception',
    short: 'Perception',
    description: 'Detection, segmentation, tracking, lane extraction, calibration, and sensor health.',
  },
  systems: {
    label: 'ADAS & systems',
    short: 'Systems',
    description: 'L2–L4 architecture, safety, validation, data loops, and system design.',
  },
  shared: {
    label: 'Cross-cutting',
    short: 'Shared',
    description: 'Concepts that connect hardware, point clouds, perception, and safety.',
  },
};

export const CARD_TYPE_LABEL: Record<CardType, string> = {
  concept: 'Concept',
  contrast: 'Contrast',
  predict: 'Predict',
  calculation: 'Calculation',
  figure: 'Figure analysis',
  diagnostic: 'Diagnostic',
  design: 'Design',
  incident: 'Incident',
  interview: 'Interview',
  review: 'Review',
};

export const LAB_KIND_LABEL: Record<LabKind, string> = {
  calculation: 'Calculation lab',
  diagnostic: 'Diagnostic lab',
  code: 'Code lab',
  design: 'Design lab',
  incident: 'Incident lab',
};

export const LAB_KIND_DESCRIPTION: Record<LabKind, string> = {
  calculation: 'Link budgets, SNR, point rate, data rate, precision, and latency with explicit assumptions.',
  diagnostic: 'Triage a point cloud, log, or failure report: symptom → mechanism → detection → mitigation.',
  code: 'Read short Python/NumPy/C++ perception or preprocessing snippets and find the bug.',
  design: 'Make and defend architecture trade-offs for a sensor, module, or vehicle programme.',
  incident: 'Postmortem a field failure or regression under incomplete evidence.',
};

export const LEVEL_LABEL: Record<Level, string> = {
  1: 'L1 Foundation',
  2: 'L2 Working',
  3: 'L3 Senior',
  4: 'L4 Staff',
};

export const LEVEL_DESCRIPTION: Record<Level, string> = {
  1: 'Recall and precise definitions',
  2: 'Trace, calculate, interpret data and diagnostics',
  3: 'Diagnose, design, review, measure, and defend trade-offs',
  4: 'Ambiguity, incidents, safety cases, and cross-team judgement',
};

export const COMPETENCY_LABEL: Record<Competency, string> = {
  'optics-radiometry': 'Optics & radiometry',
  'ranging-architectures': 'Ranging & scanning',
  'detectors-electronics': 'Detectors & electronics',
  'pointcloud-data': 'Point cloud data',
  'artifacts-robustness': 'Artifacts & robustness',
  'preprocessing-representation': 'Preprocessing & representation',
  'detection-segmentation': 'Detection & segmentation',
  'calibration-synchronization': 'Calibration & sync',
  'sensor-health-diagnostics': 'Sensor health & diagnostics',
  'tracking-localization': 'Tracking & localization',
  'adas-safety': 'ADAS & safety',
  'systems-mlops': 'Systems, validation & MLOps',
};

export const COMPETENCY_ORDER: Competency[] = [
  'optics-radiometry',
  'ranging-architectures',
  'detectors-electronics',
  'pointcloud-data',
  'artifacts-robustness',
  'preprocessing-representation',
  'detection-segmentation',
  'calibration-synchronization',
  'sensor-health-diagnostics',
  'tracking-localization',
  'adas-safety',
  'systems-mlops',
];

export const GRADE_META: Record<
  Grade,
  { label: string; short: string; description: string; tone: string }
> = {
  0: {
    label: 'Again',
    short: 'Again',
    description: 'No real recall. See it again soon.',
    tone: 'grade-again',
  },
  1: {
    label: 'Hard',
    short: 'Hard',
    description: 'Remembered with effort or missed a part.',
    tone: 'grade-hard',
  },
  2: {
    label: 'Good',
    short: 'Good',
    description: 'Solid, correct explanation. Schedule normally.',
    tone: 'grade-good',
  },
  3: {
    label: 'Easy',
    short: 'Easy',
    description: 'Instant and complete. Push the interval out.',
    tone: 'grade-easy',
  },
};

export const DIFFICULTY_LABEL: Record<number, string> = {
  1: 'Foundation',
  2: 'Working',
  3: 'Advanced',
  4: 'Deep',
};

export const GRADES: Grade[] = [0, 1, 2, 3];

export function phaseTone(phase: number): string {
  return `phase-${phase}`;
}

export const GRADE_QUALITY: Record<Grade, number> = {
  0: 0,
  1: 0.5,
  2: 0.85,
  3: 1,
};

/**
 * Interview-style quality score from self-grades.
 * Good is a confident answer and should not read as a failing 67%.
 */
export function qualityScore(grades: Grade[]): number {
  if (grades.length === 0) return 0;
  const total = grades.reduce<number>((sum, grade) => sum + GRADE_QUALITY[grade], 0);
  return Math.round((total / grades.length) * 100);
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function percent(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export function cardLevel(card: Pick<Card, 'level'>): Level {
  return card.level;
}

export function labLevel(lab: Pick<Lab, 'level'>): Level {
  return lab.level;
}

export function cardCompetency(item: Pick<Card, 'competency'> | Pick<Lab, 'competency'>): Competency {
  return item.competency;
}

export function languageLabel(language: string): string {
  switch (language) {
    case 'python':
      return 'Python';
    case 'cpp':
      return 'C++';
    case 'bash':
      return 'Shell';
    case 'yaml':
      return 'YAML';
    case 'json':
      return 'JSON';
    default:
      return 'Text';
  }
}
