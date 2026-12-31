export type Domain = 'hardware' | 'pointcloud' | 'perception' | 'systems' | 'shared';

export type CardType =
  | 'concept'
  | 'contrast'
  | 'predict'
  | 'calculation'
  | 'figure'
  | 'diagnostic'
  | 'design'
  | 'incident'
  | 'interview'
  | 'review';

export type LabKind = 'calculation' | 'diagnostic' | 'code' | 'design' | 'incident';

export type Level = 1 | 2 | 3 | 4;

export type DepthLevel = 'must-know' | 'should-know' | 'advanced';

export type Competency =
  | 'optics-radiometry'
  | 'ranging-architectures'
  | 'detectors-electronics'
  | 'pointcloud-data'
  | 'artifacts-robustness'
  | 'preprocessing-representation'
  | 'detection-segmentation'
  | 'calibration-synchronization'
  | 'sensor-health-diagnostics'
  | 'tracking-localization'
  | 'adas-safety'
  | 'systems-mlops';

export type Scope = 'sensor' | 'module' | 'vehicle' | 'fleet';

export type Artifact =
  | 'answer'
  | 'calculation'
  | 'diagnosis'
  | 'design'
  | 'code'
  | 'trace'
  | 'spec';

export interface Rubric {
  mustHit: string[];
  redFlags: string[];
}

/** Spoken-answer layers: the full `answer` field is the depth version. */
export interface AnswerLayers {
  thirtySeconds: string;
  threeMinutes: string;
}

/** How a mid-level, senior, and staff engineer would answer differently. */
export interface LevelSignals {
  mid: string;
  senior: string;
  staff: string;
}

export type Grade = 0 | 1 | 2 | 3;

export interface CodeSample {
  language: 'python' | 'cpp' | 'bash' | 'yaml' | 'json' | 'text';
  content: string;
  caption?: string;
}

export interface Resource {
  label: string;
  url: string;
}

/** A bibliography entry. Cards and labs reference these by `id` through `refs`. */
export interface Source {
  id: string;
  label: string;
  url: string;
  kind: 'paper' | 'standard' | 'docs' | 'book' | 'dataset' | 'article';
  note?: string;
}

/**
 * One way to implement a concept. A concept card may be satisfied by several
 * designs; each has a situation where it fits and a cost to accept.
 */
export interface Solution {
  approach: string;
  useWhen: string;
  tradeoff: string;
}

/**
 * A category of related questions that build on one another. The family
 * states the shared problem once; each member card asks a single, focused
 * question that adds one step toward solving it.
 */
export interface ConceptFamily {
  id: string;
  title: string;
  phase: number;
  domain: Domain;
  problem: string;
  summary: string;
  /** The competency this ladder primarily trains. */
  competency: Competency;
  /** How central this family is to the role-specific target. */
  depth: DepthLevel;
}

export interface Phase {
  id: number;
  name: string;
  weeks: string;
  description: string;
  focus: string[];
}

export interface Card {
  id: string;
  phase: number;
  domain: Domain;
  type: CardType;
  title: string;
  /** The situation, tension, or failing case that motivates the question. */
  problem: string;
  /** One focused question. Additional sub-questions belong in followUps or sibling cards. */
  question: string;
  /** Optional figure shown alongside the question (e.g. a "what is wrong here?" prompt). */
  promptFigure?: string;
  answer: string;
  /** Alternative designs that solve the same problem under different constraints. */
  solutions?: Solution[];
  /** Optional equation highlighted after the answer (KaTeX). */
  formula?: string;
  /** Optional datasheet-style context, e.g. a representative spec table row. */
  datasheet?: string;
  code?: CodeSample;
  checklist?: string[];
  followUps?: string[];
  answerLayers?: AnswerLayers;
  levelSignals?: LevelSignals;
  /** Bibliography IDs resolved to `references` in content/index.ts. */
  refs: string[];
  references?: Resource[];
  /** Glossary term IDs used by this card. */
  terms: string[];
  /** Figure IDs shown after the answer is revealed. */
  figures: string[];
  tags: string[];
  difficulty: 1 | 2 | 3 | 4;
  minutes: number;
  level: Level;
  competency: Competency;
  scope: Scope;
  artifact: Artifact;
  rubric: Rubric;
  staffSignal?: string[];
  familyId: string;
  /** Build-up position of this card within its family (1-based). */
  step: number;
  standard?: string;
}

export interface Lab {
  id: string;
  phase: number;
  domain: Domain;
  kind: LabKind;
  title: string;
  scenario: string;
  promptFigure?: string;
  code?: CodeSample;
  prompt: string;
  hints?: string[];
  modelAnswer: string;
  checklist?: string[];
  refs: string[];
  references?: Resource[];
  terms?: string[];
  figures?: string[];
  tags: string[];
  minutes: number;
  level: Level;
  competency: Competency;
  scope: Scope;
  artifact: Artifact;
  rubric: Rubric;
  staffSignal?: string[];
  answerLayers?: AnswerLayers;
  levelSignals?: LevelSignals;
  familyId: string;
  standard?: string;
}

export interface Term {
  id: string;
  term: string;
  aliases?: string[];
  domain: Domain;
  definition: string;
  formula?: string;
  unit?: string;
  related?: string[];
  refs?: string[];
  references?: Resource[];
  standard?: string;
  /** Populated in content/index.ts from card.terms. */
  cardIds?: string[];
}

