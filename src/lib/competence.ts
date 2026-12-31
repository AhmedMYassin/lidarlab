import type { Card, Lab, ProgressStore } from '../types';
import { cardLevel, labLevel, qualityScore } from './ui';
import { isRetainedCard, isSolvedLab } from './readiness';

interface DimensionEvidence {
  id: string;
  label: string;
  description: string;
  level: number;
  levelLabel: string;
  evidence: {
    exposure: string;
    understanding: string;
    application: string;
    judgment: string;
    ownership: string;
  };
  nextStep: string;
}

const LEVEL_LABELS = ['Not started', 'Exposure', 'Understanding', 'Application', 'Engineering judgment', 'Ownership'];

export const DIMENSIONS: {
  id: string;
  label: string;
  description: string;
  cardMatch: (card: Card) => boolean;
  labMatch: (lab: Lab) => boolean;
}[] = [
  {
    id: 'fundamentals',
    label: 'LiDAR fundamentals',
    description: 'Explain measurement principles and limitations.',
    cardMatch: (card) =>
      card.domain === 'hardware' ||
      card.familyId === 'photon-to-point' ||
      card.familyId === 'optics-link-budget' ||
      card.familyId === 'ranging-principles' ||
      card.familyId === 'emitters' ||
      card.familyId === 'detectors-electronics',
    labMatch: (lab) =>
      ['photon-to-point', 'optics-link-budget', 'ranging-principles', 'scanning-architectures', 'detectors-electronics', 'emitters'].includes(lab.familyId),
  },
  {
    id: 'pointcloud',
    label: 'Point-cloud processing',
    description: 'Implement and analyze filtering, geometry, and representations.',
    cardMatch: (card) =>
      ['point-cloud-anatomy', 'preprocessing', 'artifacts', 'weather-interference', 'representations-features'].includes(card.familyId),
    labMatch: (lab) =>
      ['point-cloud-anatomy', 'artifacts', 'weather-interference', 'preprocessing', 'representations-features'].includes(lab.familyId),
  },
  {
    id: 'perception',
    label: 'Perception',
    description: 'Design detection, segmentation, tracking, and uncertainty pipelines.',
    cardMatch: (card) => ['detection', 'segmentation-tracking'].includes(card.familyId),
    labMatch: (lab) => ['detection', 'segmentation-tracking'].includes(lab.familyId),
  },
  {
    id: 'cpp',
    label: 'C++ engineering',
    description: 'Solve memory, ownership, concurrency, and geometry problems.',
    cardMatch: (card) =>
      card.familyId === 'software-geometry' ||
      ['rt-concurrency-zero-copy', 'rt-races-deadlocks', 'rt-api-interfaces', 'rt-frame-overrun', 'sw-cpp-performance'].includes(card.id),
    labMatch: (lab) =>
      lab.familyId === 'software-geometry' ||
      ['lab-software-spsc-ring-cpp', 'lab-frame-overrun-wcet'].includes(lab.id),
  },
  {
    id: 'realtime',
    label: 'Real-time systems',
    description: 'Analyze latency, throughput, WCET, determinism, and overload.',
    cardMatch: (card) => card.familyId === 'software-runtime' || card.id === 'sys-architecture-data-rate',
    labMatch: (lab) =>
      lab.familyId === 'software-runtime' || ['lab-latency-pipeline-budget', 'lab-gpu-int8-profiling'].includes(lab.id),
  },
  {
    id: 'system-design',
    label: 'System design',
    description: 'Defend a complete architecture, interfaces, and data/validation loop.',
    cardMatch: (card) => ['system-design', 'adas-safety'].includes(card.familyId) || card.familyId === 'calibration',
    labMatch: (lab) => ['system-design', 'adas-safety', 'calibration', 'sensor-health'].includes(lab.familyId),
  },
  {
    id: 'safety',
    label: 'Safety',
    description: 'Analyze failure scenarios, degradation, calibration/health, and standards.',
    cardMatch: (card) =>
      ['adas-safety', 'software-assurance', 'sensor-health', 'calibration'].includes(card.familyId),
    labMatch: (lab) =>
      ['adas-safety', 'software-assurance', 'sensor-health', 'calibration'].includes(lab.familyId),
  },
  {
    id: 'seniority',
    label: 'Seniority & ownership',
    description: 'Demonstrate technical leadership, judgment, and follow-through.',
    cardMatch: (card) => card.familyId === 'engineering-leadership' || card.familyId === 'interview',
    labMatch: (lab) => lab.familyId === 'engineering-leadership' || lab.familyId === 'interview',
  },
];

