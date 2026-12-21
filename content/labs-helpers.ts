import type { Artifact, CodeSample, Lab, LabKind, Level, Rubric } from '../src/types';
import { familyMeta } from './cards/helpers';

export interface LabSeed {
  id: string;
  family: string;
  kind: LabKind;
  level: Level;
  title: string;
  scenario: string;
  prompt: string;
  code?: CodeSample;
  hints?: string[];
  modelAnswer: string;
  checklist?: string[];
  refs: string[];
  terms?: string[];
  figures?: string[];
  promptFigure?: string;
  tags?: string[];
  minutes?: number;
  rubric: [string[], string[]];
  staffSignal?: string[];
  standard?: string;
}

const artifactByKind: Record<LabKind, Artifact> = {
  calculation: 'calculation',
  diagnostic: 'diagnosis',
  code: 'code',
  design: 'design',
  incident: 'trace',
};

const defaultMinutes: Record<LabKind, number> = {
  calculation: 20,
  diagnostic: 25,
  code: 35,
  design: 40,
  incident: 45,
};

export function lab(seed: LabSeed): Lab {
  const meta = familyMeta[seed.family];
  if (!meta) throw new Error(`Unknown family ${seed.family} for lab ${seed.id}`);
  const rubric: Rubric = { mustHit: seed.rubric[0], redFlags: seed.rubric[1] };
  return {
    id: seed.id,
    phase: meta.phase,
    domain: meta.domain,
    kind: seed.kind,
    title: seed.title,
    scenario: seed.scenario,
    ...(seed.promptFigure ? { promptFigure: seed.promptFigure } : {}),
    prompt: seed.prompt,
    ...(seed.code ? { code: seed.code } : {}),
    ...(seed.hints ? { hints: seed.hints } : {}),
    modelAnswer: seed.modelAnswer,
    ...(seed.checklist ? { checklist: seed.checklist } : {}),
    refs: seed.refs,
    terms: seed.terms ?? [],
    figures: seed.figures ?? [meta.figure],
    tags: seed.tags ?? [seed.family, seed.kind],
    minutes: seed.minutes ?? defaultMinutes[seed.kind],
    level: seed.level,
    competency: meta.competency,
    scope: meta.domain === 'systems' ? 'vehicle' : 'module',
    artifact: artifactByKind[seed.kind],
    rubric,
    ...(seed.staffSignal
      ? { staffSignal: seed.staffSignal }
      : seed.level >= 3
        ? { staffSignal: ['States assumptions, quantifies at least one bound, and names how the result would be checked in data or test'] }
        : {}),
    familyId: seed.family,
    ...(seed.standard ? { standard: seed.standard } : {}),
  };
}
