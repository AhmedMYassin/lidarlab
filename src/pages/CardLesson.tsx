import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Compass,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  cards,
  cardsById,
  families,
  familiesById,
  phases,
  resolveRefs,
  visualLessonsByFamily,
} from '../../content';
import { cardVisuals } from '../../content/card-visuals';
import { CardVisual } from '../components/visual/scenes-cards';
import { useProgress } from '../context/ProgressContext';
import {
  cardCompetency,
  cardLevel,
} from '../lib/ui';
import { formatRelative } from '../lib/progress';
import { answerParts } from '../lib/answer';
import { CardAnswer, TermChips } from '../components/CardContent';
import { CodeBlock } from '../components/CodeBlock';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import { VisualScene } from '../components/visual/VisualScene';
import {
  CompetencyBadge,
  DifficultyDots,
  DomainBadge,
  EmptyState,
  LevelBadge,
  ScopeBadge,
  TypeBadge,
} from '../components/ui';

const VISITED_KEY = 'lidarlab.cards.session.v1';

type VisitedMap = Record<string, number[]>;

function loadVisited(): VisitedMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(VISITED_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: VisitedMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        result[key] = value.filter((item): item is number => Number.isInteger(item));
      }
    }
    return result;
  } catch {
    return {};
  }
}

function saveVisited(visited: VisitedMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(VISITED_KEY, JSON.stringify(visited));
  } catch {
    // Session storage can be unavailable in private modes; progress is optional.
  }
}

