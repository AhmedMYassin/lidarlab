import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Sparkles,
} from 'lucide-react';
import { cardsById, familiesById, resolveRefs, visualLessonsById } from '../../content';
import { cardVisuals } from '../../content/card-visuals';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import { CardVisual } from '../components/visual/scenes-cards';
import { VisualScene } from '../components/visual/VisualScene';
import { FamilyBuildupProvider } from '../components/visual/scenes-generic';
import { EmptyState } from '../components/ui';
import { DIFFICULTY_LABEL, LEVEL_LABEL, cardLevel } from '../lib/ui';

const VISITED_KEY = 'lidarlab.visual.session.v1';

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

export function VisualLesson() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const [params, setParams] = useSearchParams();
  const [visited, setVisited] = useState<VisitedMap>(() => loadVisited());

  const lesson = lessonId ? visualLessonsById.get(lessonId) : undefined;

  const stepCount = lesson?.steps.length ?? 0;
  const rawStep = Number(params.get('step'));
  const stepIndex =
    lesson && Number.isFinite(rawStep) && rawStep >= 1
      ? Math.min(stepCount, Math.floor(rawStep)) - 1
      : 0;

  const step = lesson?.steps[stepIndex];

  const goTo = useCallback(
    (index: number) => {
      if (!lesson) return;
      const clamped = Math.max(0, Math.min(lesson.steps.length - 1, index));
      setParams({ step: String(clamped + 1) }, { replace: true });
      window.scrollTo(0, 0);
    },
    [lesson, setParams],
  );

  useEffect(() => {
    if (!lesson || stepIndex < 0) return;
    setVisited((previous) => {
      const current = previous[lesson.id] ?? [];
      if (current.includes(stepIndex)) return previous;
      const next = {
        ...previous,
        [lesson.id]: [...current, stepIndex].sort((a, b) => a - b),
      };
      saveVisited(next);
      return next;
    });
  }, [lesson, stepIndex]);

  useEffect(() => {
    if (!lesson) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(stepIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(stepIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lesson, stepIndex, goTo]);

  const references = useMemo(() => resolveRefs(step?.refs), [step]);
  const buildupCard = step ? cardsById.get(step.cardIds[0]) : undefined;
  const buildupData = {
    familyTitle: lesson ? (familiesById.get(lesson.familyId)?.title ?? lesson.title) : '',
    steps: (lesson?.steps ?? []).map((item, index) => ({
      id: item.id,
      title: item.title,
      step: index + 1,
    })),
    currentIndex: stepIndex,
    difficulty: buildupCard?.difficulty ?? buildupCard?.level ?? 1,
    difficultyLabel: DIFFICULTY_LABEL[buildupCard?.difficulty ?? buildupCard?.level ?? 1] ?? 'Foundation',
    levelLabel: LEVEL_LABEL[cardLevel(buildupCard ?? { level: 1 })],
  };
  const cardVisual = step?.cardVisual ? cardVisuals[step.cardIds[0]] : undefined;

  if (!lesson || !step) {
    return (
      <EmptyState
        icon={<Compass size={28} />}
        title="That visual walkthrough does not exist"
        action={
          <Link to="/roadmap" className="btn btn-primary">
            Back to concept bank
          </Link>
        }
      >
        The walkthrough may have moved, or this concept has no visual lesson yet.
      </EmptyState>
    );
  }

  const visitedSteps = new Set(visited[lesson.id] ?? []);
  const visitedCount = visitedSteps.size;
  const chapterContainingStep = lesson.chapters.find((chapter) =>
    chapter.steps.includes(stepIndex),
  );
  const activeStepLabel = String(stepIndex + 1).padStart(2, '0');

  return (
    <div className="vl-page">
      <div className="vl-crumb">
        <Link to="/roadmap" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Roadmap
        </Link>
        <span className="vl-crumb-sep">/</span>
        <Link to={`/roadmap?family=${lesson.familyId}`} className="vl-crumb-family">
          {familiesById.get(lesson.familyId)?.title ?? lesson.title}
        </Link>
      </div>

      <header className="vl-header">
        <p className="eyebrow">{lesson.eyebrow}</p>
        <h1>{lesson.title}</h1>
        <p className="page-description">{lesson.blurb}</p>
        <div className="vl-header-meta">
          <span>
            <BookOpen size={14} aria-hidden="true" /> {lesson.steps.length} steps ·{' '}
            {lesson.chapters.length} chapters
          </span>
          <span>
            <Sparkles size={14} aria-hidden="true" /> {visitedCount}/{lesson.steps.length} visited
            this session
          </span>
          <span className="vl-header-note">Visual progress stays in this session and never grades cards.</span>
        </div>
      </header>

      <div className="vl-layout">
        <aside className="vl-outline" aria-label="Walkthrough chapters">
          <div className="vl-outline-head">
            <span className="section-label">Chapters</span>
            <span className="vl-outline-count">
              {visitedCount}/{lesson.steps.length}
            </span>
          </div>
          <div className="vl-outline-progress" aria-hidden="true">
            <span style={{ width: `${(visitedCount / lesson.steps.length) * 100}%` }} />
          </div>
          <ol className="vl-chapter-list">
            {lesson.chapters.map((chapter, chapterIndex) => (
              <li key={chapter.id} className="vl-chapter">
                <div className="vl-chapter-head">
                  <span className="vl-chapter-number">{String(chapterIndex + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{chapter.title}</strong>
                    <small>{chapter.tag}</small>
                  </div>
                </div>
                <ol className="vl-chapter-steps">
                  {chapter.steps.map((index) => {
                    const item = lesson.steps[index];
                    if (!item) return null;
                    const active = index === stepIndex;
                    const isVisited = visitedSteps.has(index);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`vl-outline-step${active ? ' is-active' : ''}${isVisited ? ' is-visited' : ''}`}
                          onClick={() => goTo(index)}
                          aria-current={active ? 'step' : undefined}
                        >
                          <span className="vl-outline-step-mark" aria-hidden="true">
                            {isVisited && !active ? <Check size={11} /> : String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{item.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ol>
        </aside>

        <div className="vl-main">
          <div className="vl-stepper">
            <div className="vl-stepper-info">
              <span className="vl-stepper-step">
                Step {stepIndex + 1} of {lesson.steps.length}
              </span>
              <span className="vl-stepper-chapter">{chapterContainingStep?.title}</span>
            </div>
            <div className="vl-stepper-dots" aria-hidden="true">
              {lesson.steps.map((item, index) => (
                <span
                  key={item.id}
                  className={`vl-dot${index === stepIndex ? ' is-current' : ''}${visitedSteps.has(index) ? ' is-visited' : ''}`}
                />
              ))}
            </div>
            <div className="vl-stepper-actions">
              <button
                type="button"
                className="icon-btn"
                onClick={() => goTo(stepIndex - 1)}
                disabled={stepIndex === 0}
                aria-label="Previous step"
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => goTo(stepIndex + 1)}
                disabled={stepIndex === stepCount - 1}
                aria-label="Next step"
              >
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <article className="vl-step" aria-labelledby="vl-step-title">
            <header className="vl-step-head">
              <p className="eyebrow">
                {step.kicker} · {activeStepLabel}/{String(lesson.steps.length).padStart(2, '0')}
              </p>
              <h2 id="vl-step-title">
                <InlineMarkdown>{step.title}</InlineMarkdown>
              </h2>
              <p className="vl-summary">
                <InlineMarkdown>{step.summary}</InlineMarkdown>
              </p>
            </header>

            <section className="vl-concept" aria-label="Concept and model">
              <div className="vl-concept-main">
                <span className="vl-panel-label">Concept</span>
                <h3>
                  <InlineMarkdown>{step.concept}</InlineMarkdown>
                </h3>
                <ul className="vl-points">
                  {step.points.map((point, index) => (
                    <li key={index}>
                      <InlineMarkdown>{point}</InlineMarkdown>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="vl-models">
                <span className="vl-panel-label">Model</span>
                {step.models.map((model) => (
                  <div className="vl-model" key={model.label}>
                    <span className="vl-model-label">{model.label}</span>
                    <Markdown>{model.value}</Markdown>
                  </div>
                ))}
              </div>
            </section>

            <section className="vl-board" aria-label="Interactive visual">
              <div className="vl-board-head">
                <span className="vl-panel-label">Interactive board</span>
                <span className="vl-board-hint">Use the controls under the drawing to explore</span>
              </div>
              {cardVisual ? (
                <CardVisual key={step.cardIds[0]} config={cardVisual} />
              ) : (
                <FamilyBuildupProvider data={buildupData}>
                  <VisualScene scene={step.scene} />
                </FamilyBuildupProvider>
              )}
            </section>

            <section className="vl-takeaway" aria-label="Takeaway">
              <span className="vl-panel-label">Takeaway</span>
              <p>
                <InlineMarkdown>{step.takeaway}</InlineMarkdown>
              </p>
            </section>

            <footer className="vl-step-foot">
              <div className="vl-card-links">
                <span className="section-label">Written cards</span>
                <div className="vl-card-link-row">
                  {step.cardIds.map((id) => {
                    const linked = cardsById.get(id);
                    if (!linked) return null;
                    return (
                      <Link key={id} to={`/roadmap/${id}`} className="vl-card-link">
                        <span>
                          <InlineMarkdown>{linked.title}</InlineMarkdown>
                        </span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </div>
              {references.length > 0 && (
                <div className="vl-refs">
                  <span className="section-label">Sources for this step</span>
                  <ul>
                    {references.map((reference) => (
                      <li key={reference.url}>
                        <a href={reference.url} target="_blank" rel="noreferrer noopener">
                          {reference.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </footer>
          </article>

          <nav className="vl-pager" aria-label="Walkthrough step navigation">
            <button
              type="button"
              className="btn btn-secondary vl-pager-btn"
              onClick={() => goTo(stepIndex - 1)}
              disabled={stepIndex === 0}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Previous step
            </button>
            <button
              type="button"
              className="btn btn-primary vl-pager-btn"
              onClick={() => goTo(stepIndex + 1)}
              disabled={stepIndex === stepCount - 1}
            >
              Next step
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </nav>
          <p className="vl-keyboard-hint">
            Tip: use <kbd>←</kbd> and <kbd>→</kbd> to move between steps.
          </p>
        </div>
      </div>
    </div>
  );
}