export function cardsForDimension(cards: Card[], dimensionId: string): Card[] {
  const dimension = DIMENSIONS.find((item) => item.id === dimensionId);
  return dimension ? cards.filter(dimension.cardMatch) : cards;
}

function levelsReached(
  cards: Card[],
  labs: Lab[],
  store: ProgressStore,
  dimension: (typeof DIMENSIONS)[number],
  fullLoops: number,
): { level: number; evidence: DimensionEvidence['evidence'] } {
  const dimCards = cards.filter(dimension.cardMatch);
  const dimLabs = labs.filter(dimension.labMatch);
  const touchedCards = dimCards.filter((card) => store.cards[card.id]);
  const touchedLabs = dimLabs.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0);
  const retained = dimCards.filter((card) => isRetainedCard(store.cards[card.id]));
  const solved = dimLabs.filter((lab) => isSolvedLab(store.labs[lab.id]));
  const applicationKinds = new Set(['calculation', 'code', 'diagnostic']);
  const appLabs = solved.filter((lab) => applicationKinds.has(lab.kind));
  const judgmentLabs = solved.filter((lab) => lab.kind === 'design' || lab.kind === 'incident');
  const seniorRetained = retained.filter((card) => cardLevel(card) >= 3);
  const ownedLabs = judgmentLabs.filter((lab) => labLevel(lab) >= 3);

  const targetUnderstanding = Math.max(2, Math.ceil(dimCards.length * 0.2));
  const targetApplication = Math.max(1, Math.ceil(Math.max(1, dimLabs.filter((lab) => applicationKinds.has(lab.kind)).length) * 0.25));
  const hasExposure = touchedCards.length + touchedLabs.length > 0;
  const hasUnderstanding = retained.length >= targetUnderstanding;
  const hasApplication = appLabs.length >= targetApplication;
  const hasJudgment = judgmentLabs.length >= 1 && seniorRetained.length >= 1;
  const hasOwnership = fullLoops >= 1 && ownedLabs.length >= 1;

  let level = 0;
  if (hasExposure) level = 1;
  if (hasUnderstanding) level = 2;
  if (hasApplication) level = 3;
  if (hasJudgment) level = 4;
  if (hasOwnership) level = 5;

  return {
    level,
    evidence: {
      exposure: `Studied ${touchedCards.length + touchedLabs.length} item(s)`,
      understanding: `${retained.length}/${targetUnderstanding} retained cards (Good+ twice)`,
      application: `${appLabs.length}/${targetApplication} solved calculation/code/diagnostic lab(s)`,
      judgment: `${judgmentLabs.length} design/incident lab(s) + ${seniorRetained.length} retained senior card(s)`,
      ownership: `${ownedLabs.length} solved L3+ design/incident lab(s) + ${fullLoops} qualifying full-loop mock(s)`,
    },
  };
}

/**
 * Evidence-based readiness matrix: five demonstrated-competence levels across
 * eight dimensions. Completion/reading alone never exceeds Exposure.
 */
export function computeCompetenceMatrix(
  cards: Card[],
  labs: Lab[],
  store: ProgressStore,
): DimensionEvidence[] {
  const fullLoops = store.sessions.filter(
    (session) =>
      session.mode === 'full-loop' &&
      session.results.length >= 8 &&
      qualityScore(session.results.map((result) => result.grade)) >= 70,
  ).length;

  return DIMENSIONS.map((dimension) => {
    const { level, evidence } = levelsReached(cards, labs, store, dimension, fullLoops);
    let nextStep = 'Start with one question in this area.';
    if (level === 1) nextStep = 'Review retained recall until at least the understanding threshold is met.';
    else if (level === 2) nextStep = 'Solve an application lab (calculation, diagnostic, or code) at Good or above.';
    else if (level === 3) nextStep = 'Complete a design/incident lab and retain a senior-level card.';
    else if (level === 4) nextStep = 'Solve an L3+ design/incident lab and pass a full-loop mock to demonstrate ownership.';
    else nextStep = 'Maintain with spaced review and new mock scenarios; defend trade-offs and incident follow-through.';
    return {
      id: dimension.id,
      label: dimension.label,
      description: dimension.description,
      level,
      levelLabel: LEVEL_LABELS[level] ?? 'Not started',
      evidence,
      nextStep,
    };
  });
}