export function CardLesson() {
  const { cardId } = useParams<{ cardId: string }>();
  const { store } = useProgress();
  const [visited, setVisited] = useState<VisitedMap>(() => loadVisited());

  const card = cardId ? cardsById.get(cardId) : undefined;
  const progress = card ? store.cards[card.id] : undefined;
  const phase = card ? phases.find((item) => item.id === card.phase) : undefined;
  const family = card ? familiesById.get(card.familyId) : undefined;
  const visualLesson = family ? visualLessonsByFamily.get(family.id) : undefined;

  const siblings = useMemo(() => {
    if (!card) return [];
    return cards
      .filter((item) => item.familyId === card.familyId)
      .sort((a, b) => a.step - b.step);
  }, [card]);

  const siblingIndex = card ? siblings.findIndex((item) => item.id === card.id) : -1;
  const previousSibling = siblingIndex > 0 ? siblings[siblingIndex - 1] : undefined;
  const nextSibling =
    siblingIndex >= 0 && siblingIndex < siblings.length - 1
      ? siblings[siblingIndex + 1]
      : undefined;

  const nextFamilyInfo = useMemo(() => {
    if (!family) return undefined;
    const ordered = families
      .map((item, index) => ({ item, index }))
      .sort((a, b) => a.item.phase - b.item.phase || a.index - b.index)
      .map((entry) => entry.item);
    const currentIndex = ordered.findIndex((item) => item.id === family.id);
    for (let index = currentIndex + 1; index < ordered.length; index += 1) {
      const candidate = ordered[index];
      const firstCard = [...cards]
        .filter((item) => item.familyId === candidate.id)
        .sort((a, b) => a.step - b.step)[0];
      if (firstCard) return { family: candidate, card: firstCard };
    }
    return undefined;
  }, [family]);

  const references = useMemo(() => (card ? resolveRefs(card.refs) : []), [card]);

  const matchingStep =
    visualLesson && !visualLesson.generated
      ? visualLesson.steps.find((step) => step.cardIds.includes(cardId ?? ''))
      : undefined;
  const cardVisual = card ? cardVisuals[card.id] : undefined;
  const answer = useMemo(() => (card ? answerParts(card.answer) : undefined), [card]);

  useEffect(() => {
    if (!family || siblingIndex < 0) return;
    setVisited((previous) => {
      const current = previous[family.id] ?? [];
      if (current.includes(siblingIndex)) return previous;
      const next = {
        ...previous,
        [family.id]: [...current, siblingIndex].sort((a, b) => a - b),
      };
      saveVisited(next);
      return next;
    });
  }, [family, siblingIndex]);

  if (!card) {
    return (
      <EmptyState
        icon={<Sparkles size={28} />}
        title="That concept does not exist"
        action={
          <Link to="/roadmap" className="btn btn-primary">
            Back to concept bank
          </Link>
        }
      >
        The card may have been removed or the link is mistyped.
      </EmptyState>
    );
  }

  const visitedSteps = family ? new Set(visited[family.id] ?? []) : new Set<number>();
  const visitedCount = visitedSteps.size;
  const familyTitle = family?.title ?? 'Concept family';

  return (
    <div className="vl-page">
      <div className="vl-crumb">
        <Link to="/roadmap" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Roadmap
        </Link>
        <span className="vl-crumb-sep">/</span>
        {family ? (
          <Link to={`/roadmap?family=${family.id}`} className="vl-crumb-family">
            {family.title}
          </Link>
        ) : (
          <span className="vl-crumb-family">{familyTitle}</span>
        )}
      </div>

      <header className="vl-header">
        <p className="eyebrow">
          {phase?.name ?? `Phase ${card.phase}`} · {familyTitle}
        </p>
        <h1>
          <InlineMarkdown>{card.title}</InlineMarkdown>
        </h1>
        <Markdown className="page-description vl-card-summary">{card.problem}</Markdown>
        <div className="card-meta-row vl-card-meta">
          <DomainBadge domain={card.domain} />
          <TypeBadge type={card.type} />
          <LevelBadge level={cardLevel(card)} />
          <DifficultyDots difficulty={card.difficulty} />
          <CompetencyBadge competency={cardCompetency(card)} />
          <ScopeBadge scope={card.scope} />
        </div>
        <div className="vl-header-meta">
          <span>
            <BookOpen size={14} aria-hidden="true" /> Step {card.step} of {siblings.length}
          </span>
          <span>
            <Sparkles size={14} aria-hidden="true" /> {visitedCount}/{siblings.length} visited this
            session
          </span>
          <span>
            <Clock3 size={14} aria-hidden="true" /> {card.minutes} min
          </span>
          {progress && (
            <span>
              Previous: {['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]} ·{' '}
              {progress.history.length} {progress.history.length === 1 ? 'review' : 'reviews'} · last{' '}
              {formatRelative(progress.lastReviewedAt)}
            </span>
          )}
        </div>
        <div className="tag-row">
          {card.tags.map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>
      </header>

      <div className="vl-layout">
        <aside className="vl-outline" aria-label={`${familyTitle} build-up`}>
          <div className="vl-outline-head">
            <span className="section-label">Family build-up</span>
            <span className="vl-outline-count">
              {visitedCount}/{siblings.length}
            </span>
          </div>
          <div className="vl-outline-progress" aria-hidden="true">
            <span
              style={{
                width: `${siblings.length ? (visitedCount / siblings.length) * 100 : 0}%`,
              }}
            />
          </div>
          <ol className="vl-chapter-list">
            <li className="vl-chapter">
              <div className="vl-chapter-head">
                <span className="vl-chapter-number">
                  {String(card.phase).padStart(2, '0')}
                </span>
                <div>
                  <strong>{familyTitle}</strong>
                  <small>
                    {phase?.name ?? `Phase ${card.phase}`} · step {card.step} of{' '}
                    {siblings.length}
                  </small>
                </div>
              </div>
              <ol className="vl-chapter-steps">
                {siblings.map((item, index) => {
                  const active = item.id === card.id;
                  const isVisited = visitedSteps.has(index);
                  return (
                    <li key={item.id}>
                      <Link
                        to={`/roadmap/${item.id}`}
                        className={`vl-outline-step${active ? ' is-active' : ''}${isVisited ? ' is-visited' : ''}`}
                        aria-current={active ? 'step' : undefined}
                      >
                        <span className="vl-outline-step-mark" aria-hidden="true">
                          {isVisited && !active ? (
                            <Check size={11} />
                          ) : (
                            String(item.step).padStart(2, '0')
                          )}
                        </span>
                        <span>
                          <InlineMarkdown>{item.title}</InlineMarkdown>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </li>
          </ol>
        </aside>

        <div className="vl-main">
          <div className="vl-stepper">
            <div className="vl-stepper-info">
              <span className="vl-stepper-step">
                Step {card.step} of {siblings.length}
              </span>
              <span className="vl-stepper-chapter">{familyTitle}</span>
            </div>
            <div className="vl-stepper-dots" aria-hidden="true">
              {siblings.map((item, index) => (
                <span
                  key={item.id}
                  className={`vl-dot${item.id === card.id ? ' is-current' : ''}${visitedSteps.has(index) ? ' is-visited' : ''}`}
                />
              ))}
            </div>
            <div className="vl-stepper-actions">
              {previousSibling ? (
                <Link
                  to={`/roadmap/${previousSibling.id}`}
                  className="icon-btn"
                  aria-label="Previous question"
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                </Link>
              ) : (
                <span className="icon-btn is-disabled" aria-disabled="true">
                  <ArrowLeft size={17} aria-hidden="true" />
                </span>
              )}
              {nextSibling ? (
                <Link
                  to={`/roadmap/${nextSibling.id}`}
                  className="icon-btn"
                  aria-label="Next question"
                >
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : nextFamilyInfo ? (
                <Link
                  to={`/roadmap/${nextFamilyInfo.card.id}`}
                  className="icon-btn"
                  aria-label="Next family"
                >
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : (
                <span className="icon-btn is-disabled" aria-disabled="true">
                  <ArrowRight size={17} aria-hidden="true" />
                </span>
              )}
            </div>
          </div>

          <article className="vl-step cl-card">
            <section className="cl-section" aria-label="Concept">
              <span className="vl-panel-label">Concept</span>
              <div className="cl-concept-body">
                <Markdown className="question-markdown">{card.question}</Markdown>
                {card.datasheet && (
                  <section className="datasheet-block" aria-label="Datasheet context">
                    <div className="section-label">Datasheet context</div>
                    <Markdown className="datasheet-markdown">{card.datasheet}</Markdown>
                  </section>
                )}
                {card.code && <CodeBlock code={card.code} />}
              </div>
            </section>

            <section className="cl-section" aria-label="Answer">
              <div className="vl-board-head">
                <span className="vl-panel-label">Answer</span>
                <span className="vl-board-hint">
                  {matchingStep || cardVisual
                    ? 'Short answer with an interactive visual explanation'
                    : 'Short answer, with full detail available below it'}
                </span>
              </div>
              <div className="cl-answer-body">
                  <CardAnswer
                    card={card}
                    showRubric={false}
                    showTerms={false}
                    showFollowUps={false}
                    showReferences={false}
                    showFigures={false}
                    answerText={answer?.short}
                    fullAnswer={answer?.detail}
                  />
                  {cardVisual ? (
                    <section className="cl-answer-visual" aria-label="Interactive visual explanation">
                      <div className="section-label">Interactive visual</div>
                      <CardVisual key={card.id} config={cardVisual} />
                    </section>
                  ) : (
                    matchingStep && (
                      <section className="cl-answer-visual" aria-label="Interactive visual explanation">
                        <div className="section-label">Interactive visual</div>
                        <VisualScene
                          key={`${card.id}-${matchingStep.id}`}
                          scene={matchingStep.scene}
                        />
                      </section>
                    )
                  )}
              </div>
            </section>

            <section className="cl-section cl-followups" aria-label="Follow-ups and references">
              {card.followUps && card.followUps.length > 0 && (
                <>
                  <span className="vl-panel-label">Follow-ups</span>
                  <ul className="followup-list">
                    {card.followUps.map((item) => (
                      <li key={item}>
                        <InlineMarkdown>{item}</InlineMarkdown>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <TermChips termIds={card.terms} />
              {references.length > 0 && (
                <div className="vl-refs">
                  <span className="section-label">Sources for this card</span>
                  <ul>
                    {references.map((reference) => (
                      <li key={reference.url}>
                        <a
                          href={reference.url}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {reference.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="tag-row">
                {card.tags.map((tag) => (
                  <span key={tag} className="tag">
                    #{tag}
                  </span>
                ))}
              </div>
            </section>
          </article>

          <nav className="vl-pager" aria-label={`${familyTitle} question navigation`}>
            {previousSibling ? (
              <Link
                to={`/roadmap/${previousSibling.id}`}
                className="btn btn-secondary vl-pager-btn"
                rel="prev"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Previous question
              </Link>
            ) : (
              <span className="btn btn-secondary vl-pager-btn cl-disabled" aria-disabled="true">
                <ArrowLeft size={16} aria-hidden="true" />
                Previous question
              </span>
            )}

            {visualLesson && (
              <Link
                to={`/walkthrough/${visualLesson.id}`}
                className="btn btn-ghost"
              >
                <Sparkles size={15} aria-hidden="true" />
                Open family walkthrough
              </Link>
            )}

            {nextSibling ? (
              <Link
                to={`/roadmap/${nextSibling.id}`}
                className="btn btn-primary vl-pager-btn"
                rel="next"
              >
                Next question
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : nextFamilyInfo ? (
              <Link
                to={`/roadmap/${nextFamilyInfo.card.id}`}
                className="btn btn-primary vl-pager-btn"
                rel="next"
                title={nextFamilyInfo.family.title}
              >
                Next family
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <span className="btn btn-primary vl-pager-btn cl-disabled" aria-disabled="true">
                End of question bank
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            )}
          </nav>

          <div className="cl-footer">
            <Link to="/roadmap?view=questions" className="btn btn-ghost">
              <Compass size={15} aria-hidden="true" />
              Back to question bank
            </Link>
            <Link to="/roadmap" className="btn btn-ghost">
              <RotateCcw size={15} aria-hidden="true" />
              Roadmap
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
