import type { Card, Lab, Term } from '../src/types';
import { hardwareCoreCards } from './cards/01-hardware-core';
import { hardwareDeviceCards } from './cards/01-hardware-devices';
import { pointcloudCards } from './cards/02-pointcloud';
import { perceptionCoreCards } from './cards/03-perception-a';
import { perceptionAppliedCards } from './cards/03-perception-b';
import { calibrationHealthCards } from './cards/04-systems-a';
import { systemsInterviewCards } from './cards/04-systems-b';
import { softwareCards } from './cards/05-software';
import { rawLabs } from './labs';
import { glossary as rawGlossary } from './glossary';
import { figures, figuresById } from './figures';
import { atlas, atlasById } from './atlas';
import { phases, roles, tracks, learningProfiles, competenceLevels } from './curriculum';
import { families, familiesById } from './families';
import { sources, resolveRefs } from './sources';
import { visualLessons } from './visual-lessons';
import { buildFamilyWalkthroughs } from './family-walkthroughs';
import { flagshipProjects } from './projects';
import { decisionChallenges } from './decisions';

/** All concept cards, each with its bibliography references resolved. */
export const cards: Card[] = [
  ...hardwareCoreCards,
  ...hardwareDeviceCards,
  ...pointcloudCards,
  ...perceptionCoreCards,
  ...perceptionAppliedCards,
  ...calibrationHealthCards,
  ...systemsInterviewCards,
  ...softwareCards,
].map((card) => ({ ...card, references: resolveRefs(card.refs) }));

/** All labs, each with its bibliography references resolved. */
export const labs: Lab[] = rawLabs.map((lab) => ({ ...lab, references: resolveRefs(lab.refs) }));

/** Glossary terms enriched with back-links to the cards that use them. */
export const glossary: Term[] = rawGlossary.map((term) => ({
  ...term,
  ...(term.refs ? { references: resolveRefs(term.refs) } : {}),
  cardIds: cards.filter((card) => card.terms.includes(term.id)).map((card) => card.id),
}));

export const glossaryById = new Map(glossary.map((term) => [term.id, term]));
export const cardsById = new Map(cards.map((card) => [card.id, card]));
export const labsById = new Map(labs.map((lab) => [lab.id, lab]));

export const familyWalkthroughs = buildFamilyWalkthroughs(cards, families, visualLessons);
export const allVisualLessons = [...visualLessons, ...familyWalkthroughs];
export const visualLessonsById = new Map(allVisualLessons.map((lesson) => [lesson.id, lesson]));
export const visualLessonsByFamily = new Map(allVisualLessons.map((lesson) => [lesson.familyId, lesson]));

export { figures, figuresById, atlas, atlasById, phases, roles, tracks, learningProfiles, competenceLevels, families, familiesById, sources, visualLessons, flagshipProjects, decisionChallenges };
export { resolveRefs };

/** Labs grouped by kind for the Labs page. */
export const labsByKind = {
  calculation: labs.filter((lab) => lab.kind === 'calculation'),
  diagnostic: labs.filter((lab) => lab.kind === 'diagnostic'),
  code: labs.filter((lab) => lab.kind === 'code'),
  design: labs.filter((lab) => lab.kind === 'design'),
  incident: labs.filter((lab) => lab.kind === 'incident'),
} as const;