export interface Figure {
  id: string;
  src: string;
  alt: string;
  caption: string;
  credit: string;
  license: string;
  sourceUrl?: string;
}

export interface AtlasEntry {
  id: string;
  name: string;
  aliases: string[];
  symptom: string;
  mechanism: string;
  detection: string[];
  sensorMitigation: string[];
  softwareMitigation: string[];
  figureId: string;
  cardIds: string[];
  labIds: string[];
  terms: string[];
}

export interface TrackWeek {
  week: number;
  title: string;
  focus: string;
  families: string[];
  labs: string[];
  outcome: string;
  hardwareOptional?: string;
  links?: { label: string; to: string }[];
}

export interface LearningTrack {
  id: string;
  name: string;
  audience: string;
  description: string;
  roleId: RoleOverlay['id'];
  weeks: TrackWeek[];
}

export interface RoleOverlay {
  id: 'broad' | 'hardware' | 'perception' | 'systems' | 'validation' | 'research' | 'software';
  name: string;
  description: string;
  topics: string[];
}

export type ThemeMode = 'system' | 'dark' | 'light';

export interface Settings {
  theme: ThemeMode;
  dailyNewLimit: number;
  roles: RoleOverlay['id'][];
}

export interface ReviewEvent {
  at: string;
  grade: Grade;
}

export interface CardProgress {
  cardId: string;
  reps: number;
  lapses: number;
  interval: number;
  ease: number;
  due: string;
  lastGrade: Grade;
  lastReviewedAt: string;
  history: ReviewEvent[];
}

export interface LabProgress {
  labId: string;
  attempts: number;
  lastGrade: Grade;
  lastAttemptAt: string;
  notes: string;
  /** Spaced-review schedule for the lab (optional for older saved progress). */
  due?: string;
  interval?: number;
  reps?: number;
}

export interface MockQuestionResult {
  itemId: string;
  title: string;
  note: string;
  grade: Grade;
}

export interface MockSession {
  id: string;
  startedAt: string;
  finishedAt: string;
  seconds: number;
  focus: 'mixed' | Domain;
  mode?: 'quick' | 'full-loop';
  results: MockQuestionResult[];
}

export interface DecisionEntry {
  option: string;
  reasoning: string;
  revealed: boolean;
}

export interface ProgressStore {
  version: 1;
  cards: Record<string, CardProgress>;
  cardAnswers: Record<string, string>;
  labs: Record<string, LabProgress>;
  decisions: Record<string, DecisionEntry>;
  sessions: MockSession[];
  settings: Settings;
}

export interface ReviewQueueItem {
  card: Card;
  progress?: CardProgress;
  isNew: boolean;
}

export type VisualSceneId =
  | 'chain-overview'
  | 'range-time'
  | 'spherical'
  | 'photon-budget'
  | 'point-attributes'
  | 'accuracy-precision'
  | 'frames'
  | 'range-bias'
  | 'artifact-direct'
  | 'single-bounce'
  | 'multi-bounce'
  | 'artifact-triage'
  | 'glass-layers'
  | 'ghost-diagnose'
  | 'ghost-mitigate'
  | 'scan-timeline'
  | 'translation-shear'
  | 'yaw-shear'
  | 'deskew-transform'
  | 'pipeline-order'
  | 'motion-symptoms'
  | 'motion-test'
  | 'voxel-scale'
  | 'frame-budget'
  | 'adas-output'
  | 'family-buildup';

export interface VisualModelItem {
  label: string;
  /** Markdown with inline or display math. */
  value: string;
}

export interface VisualStep {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  concept: string;
  points: string[];
  models: VisualModelItem[];
  takeaway: string;
  scene: VisualSceneId;
  cardIds: string[];
  refs: string[];
  /** Render the card's interactive CardVisual instead of the scene. */
  cardVisual?: boolean;
}

export interface CompetenceLevel {
  id: 'exposure' | 'understanding' | 'application' | 'judgment' | 'ownership';
  order: number;
  label: string;
  description: string;
}

export interface LearningProfile {
  id: string;
  name: string;
  audience: string;
  emphasis: string;
  startHere: string[];
  recommendedFamilies: string[];
  recommendedLabs: string[];
}

export interface FlagshipProject {
  id: string;
  index: number;
  title: string;
  problem: string;
  requirements: string[];
  constraints: string[];
  architectureFigureId: string;
  implementation: string;
  labs: string[];
  cards: string[];
  tests: string[];
  performanceMetrics: string[];
  failureScenarios: string[];
  interviewQuestions: string[];
  refs: string[];
  references?: Resource[];
}

export interface DecisionChallenge {
  id: string;
  index: number;
  title: string;
  scenario: string;
  prompt: string;
  decisionOptions: string[];
  expectedReasoning: string[];
  tradeoffs: string[];
  evidenceToChangeDecision: string[];
  refs: string[];
  references?: Resource[];
  terms?: string[];
}

export interface VisualChapter {
  id: string;
  title: string;
  tag: string;
  steps: number[];
}

export interface VisualLesson {
  id: string;
  /** The canonical card route that opens this walkthrough. */
  anchorCardId: string;
  familyId: string;
  phase: number;
  domain: Domain;
  title: string;
  eyebrow: string;
  blurb: string;
  chapters: VisualChapter[];
  steps: VisualStep[];
  /** True for walkthroughs generated from the card bank. */
  generated?: boolean;
}
