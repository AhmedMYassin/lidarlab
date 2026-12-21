import type {
  Artifact,
  Card,
  CardType,
  CodeSample,
  Competency,
  Domain,
  Level,
  Rubric,
  Scope,
  Solution,
} from '../../src/types';

interface FamilyMeta {
  phase: number;
  domain: Domain;
  competency: Competency;
  figure: string;
}

export const familyMeta: Record<string, FamilyMeta> = {
  'photon-to-point': { phase: 0, domain: 'shared', competency: 'optics-radiometry', figure: 'fig-photon-to-point' },
  'optics-link-budget': { phase: 1, domain: 'hardware', competency: 'optics-radiometry', figure: 'fig-range-equation' },
  'ranging-principles': { phase: 2, domain: 'hardware', competency: 'ranging-architectures', figure: 'fig-ranging-waveforms' },
  'scanning-architectures': { phase: 2, domain: 'hardware', competency: 'ranging-architectures', figure: 'fig-scanning-architectures' },
  emitters: { phase: 2, domain: 'hardware', competency: 'optics-radiometry', figure: 'fig-emitter-families' },
  'detectors-electronics': { phase: 3, domain: 'hardware', competency: 'detectors-electronics', figure: 'fig-detector-families' },
  'point-cloud-anatomy': { phase: 4, domain: 'pointcloud', competency: 'pointcloud-data', figure: 'fig-pointcloud-anatomy' },
  artifacts: { phase: 5, domain: 'pointcloud', competency: 'artifacts-robustness', figure: 'fig-blooming-vs-ghost' },
  'weather-interference': { phase: 5, domain: 'pointcloud', competency: 'artifacts-robustness', figure: 'fig-weather-attenuation' },
  preprocessing: { phase: 6, domain: 'pointcloud', competency: 'preprocessing-representation', figure: 'fig-preprocessing-pipeline' },
  'representations-features': { phase: 6, domain: 'pointcloud', competency: 'preprocessing-representation', figure: 'fig-representations' },
  detection: { phase: 7, domain: 'perception', competency: 'detection-segmentation', figure: 'fig-detection-tree' },
  'segmentation-tracking': { phase: 7, domain: 'perception', competency: 'detection-segmentation', figure: 'fig-segmentation-tracking' },
  calibration: { phase: 8, domain: 'perception', competency: 'calibration-synchronization', figure: 'fig-calibration-frames' },
  'sensor-health': { phase: 8, domain: 'perception', competency: 'sensor-health-diagnostics', figure: 'fig-blockage-signals' },
  'adas-safety': { phase: 9, domain: 'systems', competency: 'adas-safety', figure: 'fig-adas-levels' },
  'system-design': { phase: 9, domain: 'systems', competency: 'systems-mlops', figure: 'fig-system-architecture' },
  interview: { phase: 10, domain: 'shared', competency: 'systems-mlops', figure: 'fig-end-to-end-stack' },
};

export interface CardSeed {
  id: string;
  family: keyof typeof familyMeta | string;
  step: number;
  type?: CardType;
  level: Level;
  title: string;
  problem: string;
  question: string;
  answer: string;
  terms: string[];
  refs: string[];
  figures?: string[];
  promptFigure?: string;
  /** [mustHit[], redFlags[]] */
  rubric: [string[], string[]];
  tags?: string[];
  domain?: Domain;
  competency?: Competency;
  scope?: Scope;
  artifact?: Artifact;
  difficulty?: 1 | 2 | 3 | 4;
  minutes?: number;
  formula?: string;
  datasheet?: string;
  code?: CodeSample;
  solutions?: Solution[];
  checklist?: string[];
  followUps?: string[];
  staffSignal?: string[];
  standard?: string;
}

const defaultArtifact: Record<CardType, Artifact> = {
  concept: 'answer',
  contrast: 'answer',
  predict: 'answer',
  calculation: 'calculation',
  figure: 'diagnosis',
  diagnostic: 'diagnosis',
  design: 'design',
  incident: 'trace',
  interview: 'answer',
  review: 'answer',
};

const defaultScope: Record<Domain, Scope> = {
  hardware: 'sensor',
  pointcloud: 'module',
  perception: 'module',
  systems: 'vehicle',
  shared: 'module',
};

const defaultMinutes: Record<Level, number> = { 1: 3, 2: 5, 3: 7, 4: 10 };

/** Compact constructor that fills consistent metadata defaults. */
export function c(seed: CardSeed): Card {
  const meta = familyMeta[seed.family];
  if (!meta) throw new Error(`Unknown family ${seed.family} for card ${seed.id}`);
  const type = seed.type ?? 'concept';
  const domain = seed.domain ?? meta.domain;
  const rubric: Rubric = { mustHit: seed.rubric[0], redFlags: seed.rubric[1] };
  const level = seed.level;
  return {
    id: seed.id,
    phase: meta.phase,
    domain,
    type,
    title: seed.title,
    problem: seed.problem,
    question: seed.question,
    answer: seed.answer,
    terms: seed.terms,
    refs: seed.refs,
    figures: seed.figures ?? [meta.figure],
    ...(seed.promptFigure ? { promptFigure: seed.promptFigure } : {}),
    tags: seed.tags ?? [seed.family, domain],
    difficulty: seed.difficulty ?? level,
    minutes: seed.minutes ?? defaultMinutes[level],
    level,
    competency: seed.competency ?? meta.competency,
    scope: seed.scope ?? defaultScope[domain],
    artifact: seed.artifact ?? defaultArtifact[type],
    rubric,
    familyId: seed.family,
    step: seed.step,
    ...(seed.formula ? { formula: seed.formula } : {}),
    ...(seed.datasheet ? { datasheet: seed.datasheet } : {}),
    ...(seed.code ? { code: seed.code } : {}),
    ...(seed.solutions ? { solutions: seed.solutions } : {}),
    ...(seed.checklist ? { checklist: seed.checklist } : {}),
    ...(seed.followUps ? { followUps: seed.followUps } : {}),
    ...(seed.standard ? { standard: seed.standard } : {}),
    ...(seed.staffSignal
      ? { staffSignal: seed.staffSignal }
      : level >= 3
        ? { staffSignal: ['States assumptions, failure mode, and a measurable check or trade-off'] }
        : {}),
  };
}
