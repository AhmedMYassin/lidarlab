/**
 * Content validation for LiDARLab.
 *
 * Run with `npm run validate`. Fails with a non-zero exit code when seed
 * content has broken references, duplicate IDs, missing required fields,
 * unbalanced math/code fences, or coverage gaps. Keep this dependency-free
 * so it stays fast and runs before the app is built.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  atlas,
  cards,
  families,
  figures,
  glossary,
  labs,
  phases,
  roles,
  sources,
  visualLessons,
} from '../content';
import { sourceIds } from '../content/sources';
import { cardVisuals } from '../content/card-visuals';
import { DIMENSIONS } from '../src/lib/competence';
import type {
  Artifact,
  Card,
  CardType,
  CodeSample,
  Competency,
  Domain,
  Lab,
  LabKind,
  Level,
  Scope,
  Term,
} from '../src/types';

const EXPECTED = {
  cards: 191,
  labs: 42,
  terms: 298,
  figures: 42,
  atlas: 12,
  phases: 11,
  roles: 7,
  families: 22,
  visualLessons: 4,
};

const VISUAL_SCENE_IDS = [
  'chain-overview',
  'range-time',
  'spherical',
  'photon-budget',
  'point-attributes',
  'accuracy-precision',
  'frames',
  'range-bias',
  'artifact-direct',
  'single-bounce',
  'multi-bounce',
  'artifact-triage',
  'glass-layers',
  'ghost-diagnose',
  'ghost-mitigate',
  'scan-timeline',
  'translation-shear',
  'yaw-shear',
  'deskew-transform',
  'pipeline-order',
  'motion-symptoms',
  'motion-test',
  'voxel-scale',
  'frame-budget',
  'adas-output',
];

const FAMILY_COUNTS: Record<string, number> = {
  'photon-to-point': 8,
  'optics-link-budget': 12,
  'ranging-principles': 12,
  'scanning-architectures': 8,
  emitters: 6,
  'detectors-electronics': 10,
  'point-cloud-anatomy': 10,
  artifacts: 12,
  'weather-interference': 7,
  preprocessing: 10,
  'representations-features': 8,
  detection: 12,
  'segmentation-tracking': 10,
  calibration: 11,
  'sensor-health': 8,
  'adas-safety': 11,
  'system-design': 7,
  interview: 6,
  'software-geometry': 5,
  'software-runtime': 10,
  'software-assurance': 4,
  'engineering-leadership': 4,
};

const LAB_KIND_COUNTS: Record<LabKind, number> = {
  calculation: 7,
  diagnostic: 10,
  code: 10,
  design: 10,
  incident: 5,
};

const DOMAINS: Domain[] = ['hardware', 'pointcloud', 'perception', 'systems', 'shared'];
const CARD_TYPES: CardType[] = [
  'concept',
  'contrast',
  'predict',
  'calculation',
  'figure',
  'diagnostic',
  'design',
  'incident',
  'interview',
  'review',
];
const LAB_KINDS: LabKind[] = ['calculation', 'diagnostic', 'code', 'design', 'incident'];
const LEVELS: Level[] = [1, 2, 3, 4];
const SCOPES: Scope[] = ['sensor', 'module', 'vehicle', 'fleet'];
const ARTIFACTS: Artifact[] = ['answer', 'calculation', 'diagnosis', 'design', 'code', 'trace', 'spec'];
const COMPETENCIES: Competency[] = [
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
const CODE_LANGUAGES: CodeSample['language'][] = ['python', 'cpp', 'bash', 'yaml', 'json', 'text'];
const ROLE_IDS = ['broad', 'hardware', 'perception', 'systems', 'validation', 'research', 'software'];

const errors: string[] = [];
const warnings: string[] = [];

function fail(scope: string, message: string): void {
  errors.push(`${scope}: ${message}`);
}

function warn(scope: string, message: string): void {
  warnings.push(`${scope}: ${message}`);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isHttpUrl(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function checkStringArray(
  scope: string,
  field: string,
  value: unknown,
  options: { min?: number; unique?: boolean } = {},
): string[] {
  const { min = 1, unique = true } = options;
  if (!Array.isArray(value)) {
    fail(scope, `${field} must be an array`);
    return [];
  }
  if (value.length < min) {
    fail(scope, `${field} must contain at least ${min} item(s)`);
  }
  value.forEach((entry, index) => {
    if (!isNonEmptyString(entry)) fail(scope, `${field}[${index}] must be a non-empty string`);
  });
  const texts = value.filter((entry): entry is string => typeof entry === 'string');
  if (unique) {
    const normalized = texts.map((entry) => entry.trim().toLowerCase());
    if (new Set(normalized).size !== normalized.length) {
      fail(scope, `${field} contains duplicate entries`);
    }
  }
  return texts;
}

function checkCode(scope: string, code: CodeSample | undefined): void {
  if (!code) return;
  if (!CODE_LANGUAGES.includes(code.language)) {
    fail(scope, `code.language “${String(code.language)}” is not supported`);
  }
  if (!isNonEmptyString(code.content)) {
    fail(scope, 'code.content must be non-empty');
  }
  if (code.caption !== undefined && !isNonEmptyString(code.caption)) {
    fail(scope, 'code.caption must be non-empty when present');
  }
}

function checkRubric(scope: string, rubric: unknown): void {
  if (!rubric || typeof rubric !== 'object') {
    fail(scope, 'rubric is required');
    return;
  }
  const { mustHit, redFlags } = rubric as { mustHit?: unknown; redFlags?: unknown };
  checkStringArray(scope, 'rubric.mustHit', mustHit, { min: 1 });
  checkStringArray(scope, 'rubric.redFlags', redFlags, { min: 1 });
}

function checkRefs(scope: string, refs: unknown, references: unknown): void {
  const ids = checkStringArray(scope, 'refs', refs, { min: 1 });
  for (const id of ids) {
    if (!sourceIds.has(id)) fail(scope, `refs contains unknown source id “${id}”`);
  }
  if (!Array.isArray(references) || references.length !== ids.length) {
    fail(scope, 'resolved references do not match refs');
    return;
  }
  const seen = new Set(ids);
  for (const reference of references as { label?: unknown; url?: unknown }[]) {
    if (!isNonEmptyString(reference.label) || !isHttpUrl(reference.url)) {
      fail(scope, 'resolved reference has an invalid label or URL');
    }
  }
  if (seen.size === 0 && references.length > 0) {
    fail(scope, 'references present without refs');
  }
}

function checkMathAndFences(scope: string, field: string, text: unknown): void {
  if (typeof text !== 'string') return;
  const withoutFences = text.replace(/```[\s\S]*?```/g, '');
  const fences = (text.match(/```/g) ?? []).length;
  if (fences % 2 !== 0) fail(scope, `${field} has an unbalanced code fence`);
  const dollars = (withoutFences.match(/(?<!\\)\$/g) ?? []).length;
  if (dollars % 2 !== 0) fail(scope, `${field} has an unbalanced “$” math delimiter`);
  if (/[^\S\n]*\\n/.test(withoutFences) && !withoutFences.includes('\\neq') && !withoutFences.includes('\\nu')) {
    // Literal backslash-n in prose usually means a write glitch. LaTeX newline
    // commands like \\n are not used in this content set.
    if (/\b(?:JSON|string|literal)\b/i.test(withoutFences) === false) {
      warn(scope, `${field} contains a literal “\\n” sequence`);
    }
  }
  if (/\t/.test(text) && (text.match(/\t/g) ?? []).length > 20) {
    warn(scope, `${field} contains an unusual number of literal tab characters`);
  }
  if (/(?:\\\\){4,}/.test(text)) {
    fail(scope, `${field} contains an over-escaped backslash run`);
  }
}

function checkTermRefs(scope: string, termIds: unknown, termMap: Map<string, Term>): string[] {
  const ids = checkStringArray(scope, 'terms', termIds, { min: 0 });
  for (const id of ids) {
    if (!termMap.has(id)) fail(scope, `terms contains unknown glossary id “${id}”`);
  }
  return ids;
}

function checkFigureRefs(
  scope: string,
  figureIds: unknown,
  field: string,
  figureSet: Map<string, unknown>,
): string[] {
  if (figureIds === undefined) return [];
  const ids = checkStringArray(scope, field, figureIds, { min: 0 });
  for (const id of ids) {
    if (!figureSet.has(id)) fail(scope, `${field} contains unknown figure id “${id}”`);
  }
  return ids;
}

function validateCard(
  card: Card,
  familyMap: Map<string, (typeof families)[number]>,
  termMap: Map<string, Term>,
  figureSet: Map<string, unknown>,
): void {
  const scope = `card:${card.id}`;
  if (!isNonEmptyString(card.id)) fail(scope, 'id must be non-empty');
  if (!isNonEmptyString(card.title)) fail(scope, 'title must be non-empty');
  for (const field of ['problem', 'question', 'answer'] as const) {
    if (!isNonEmptyString(card[field])) fail(scope, `${field} must be non-empty`);
    checkMathAndFences(scope, field, card[field]);
  }
  if (!CARD_TYPES.includes(card.type)) fail(scope, `unknown card type “${String(card.type)}”`);
  if (card.type === 'figure' && !cardVisuals[card.id]) fail(scope, 'figure cards need an interactive visual');
  if (!LEVELS.includes(card.level)) fail(scope, `invalid level “${String(card.level)}”`);
  if (![1, 2, 3, 4].includes(card.difficulty)) {
    fail(scope, `invalid difficulty “${String(card.difficulty)}”`);
  }
  if (!DOMAINS.includes(card.domain)) fail(scope, `unknown domain “${String(card.domain)}”`);
  if (!SCOPES.includes(card.scope)) fail(scope, `unknown scope “${String(card.scope)}”`);
  if (!ARTIFACTS.includes(card.artifact)) fail(scope, `unknown artifact “${String(card.artifact)}”`);
  if (!COMPETENCIES.includes(card.competency)) {
    fail(scope, `unknown competency “${String(card.competency)}”`);
  }
  if (!Number.isInteger(card.minutes) || card.minutes <= 0) fail(scope, 'minutes must be positive');
  if (!Number.isInteger(card.phase) || card.phase < 0 || card.phase >= phases.length) {
    fail(scope, `invalid phase “${String(card.phase)}”`);
  }
  if (!Number.isInteger(card.step) || card.step < 1) fail(scope, 'step must be a positive integer');

  const family = familyMap.get(card.familyId);
  if (!family) {
    fail(scope, `unknown family “${card.familyId}”`);
  } else {
    if (card.phase !== family.phase) {
      fail(scope, `phase ${card.phase} does not match family phase ${family.phase}`);
    }
    if (card.domain !== family.domain) {
      fail(scope, `domain ${card.domain} does not match family domain ${family.domain}`);
    }
    if (card.competency !== family.competency) {
      fail(scope, `competency ${card.competency} does not match family competency ${family.competency}`);
    }
  }

  checkMathAndFences(scope, 'answer', card.answer);
  checkMathAndFences(scope, 'formula', card.formula ?? '');
  checkRefs(scope, card.refs, card.references);
  checkStringArray(scope, 'tags', card.tags, { min: 1 });
  checkTermRefs(scope, card.terms, termMap);
  const figures = checkFigureRefs(scope, card.figures, 'figures', figureSet);
  if (card.promptFigure !== undefined) {
    if (!isNonEmptyString(card.promptFigure)) fail(scope, 'promptFigure must be non-empty');
    else if (!figureSet.has(card.promptFigure)) fail(scope, `unknown promptFigure “${card.promptFigure}”`);
  }
  if (!card.rubric) fail(scope, 'rubric is required');
  else checkRubric(scope, card.rubric);

  if (card.code) checkCode(scope, card.code);
  if (card.formula !== undefined && !isNonEmptyString(card.formula)) {
    fail(scope, 'formula must be non-empty when present');
  }
  if (card.formula && card.formula.includes('$')) {
    fail(scope, 'formula should store raw LaTeX without $ delimiters');
  }
  if (card.datasheet !== undefined) {
    if (!isNonEmptyString(card.datasheet)) fail(scope, 'datasheet must be non-empty when present');
    checkMathAndFences(scope, 'datasheet', card.datasheet);
  }
  if (card.solutions !== undefined) {
    if (!Array.isArray(card.solutions) || card.solutions.length === 0) {
      fail(scope, 'solutions must be a non-empty array when present');
    } else {
      card.solutions.forEach((solution, index) => {
        if (
          !isNonEmptyString(solution.approach) ||
          !isNonEmptyString(solution.useWhen) ||
          !isNonEmptyString(solution.tradeoff)
        ) {
          fail(scope, `solutions[${index}] must have approach, useWhen, and tradeoff`);
        }
      });
    }
  }
  if (card.checklist !== undefined) checkStringArray(scope, 'checklist', card.checklist, { min: 1 });
  if (card.followUps !== undefined) {
    const followUps = checkStringArray(scope, 'followUps', card.followUps, { min: 1 });
    for (const followUp of followUps) checkMathAndFences(scope, 'followUps', followUp);
  }
  if (card.level >= 3) {
    checkStringArray(scope, 'staffSignal', card.staffSignal, { min: 1, unique: false });
  } else if (card.staffSignal !== undefined) {
    checkStringArray(scope, 'staffSignal', card.staffSignal, { min: 1, unique: false });
  }

  const question = card.question;
  const questionMarks = (question.match(/\?/g) ?? []).length;
  if (questionMarks > 1) fail(scope, `question asks ${questionMarks} direct questions; keep one focused question`);
  if (/\n\s*\d+[.)]/.test(question)) {
    fail(scope, 'question contains a numbered sub-question list; split into followUps or sibling cards');
  }
}

function validateLab(
  lab: Lab,
  familyMap: Map<string, (typeof families)[number]>,
  termMap: Map<string, Term>,
  figureSet: Map<string, unknown>,
): void {
  const scope = `lab:${lab.id}`;
  if (!isNonEmptyString(lab.id)) fail(scope, 'id must be non-empty');
  if (!isNonEmptyString(lab.title)) fail(scope, 'title must be non-empty');
  for (const field of ['scenario', 'prompt', 'modelAnswer'] as const) {
    if (!isNonEmptyString(lab[field])) fail(scope, `${field} must be non-empty`);
    checkMathAndFences(scope, field, lab[field]);
  }
  if (!LAB_KINDS.includes(lab.kind)) fail(scope, `unknown lab kind “${String(lab.kind)}”`);
  if (!LEVELS.includes(lab.level)) fail(scope, `invalid level “${String(lab.level)}”`);
  if (!DOMAINS.includes(lab.domain)) fail(scope, `unknown domain “${String(lab.domain)}”`);
  if (!SCOPES.includes(lab.scope)) fail(scope, `unknown scope “${String(lab.scope)}”`);
  if (!ARTIFACTS.includes(lab.artifact)) fail(scope, `unknown artifact “${String(lab.artifact)}”`);
  if (!COMPETENCIES.includes(lab.competency)) {
    fail(scope, `unknown competency “${String(lab.competency)}”`);
  }
  if (!Number.isInteger(lab.minutes) || lab.minutes <= 0) fail(scope, 'minutes must be positive');
  if (!Number.isInteger(lab.phase) || lab.phase < 0 || lab.phase >= phases.length) {
    fail(scope, `invalid phase “${String(lab.phase)}”`);
  }
  const family = familyMap.get(lab.familyId);
  if (!family) {
    fail(scope, `unknown family “${lab.familyId}”`);
  } else if (lab.phase !== family.phase) {
    fail(scope, `phase ${lab.phase} does not match family phase ${family.phase}`);
  }
  checkRefs(scope, lab.refs, lab.references);
  checkStringArray(scope, 'tags', lab.tags, { min: 1 });
  if (lab.terms !== undefined) checkTermRefs(scope, lab.terms, termMap);
  checkFigureRefs(scope, lab.figures ?? [], 'figures', figureSet);
  if (lab.promptFigure !== undefined) {
    if (!isNonEmptyString(lab.promptFigure)) fail(scope, 'promptFigure must be non-empty');
    else if (!figureSet.has(lab.promptFigure)) fail(scope, `unknown promptFigure “${lab.promptFigure}”`);
  }
  if (lab.figures === undefined || lab.figures.length === 0) {
    if (!lab.promptFigure) warn(scope, 'no figure or promptFigure attached');
  }
  if (lab.rubric) checkRubric(scope, lab.rubric);
  else fail(scope, 'rubric is required');
  if (lab.code) checkCode(scope, lab.code);
  if (lab.kind === 'code' && !lab.code) fail(scope, 'code labs must include a code sample');
  if (lab.hints !== undefined) checkStringArray(scope, 'hints', lab.hints, { min: 1 });
  if (lab.checklist !== undefined) checkStringArray(scope, 'checklist', lab.checklist, { min: 1 });
  if (lab.level >= 3) {
    checkStringArray(scope, 'staffSignal', lab.staffSignal, { min: 1, unique: false });
  } else if (lab.staffSignal !== undefined) {
    checkStringArray(scope, 'staffSignal', lab.staffSignal, { min: 1, unique: false });
  }
  if (/\n\s*\d+[.)]/.test(lab.prompt)) {
    warn(scope, 'prompt contains a numbered list; verify it stays a single focused task');
  }
}

function validateFigures(): Map<string, (typeof figures)[number]> {
  if (figures.length !== EXPECTED.figures) {
    fail('figures', `expected ${EXPECTED.figures} figures, found ${figures.length}`);
  }
  const figureMap = new Map<string, (typeof figures)[number]>();
  const figureDir = path.resolve('public/figures');
  for (const figure of figures) {
    const scope = `figure:${figure.id}`;
    if (!isNonEmptyString(figure.id)) fail(scope, 'id must be non-empty');
    if (figureMap.has(figure.id)) fail(scope, 'duplicate figure id');
    figureMap.set(figure.id, figure);
    if (figure.src !== `/figures/${figure.id}.svg`) {
      fail(scope, `src “${figure.src}” must be /figures/${figure.id}.svg`);
    }
    if (!isNonEmptyString(figure.alt)) fail(scope, 'alt must be non-empty');
    if (!isNonEmptyString(figure.caption)) fail(scope, 'caption must be non-empty');
    if (!isNonEmptyString(figure.credit) || !figure.credit.includes('LiDARLab')) {
      fail(scope, 'credit must identify LiDARLab original work');
    }
    if (figure.license !== 'CC BY 4.0') fail(scope, `license must be CC BY 4.0, got “${figure.license}”`);
    const file = path.join(figureDir, `${figure.id}.svg`);
    if (!fs.existsSync(file)) {
      fail(scope, `missing SVG file at public/figures/${figure.id}.svg`);
      continue;
    }
    const svg = fs.readFileSync(file, 'utf8');
    if (!svg.trimStart().startsWith('<svg') || !svg.includes('</svg>')) {
      fail(scope, 'SVG file is malformed');
    }
    if (svg.length < 500) fail(scope, 'SVG file is suspiciously small');
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(svg)) {
      fail(scope, 'SVG file contains control characters');
    }
  }

  const dirFiles = fs.existsSync(figureDir)
    ? fs.readdirSync(figureDir).filter((name) => name.endsWith('.svg'))
    : [];
  for (const file of dirFiles) {
    const id = file.replace(/\.svg$/, '');
    if (!figureMap.has(id)) fail('figures', `unregistered SVG file public/figures/${file}`);
  }
  return figureMap;
}

function validateAtlas(
  figureMap: Map<string, unknown>,
  cardIds: Set<string>,
  labIds: Set<string>,
  termMap: Map<string, Term>,
): void {
  if (atlas.length !== EXPECTED.atlas) {
    fail('atlas', `expected ${EXPECTED.atlas} atlas entries, found ${atlas.length}`);
  }
  const seen = new Set<string>();
  for (const entry of atlas) {
    const scope = `atlas:${entry.id}`;
    if (!isNonEmptyString(entry.id)) fail(scope, 'id must be non-empty');
    if (seen.has(entry.id)) fail(scope, 'duplicate atlas id');
    seen.add(entry.id);
    if (!isNonEmptyString(entry.name)) fail(scope, 'name must be non-empty');
    checkStringArray(scope, 'aliases', entry.aliases, { min: 1 });
    for (const field of ['symptom', 'mechanism'] as const) {
      if (!isNonEmptyString(entry[field])) fail(scope, `${field} must be non-empty`);
      checkMathAndFences(scope, field, entry[field]);
    }
    checkStringArray(scope, 'detection', entry.detection, { min: 2 });
    checkStringArray(scope, 'sensorMitigation', entry.sensorMitigation, { min: 1 });
    checkStringArray(scope, 'softwareMitigation', entry.softwareMitigation, { min: 1 });
    if (!figureMap.has(entry.figureId)) fail(scope, `unknown figureId “${entry.figureId}”`);
    for (const id of checkStringArray(scope, 'cardIds', entry.cardIds, { min: 1 })) {
      if (!cardIds.has(id)) fail(scope, `unknown card id “${id}”`);
    }
    for (const id of checkStringArray(scope, 'labIds', entry.labIds, { min: 1 })) {
      if (!labIds.has(id)) fail(scope, `unknown lab id “${id}”`);
    }
    for (const id of checkStringArray(scope, 'terms', entry.terms, { min: 1 })) {
      if (!termMap.has(id)) fail(scope, `unknown term id “${id}”`);
    }
  }
}

function validateVisualLessons(
  familyMap: Map<string, (typeof families)[number]>,
  cardMap: Map<string, Card>,
): void {
  if (visualLessons.length !== EXPECTED.visualLessons) {
    fail(
      'visualLessons',
      `expected ${EXPECTED.visualLessons} visual lessons, found ${visualLessons.length}`,
    );
  }
  const lessonIds = new Set<string>();
  const familiesSeen = new Set<string>();
  const anchorsSeen = new Set<string>();
  for (const lesson of visualLessons) {
    const scope = `visualLesson:${lesson.id}`;
    if (!isNonEmptyString(lesson.id)) fail(scope, 'id must be non-empty');
    if (lessonIds.has(lesson.id)) fail(scope, 'duplicate visual lesson id');
    lessonIds.add(lesson.id);
    if (!isNonEmptyString(lesson.title) || !isNonEmptyString(lesson.eyebrow) || !isNonEmptyString(lesson.blurb)) {
      fail(scope, 'title, eyebrow, and blurb must be non-empty');
    }
    const family = familyMap.get(lesson.familyId);
    if (!family) {
      fail(scope, `unknown familyId “${lesson.familyId}”`);
    } else {
      if (familiesSeen.has(lesson.familyId)) fail(scope, 'duplicate walkthrough for one family');
      familiesSeen.add(lesson.familyId);
      if (lesson.phase !== family.phase) fail(scope, `phase ${lesson.phase} does not match family phase ${family.phase}`);
      if (lesson.domain !== family.domain) fail(scope, `domain “${lesson.domain}” does not match family domain “${family.domain}”`);
    }
    const anchor = cardMap.get(lesson.anchorCardId);
    if (!anchor) {
      fail(scope, `unknown anchorCardId “${lesson.anchorCardId}”`);
    } else {
      if (anchor.familyId !== lesson.familyId) {
        fail(scope, `anchor card “${anchor.id}” belongs to “${anchor.familyId}”, not “${lesson.familyId}”`);
      }
      if (anchorsSeen.has(anchor.id)) fail(scope, `duplicate anchor card “${anchor.id}”`);
      anchorsSeen.add(anchor.id);
    }
    if (!Number.isInteger(lesson.phase) || lesson.phase < 0 || lesson.phase >= EXPECTED.phases) {
      fail(scope, `invalid phase “${String(lesson.phase)}”`);
    }
    if (!DOMAINS.includes(lesson.domain)) fail(scope, `unknown domain “${String(lesson.domain)}”`);
    if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) {
      fail(scope, 'steps must be a non-empty array');
      continue;
    }
    if (!Array.isArray(lesson.chapters) || lesson.chapters.length === 0) {
      fail(scope, 'chapters must be a non-empty array');
    }
    const chapterIds = new Set<string>();
    const stepIds = new Set<string>();
    for (const step of lesson.steps) {
      const stepScope = `${scope}:step:${step.id || '?'}`;
      if (!isNonEmptyString(step.id)) fail(scope, 'step id must be non-empty');
      if (stepIds.has(step.id)) fail(stepScope, 'duplicate step id within lesson');
      stepIds.add(step.id);
      for (const field of ['kicker', 'title', 'summary', 'concept', 'takeaway'] as const) {
        if (!isNonEmptyString(step[field])) fail(stepScope, `${field} must be non-empty`);
        else checkMathAndFences(stepScope, field, step[field]);
      }
      if (!VISUAL_SCENE_IDS.includes(step.scene)) {
        fail(stepScope, `unknown visual scene “${String(step.scene)}”`);
      }
      checkStringArray(stepScope, 'points', step.points, { min: 2, unique: false });
      if (!Array.isArray(step.models) || step.models.length === 0) {
        fail(stepScope, 'models must be a non-empty array');
      } else {
        step.models.forEach((model, index) => {
          if (!isNonEmptyString(model.label) || !isNonEmptyString(model.value)) {
            fail(stepScope, `models[${index}] needs a label and value`);
          } else {
            checkMathAndFences(stepScope, `models[${index}].value`, model.value);
          }
        });
      }
      const cardIds = checkStringArray(stepScope, 'cardIds', step.cardIds, { min: 1 });
      for (const id of cardIds) {
        if (!cardMap.has(id)) fail(stepScope, `unknown card id “${id}”`);
      }
      if (family && !cardIds.some((id) => cardMap.get(id)?.familyId === lesson.familyId)) {
        fail(stepScope, 'step must link at least one card from its own family');
      }
      for (const id of checkStringArray(stepScope, 'refs', step.refs, { min: 1 })) {
        if (!sourceIds.has(id)) fail(stepScope, `unknown source id “${id}”`);
      }
    }
    if (!Array.isArray(lesson.chapters) || lesson.chapters.length === 0) continue;
    const covered = new Set<number>();
    for (const chapter of lesson.chapters) {
      const chapterScope = `${scope}:chapter:${chapter.id || '?'}`;
      if (!isNonEmptyString(chapter.id)) fail(scope, 'chapter id must be non-empty');
      if (chapterIds.has(chapter.id)) fail(chapterScope, 'duplicate chapter id');
      chapterIds.add(chapter.id);
      if (!isNonEmptyString(chapter.title) || !isNonEmptyString(chapter.tag)) {
        fail(chapterScope, 'title and tag must be non-empty');
      }
      if (!Array.isArray(chapter.steps) || chapter.steps.length === 0) {
        fail(chapterScope, 'steps must be a non-empty array');
        continue;
      }
      for (const index of chapter.steps) {
        if (!Number.isInteger(index) || index < 0 || index >= lesson.steps.length) {
          fail(chapterScope, `step index “${String(index)}” is out of range`);
          continue;
        }
        if (covered.has(index)) fail(chapterScope, `step index ${index} is listed more than once`);
        covered.add(index);
      }
    }
    for (let index = 0; index < lesson.steps.length; index += 1) {
      if (!covered.has(index)) fail(scope, `step index ${index} is not assigned to a chapter`);
    }
  }
}

function validateGlossary(
  cardList: Card[],
  labList: Lab[],
  figureCards: Map<string, string[]>,
): Map<string, Term> {
  if (glossary.length !== EXPECTED.terms) {
    fail('glossary', `expected ${EXPECTED.terms} terms, found ${glossary.length}`);
  }
  const termMap = new Map<string, Term>();
  const termNames = new Map<string, string>();
  for (const term of glossary) {
    const scope = `term:${term.id}`;
    if (!isNonEmptyString(term.id)) fail(scope, 'id must be non-empty');
    if (termMap.has(term.id)) fail(scope, 'duplicate term id');
    termMap.set(term.id, term);
    if (!isNonEmptyString(term.term)) fail(scope, 'term must be non-empty');
    const nameKey = term.term.trim().toLowerCase();
    if (termNames.has(nameKey)) fail(scope, `duplicate term name “${term.term}” (also ${termNames.get(nameKey)})`);
    termNames.set(nameKey, term.id);
    if (!DOMAINS.includes(term.domain)) fail(scope, `unknown domain “${String(term.domain)}”`);
    if (!isNonEmptyString(term.definition)) fail(scope, 'definition must be non-empty');
    checkMathAndFences(scope, 'definition', term.definition);
    if (term.aliases !== undefined) checkStringArray(scope, 'aliases', term.aliases, { min: 1 });
    if (term.formula !== undefined) {
      if (!isNonEmptyString(term.formula)) fail(scope, 'formula must be non-empty when present');
      if (term.formula.includes('$')) fail(scope, 'formula should store raw LaTeX without $ delimiters');
    }
    if (term.unit !== undefined && !isNonEmptyString(term.unit)) fail(scope, 'unit must be non-empty when present');
    for (const relatedId of checkStringArray(scope, 'related', term.related ?? [], { min: 0 })) {
      if (relatedId === term.id) fail(scope, 'term relates to itself');
      else if (!glossary.some((other) => other.id === relatedId)) fail(scope, `unknown related id “${relatedId}”`);
    }
    if (term.refs !== undefined) {
      const refIds = checkStringArray(scope, 'refs', term.refs, { min: 1 });
      for (const id of refIds) if (!sourceIds.has(id)) fail(scope, `unknown source id “${id}”`);
      if (term.references && term.references.length !== refIds.length) {
        fail(scope, 'resolved references do not match refs');
      }
    }
    if (term.references) {
      for (const reference of term.references) {
        if (!isNonEmptyString(reference.label) || !isHttpUrl(reference.url)) {
          fail(scope, 'invalid resolved reference');
        }
      }
    }
    if (term.standard !== undefined && !isNonEmptyString(term.standard)) {
      fail(scope, 'standard must be non-empty when present');
    }
  }

  // Second pass for related links and card back-links.
  for (const term of glossary) {
    for (const relatedId of term.related ?? []) {
      if (!termMap.has(relatedId)) fail(`term:${term.id}`, `unknown related id “${relatedId}”`);
    }
    const expectedCards = cardList
      .filter((card) => card.terms.includes(term.id))
      .map((card) => card.id)
      .sort();
    const actualCards = [...(term.cardIds ?? [])].sort();
    if (expectedCards.join('|') !== actualCards.join('|')) {
      fail(`term:${term.id}`, 'cardIds back-links do not match card.terms');
    }
    if (expectedCards.length === 0) {
      const usedByLab = labList.some((lab) => (lab.terms ?? []).includes(term.id));
      if (!usedByLab) warn(`term:${term.id}`, 'term is not referenced by any card or lab');
    }
  }
  void figureCards;
  return termMap;
}

function main(): void {
  // Overview counts
  const overview: [string, number, number][] = [
    ['phases', phases.length, EXPECTED.phases],
    ['roles', roles.length, EXPECTED.roles],
    ['families', families.length, EXPECTED.families],
    ['cards', cards.length, EXPECTED.cards],
    ['labs', labs.length, EXPECTED.labs],
    ['glossary', glossary.length, EXPECTED.terms],
    ['figures', figures.length, EXPECTED.figures],
    ['atlas', atlas.length, EXPECTED.atlas],
  ];
  for (const [label, actual, expected] of overview) {
    if (actual !== expected) fail(label, `expected ${expected}, found ${actual}`);
  }

  // Curriculum
  const phaseIds = phases.map((phase) => phase.id);
  for (const [index, phase] of phases.entries()) {
    if (phase.id !== index) fail(`phase:${phase.id}`, `phase ids must be contiguous from 0; expected ${index}`);
    if (!isNonEmptyString(phase.name) || !isNonEmptyString(phase.weeks) || !isNonEmptyString(phase.description)) {
      fail(`phase:${phase.id}`, 'name, weeks, and description must be non-empty');
    }
    checkStringArray(`phase:${phase.id}`, 'focus', phase.focus, { min: 1 });
  }
  if (new Set(phaseIds).size !== phaseIds.length) fail('phases', 'duplicate phase ids');

  const roleIds = roles.map((role) => role.id);
  if (new Set(roleIds).size !== roleIds.length) fail('roles', 'duplicate role ids');
  for (const role of roles) {
    if (!ROLE_IDS.includes(role.id)) fail(`role:${role.id}`, 'unknown role id');
    if (!isNonEmptyString(role.name) || !isNonEmptyString(role.description)) {
      fail(`role:${role.id}`, 'name and description must be non-empty');
    }
    checkStringArray(`role:${role.id}`, 'topics', role.topics, { min: 1 });
  }
  for (const required of ROLE_IDS) {
    if (!roleIds.includes(required as (typeof roles)[number]['id'])) fail('roles', `missing role “${required}”`);
  }

  const familyMap = new Map(families.map((family) => [family.id, family]));
  if (familyMap.size !== families.length) fail('families', 'duplicate family ids');
  let expectedTotal = 0;
  for (const family of families) {
    const scope = `family:${family.id}`;
    const expectedCount = FAMILY_COUNTS[family.id];
    if (expectedCount === undefined) fail(scope, 'family is not in the expected 22-family map');
    else expectedTotal += expectedCount;
    if (!isNonEmptyString(family.title) || !isNonEmptyString(family.problem) || !isNonEmptyString(family.summary)) {
      fail(scope, 'title, problem, and summary must be non-empty');
    }
    if (!DOMAINS.includes(family.domain)) fail(scope, `unknown domain “${String(family.domain)}”`);
    if (!COMPETENCIES.includes(family.competency)) {
      fail(scope, `unknown competency “${String(family.competency)}”`);
    }
    if (!Number.isInteger(family.phase) || family.phase < 0 || family.phase >= phases.length) {
      fail(scope, `invalid phase “${String(family.phase)}”`);
    }
  }
  for (const id of Object.keys(FAMILY_COUNTS)) {
    if (!familyMap.has(id)) fail('families', `missing expected family “${id}”`);
  }
  if (expectedTotal !== EXPECTED.cards) {
    fail('families', `family count map sums to ${expectedTotal}, expected ${EXPECTED.cards}`);
  }

  // Sources
  const sourceSeen = new Set<string>();
  for (const source of sources) {
    const scope = `source:${source.id}`;
    if (sourceSeen.has(source.id)) fail(scope, 'duplicate source id');
    sourceSeen.add(source.id);
    if (!isNonEmptyString(source.label)) fail(scope, 'label must be non-empty');
    if (!isHttpUrl(source.url)) fail(scope, `invalid URL “${source.url}”`);
    if (!['paper', 'standard', 'docs', 'book', 'dataset', 'article'].includes(source.kind)) {
      fail(scope, `unknown source kind “${String(source.kind)}”`);
    }
  }

  // Figures and atlas (need card/lab sets, validate after basic ID collection)
  const figureMap = validateFigures();

  const cardIdsSeen = new Set<string>();
  const familyCardArrays = new Map<string, Card[]>();
  for (const card of cards) {
    if (cardIdsSeen.has(card.id)) fail(`card:${card.id}`, 'duplicate card id');
    cardIdsSeen.add(card.id);
    familyCardArrays.set(card.familyId, [...(familyCardArrays.get(card.familyId) ?? []), card]);
  }
  for (const [familyId, familyCards] of familyCardArrays) {
    const expected = FAMILY_COUNTS[familyId];
    if (expected !== undefined && familyCards.length !== expected) {
      fail(`family:${familyId}`, `expected ${expected} cards, found ${familyCards.length}`);
    }
    const steps = familyCards.map((card) => card.step).sort((a, b) => a - b);
    for (let index = 0; index < steps.length; index += 1) {
      if (steps[index] !== index + 1) {
        fail(`family:${familyId}`, `steps must be contiguous 1..${steps.length}; found ${steps.join(', ')}`);
        break;
      }
    }
  }

  const labIdsSeen = new Set<string>();
  const kindCounts: Record<LabKind, number> = { calculation: 0, diagnostic: 0, code: 0, design: 0, incident: 0 };
  for (const lab of labs) {
    if (labIdsSeen.has(lab.id)) fail(`lab:${lab.id}`, 'duplicate lab id');
    labIdsSeen.add(lab.id);
    if (lab.kind in kindCounts) kindCounts[lab.kind] += 1;
  }
  for (const kind of LAB_KINDS) {
    if (kindCounts[kind] !== LAB_KIND_COUNTS[kind]) {
      fail('labs', `expected ${LAB_KIND_COUNTS[kind]} ${kind} labs, found ${kindCounts[kind]}`);
    }
  }

  const termMap = validateGlossary(cards, labs, new Map());
  // Temporary map for term validation in cards/labs is the same Map built above.

  for (const card of cards) validateCard(card, familyMap, termMap, figureMap);
  for (const lab of labs) validateLab(lab, familyMap, termMap, figureMap);

  validateAtlas(figureMap, cardIdsSeen, labIdsSeen, termMap);
  validateVisualLessons(familyMap, new Map(cards.map((card) => [card.id, card])));

  // Atlas figure usage included; every registered figure must be used somewhere.
  const usedFigures = new Set<string>();
  for (const card of cards) {
    card.figures.forEach((id) => usedFigures.add(id));
    if (card.promptFigure) usedFigures.add(card.promptFigure);
  }
  for (const lab of labs) {
    (lab.figures ?? []).forEach((id) => usedFigures.add(id));
    if (lab.promptFigure) usedFigures.add(lab.promptFigure);
  }
  for (const entry of atlas) usedFigures.add(entry.figureId);
  for (const figure of figures) {
    if (!usedFigures.has(figure.id)) fail(`figure:${figure.id}`, 'figure is not referenced by any card, lab, or atlas entry');
    if (!figureMap.has(figure.id)) fail(`figure:${figure.id}`, 'figure missing from registry map');
  }

  // Phase coverage: every phase must have at least one card and one lab.
  for (const phase of phases) {
    const cardCount = cards.filter((card) => card.phase === phase.id).length;
    const labCount = labs.filter((lab) => lab.phase === phase.id).length;
    if (cardCount === 0) fail(`phase:${phase.id}`, 'phase has no cards');
    if (labCount === 0) warn(`phase:${phase.id}`, 'phase has no labs');
  }

  // Domain coverage
  for (const domain of DOMAINS) {
    if (!cards.some((card) => card.domain === domain)) fail('cards', `no cards in domain “${domain}”`);
    if (!glossary.some((term) => term.domain === domain)) fail('glossary', `no terms in domain “${domain}”`);
  }

  // Every competence dimension must be able to reach Level 5.
  for (const dimension of DIMENSIONS) {
    const dimCards = cards.filter(dimension.cardMatch);
    const dimLabs = labs.filter(dimension.labMatch);
    const seniorCards = dimCards.filter((card) => card.level >= 3);
    const appLabs = dimLabs.filter((lab) => ['calculation', 'code', 'diagnostic'].includes(lab.kind));
    const judgmentLabs = dimLabs.filter((lab) => lab.kind === 'design' || lab.kind === 'incident');
    const ownedLabs = judgmentLabs.filter((lab) => lab.level >= 3);
    if (seniorCards.length === 0) fail(`competence:${dimension.id}`, 'no level 3+ card can support judgment');
    if (appLabs.length === 0) fail(`competence:${dimension.id}`, 'no application lab available');
    if (judgmentLabs.length === 0) fail(`competence:${dimension.id}`, 'no design/incident lab can unlock judgment');
    if (ownedLabs.length === 0) fail(`competence:${dimension.id}`, 'no level 3+ design/incident lab can unlock ownership');
  }
  for (const card of cards) {
    if (/[;:…]$/.test(card.answerLayers.thirtySeconds.trim())) {
      warn(`card:${card.id}`, 'answerLayers.thirtySeconds ends abruptly');
    }
  }
  for (const lab of labs) {
    if (/[;:…]$/.test(lab.answerLayers.thirtySeconds.trim())) {
      warn(`lab:${lab.id}`, 'answerLayers.thirtySeconds ends abruptly');
    }
  }

  // Report
  for (const warning of warnings) {
    console.warn(`WARN  ${warning}`);
  }
  if (errors.length > 0) {
    console.error(`\nContent validation failed with ${errors.length} error(s):\n`);
    for (const error of errors) console.error(`  ERROR ${error}`);
    process.exitCode = 1;
    return;
  }

  console.log('LiDARLab content validation passed.');
  console.log(
    `  ${phases.length} phases · ${families.length} families · ${cards.length} cards · ${labs.length} labs · ` +
      `${glossary.length} terms · ${figures.length} figures · ${atlas.length} atlas entries · ${sources.length} sources · ` +
      `${visualLessons.length} visual lessons (${visualLessons.reduce((total, lesson) => total + lesson.steps.length, 0)} steps)`,
  );
  console.log(
    `  Labs by kind: calculation ${kindCounts.calculation}, diagnostic ${kindCounts.diagnostic}, ` +
      `code ${kindCounts.code}, design ${kindCounts.design}, incident ${kindCounts.incident}`,
  );
  if (warnings.length > 0) console.log(`  ${warnings.length} warning(s) above.`);
}

main();
