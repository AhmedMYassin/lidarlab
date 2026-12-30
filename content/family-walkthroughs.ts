import type { Card, ConceptFamily, VisualLesson, VisualStep } from '../src/types';
import { conciseAnswer } from '../src/lib/answer';
import { cardVisuals } from './card-visuals';

function sentenceCase(value: string): string {
  const trimmed = value.trim();
  return trimmed ? `${trimmed[0].toUpperCase()}${trimmed.slice(1)}` : trimmed;
}

function withPeriod(value: string): string {
  const trimmed = value.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function buildChapters(family: ConceptFamily, stepCount: number) {
  if (stepCount <= 2) {
    return [
      {
        id: `${family.id}-overview`,
        title: 'Core ideas',
        tag: 'overview',
        steps: Array.from({ length: stepCount }, (_, index) => index),
      },
    ];
  }

  const chapterCount = stepCount >= 6 ? 3 : 2;
  const labels =
    chapterCount === 3
      ? [
          { suffix: 'foundations', title: 'Core mechanism', tag: 'first principles' },
          { suffix: 'variations', title: 'Variations and trade-offs', tag: 'how it behaves' },
          { suffix: 'application', title: 'Diagnose and apply', tag: 'decisions · checks' },
        ]
      : [
          { suffix: 'foundations', title: 'Core mechanism', tag: 'first principles' },
          { suffix: 'application', title: 'Diagnose and apply', tag: 'decisions · checks' },
        ];

  const base = Math.floor(stepCount / chapterCount);
  const remainder = stepCount % chapterCount;
  let cursor = 0;
  return labels.map((label, index) => {
    const size = base + (index < remainder ? 1 : 0);
    const steps = Array.from({ length: size }, (_, offset) => cursor + offset);
    cursor += size;
    return {
      id: `${family.id}-${label.suffix}`,
      title: label.title,
      tag: label.tag,
      steps,
    };
  });
}

/**
 * Build a walkthrough for every family that does not have a hand-authored
 * visual lesson yet. The generated steps reuse the card bank and its
 * interactive card visuals, so every roadmap family has an entry point.
 */
export function buildFamilyWalkthroughs(
  cards: Card[],
  families: ConceptFamily[],
  existingLessons: VisualLesson[],
): VisualLesson[] {
  const covered = new Set(existingLessons.map((lesson) => lesson.familyId));
  return families
    .filter((family) => !covered.has(family.id))
    .map((family) => {
      const familyCards = cards
        .filter((card) => card.familyId === family.id)
        .sort((a, b) => a.step - b.step);

      const steps: VisualStep[] = familyCards.map((card, index) => {
        const models: VisualStep['models'] = [];
        if (card.formula) {
          models.push({ label: 'Key relation', value: `$${card.formula}$` });
        }
        if (card.rubric.redFlags[0]) {
          models.push({
            label: 'Watch out',
            value: `**Avoid:** ${withPeriod(sentenceCase(card.rubric.redFlags[0]))}`,
          });
        }
        if (models.length === 0) {
          models.push({
            label: 'Key idea',
            value: withPeriod(sentenceCase(card.rubric.mustHit[0] ?? card.title)),
          });
        }

        const rawPoints =
          card.rubric.mustHit.length >= 2
            ? card.rubric.mustHit.slice(0, 3)
            : [
                card.rubric.mustHit[0] ?? card.title,
                card.rubric.redFlags[0] ?? 'State assumptions, failure modes, and how you would verify the answer.',
              ];
        const points = rawPoints.map((point) => withPeriod(sentenceCase(point)));

        return {
          id: card.id,
          kicker: `${family.title} · ${String(index + 1).padStart(2, '0')}`,
          title: card.title,
          summary: conciseAnswer(card.answer),
          concept: card.question,
          points,
          models,
          takeaway: withPeriod(sentenceCase(card.rubric.mustHit[0] ?? card.title)),
          scene: 'family-buildup',
          cardIds: [card.id],
          refs: card.refs.length > 0 ? card.refs : ['lidar-review'],
          ...(cardVisuals[card.id] ? { cardVisual: true } : {}),
        };
      });

      return {
        id: family.id,
        anchorCardId: familyCards[0]?.id ?? '',
        familyId: family.id,
        phase: family.phase,
        domain: family.domain,
        title: family.title,
        eyebrow: `${family.title} · Family walkthrough`,
        blurb: family.problem,
        chapters: buildChapters(family, steps.length),
        steps,
        generated: true,
      };
    });
}
