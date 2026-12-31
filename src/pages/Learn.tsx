import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { cards, families, familiesById, phases, visualLessonsByFamily } from '../../content';
import { useProgress } from '../context/ProgressContext';
import {
  CARD_TYPE_LABEL,
  DOMAINS,
  DOMAIN_META,
  LEVEL_LABEL,
  cardCompetency,
  cardLevel,
  pluralize,
} from '../lib/ui';
import { InlineMarkdown } from '../components/Markdown';
import {
  LevelBadge,
  MasteryMark,
  PageHeader,
} from '../components/ui';
import type { CardType, Domain, Level } from '../types';

type StatusFilter = 'all' | 'new' | 'learning' | 'confident' | 'due';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'new', label: 'New' },
  { value: 'learning', label: 'Learning' },
  { value: 'confident', label: 'Confident' },
  { value: 'due', label: 'Due now' },
];

const TYPE_OPTIONS = Object.entries(CARD_TYPE_LABEL) as [CardType, string][];
const LEVEL_OPTIONS: Level[] = [1, 2, 3, 4];

function statusOf(
  cardId: string,
  store: ReturnType<typeof useProgress>['store'],
  now: Date,
): Exclude<StatusFilter, 'all'> {
  const progress = store.cards[cardId];
  if (!progress) return 'new';
  if (new Date(progress.due).getTime() <= now.getTime()) return 'due';
  return progress.lastGrade >= 2 ? 'confident' : 'learning';
}

export function Learn() {
  const { store } = useProgress();
  const [params, setParams] = useSearchParams();
  const [expandedPhases, setExpandedPhases] = useState<Set<number>>(() => new Set([0]));
  const now = useMemo(() => new Date(), []);

  const togglePhase = (phaseId: number) => {
    setExpandedPhases((previous) => {
      const next = new Set(previous);
      if (next.has(phaseId)) next.delete(phaseId);
      else next.add(phaseId);
      return next;
    });
  };

  const domain = (params.get('domain') as Domain | null) ?? 'all';
  const phaseParam = params.get('phase');
  const phase = phaseParam === null || phaseParam === 'all' ? 'all' : Number(phaseParam);
  const type = (params.get('type') as CardType | 'all' | null) ?? 'all';
  const levelParam = params.get('level');
  const level: Level | 'all' =
    levelParam && ['1', '2', '3', '4'].includes(levelParam) ? (Number(levelParam) as Level) : 'all';
  const status = (params.get('status') as StatusFilter | null) ?? 'all';
  const familyId = params.get('family') ?? 'all';
  const query = params.get('q') ?? '';
  const showQuestions = params.get('view') === 'questions';
  const modeParam = params.get('mode');
  const questionMode = modeParam === 'practice' || modeParam === 'interview' ? modeParam : '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const reset = () => {
    const next = new URLSearchParams();
    if (showQuestions) next.set('view', 'questions');
    if (questionMode) next.set('mode', questionMode);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return cards.filter((card) => {
      if (domain !== 'all' && card.domain !== domain) return false;
      if (phase !== 'all' && card.phase !== phase) return false;
      if (familyId !== 'all' && card.familyId !== familyId) return false;
      if (type !== 'all' && card.type !== type) return false;
      if (level !== 'all' && cardLevel(card) !== level) return false;
      if (status !== 'all' && statusOf(card.id, store, now) !== status) return false;
      if (needle) {
        const phaseName = phases.find((item) => item.id === card.phase)?.name ?? '';
        const family = familiesById.get(card.familyId);
        const haystack = [
          card.title,
          card.problem,
          card.question,
          card.answer,
          card.tags.join(' '),
          card.terms.join(' '),
          phaseName,
          family?.title ?? '',
          family?.problem ?? '',
          LEVEL_LABEL[cardLevel(card)],
          cardCompetency(card),
          CARD_TYPE_LABEL[card.type],
          card.code?.content ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [domain, phase, familyId, type, level, status, query, store, now]);

  const activeFilters =
    (domain !== 'all' ? 1 : 0) +
    (phase !== 'all' ? 1 : 0) +
    (familyId !== 'all' ? 1 : 0) +
    (type !== 'all' ? 1 : 0) +
    (level !== 'all' ? 1 : 0) +
    (status !== 'all' ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const familyOrder = useMemo(() => {
    const order = new Map<string, number>();
    cards.forEach((card, index) => order.set(card.id, index));
    return order;
  }, []);

  const groups = phases
    .map((item) => {
      const items = filtered.filter((card) => card.phase === item.id);
      const byFamily = new Map<string, typeof items>();
      for (const card of items) {
        byFamily.set(card.familyId, [...(byFamily.get(card.familyId) ?? []), card]);
      }
      const familyGroups = [...byFamily.entries()]
        .map(([id, members]) => ({
          id,
          family: familiesById.get(id),
          items: [...members].sort((a, b) => a.step - b.step),
        }))
        .sort((a, b) => {
          const aFirst = Math.min(...a.items.map((card) => familyOrder.get(card.id) ?? 0));
          const bFirst = Math.min(...b.items.map((card) => familyOrder.get(card.id) ?? 0));
          return aFirst - bFirst;
        });
      return { phase: item, items, familyGroups };
    })
    .filter((group) => group.items.length > 0);

  const activeFamily = familyId !== 'all' ? familiesById.get(familyId) : undefined;
  const sortedFamilies = useMemo(
    () => [...families].sort((a, b) => a.phase - b.phase || a.title.localeCompare(b.title)),
    [],
  );

  return (
    <div className="learn-page">
      <PageHeader
        eyebrow={showQuestions ? 'Question bank' : 'Roadmap'}
        title={
          showQuestions
            ? 'Questions and answers'
            : 'Every interview question, one visual walkthrough away'
        }
        description={
          showQuestions
            ? 'Open the written question-and-answer view for review and interview preparation.'
            : 'Filter by phase, family, type, level, or study status. Every question opens in its family walkthrough by default.'
        }
        actions={
          showQuestions ? (
            <Link to="/roadmap" className="btn btn-secondary">
              Walkthrough view
            </Link>
          ) : undefined
        }
      />

      <section className="filter-panel" aria-label="Filter concepts">
        <div className="search-field">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => updateParam('q', event.target.value)}
            placeholder="Search concepts, terms, artifacts, or tags…"
            aria-label="Search concepts"
          />
          {query && (
            <button
              type="button"
              className="clear-input"
              onClick={() => updateParam('q', '')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-row">
          <div className="domain-filter" role="group" aria-label="Filter by domain">
            <button
              type="button"
              className={`chip${domain === 'all' ? ' active' : ''}`}
              onClick={() => updateParam('domain', 'all')}
            >
              All domains
            </button>
            {DOMAINS.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip chip-domain-${item}${domain === item ? ' active' : ''}`}
                onClick={() => updateParam('domain', item)}
                title={DOMAIN_META[item].description}
              >
                {DOMAIN_META[item].short}
              </button>
            ))}
          </div>
          <div className="filter-selects">
            <label className="select-wrap">
              <span className="sr-only">Phase</span>
              <select
                value={phase === 'all' ? 'all' : String(phase)}
                onChange={(event) => updateParam('phase', event.target.value)}
                aria-label="Filter by phase"
              >
                <option value="all">All phases</option>
                {phases.map((item) => (
                  <option key={item.id} value={item.id}>
                    Phase {item.id} · {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Question type</span>
              <select
                value={type}
                onChange={(event) => updateParam('type', event.target.value)}
                aria-label="Filter by question type"
              >
                <option value="all">All question types</option>
                {TYPE_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Concept family</span>
              <select
                value={familyId}
                onChange={(event) => updateParam('family', event.target.value)}
                aria-label="Filter by concept family"
              >
                <option value="all">All concept families</option>
                {sortedFamilies.map((family) => (
                  <option key={family.id} value={family.id}>
                    P{family.phase} · {family.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Question level</span>
              <select
                value={level === 'all' ? 'all' : String(level)}
                onChange={(event) => updateParam('level', event.target.value)}
                aria-label="Filter by question level"
              >
                <option value="all">All levels</option>
                {LEVEL_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    L{option} · {LEVEL_LABEL[option]}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Study status</span>
              <select
                value={status}
                onChange={(event) => updateParam('status', event.target.value)}
                aria-label="Filter by status"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            {activeFilters > 0 && (
              <button type="button" className="btn btn-ghost btn-small" onClick={reset}>
                <X size={14} aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="result-line">
        <span>
          <SlidersHorizontal size={14} aria-hidden="true" />
          {pluralize(filtered.length, 'concept')} across {pluralize(groups.length, 'phase')} and{' '}
          {pluralize(new Set(filtered.map((card) => card.familyId)).size, 'family', 'families')}
        </span>
        <span className="muted small">Questions build up in order within each family</span>
      </div>

      {activeFamily && (
        <section className="family-overview" aria-label="Selected concept family">
          <div>
            <div className="section-label">
              Concept family · {DOMAIN_META[activeFamily.domain].label} · Phase {activeFamily.phase}
            </div>
            <h2>{activeFamily.title}</h2>
            <p>{activeFamily.problem}</p>
          </div>
          <p className="family-overview-summary">{activeFamily.summary}</p>
        </section>
      )}

      {groups.length === 0 ? (
        <div className="empty-state panel">
          <div className="empty-icon">
            <Search size={26} aria-hidden="true" />
          </div>
          <h2>No questions match those filters</h2>
          <p>Try a broader search or clear one of the filters.</p>
          <div className="empty-action">
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Clear all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="phase-groups">
          {groups.map(({ phase: item, items, familyGroups }) => {
            const isOpen = activeFilters > 0 || expandedPhases.has(item.id);
            return (
            <section
              className={`phase-group${isOpen ? ' is-open' : ''}`}
              key={item.id}
              aria-labelledby={`phase-heading-${item.id}`}
            >
              <button
                type="button"
                className="phase-group-head"
                onClick={() => togglePhase(item.id)}
                aria-expanded={isOpen}
                aria-controls={`phase-body-${item.id}`}
              >
                <span className={`phase-number phase-${item.id}`}>{item.id}</span>
                <span className="phase-group-head-text">
                  <h2 id={`phase-heading-${item.id}`}>{item.name}</h2>
                  <p>{item.description}</p>
                </span>
                <span className="phase-group-count">
                  {items.length} {items.length === 1 ? 'question' : 'questions'}
                </span>
                <ChevronDown size={18} className="phase-group-chevron" aria-hidden="true" />
              </button>
              {isOpen && (
              <div className="family-groups" id={`phase-body-${item.id}`}>
                {familyGroups.map(({ id, items: familyItems }) => {
                  const family = familiesById.get(id);
                  const walkthrough = visualLessonsByFamily.get(id);
                  return (
                    <section className="family-group" key={id}>
                      <header className="family-group-head">
                        <div>
                          <h3>{family?.title ?? id}</h3>
                          {family?.summary && <p>{family.summary}</p>}
                        </div>
                        {walkthrough && (
                          <Link to={`/walkthrough/${walkthrough.id}`} className="text-link">
                            Family walkthrough <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        )}
                        <span className="family-group-count">
                          {familyItems.length} {familyItems.length === 1 ? 'question' : 'questions'}
                        </span>
                      </header>

                      <ul className="learn-question-list">
                        {familyItems.map((card) => {
                          const progress = store.cards[card.id];
                          const reviewed = (progress?.reps ?? 0) >= 2;
                          const due =
                            !!progress && new Date(progress.due).getTime() <= now.getTime();
                          const lesson = visualLessonsByFamily.get(card.familyId);
                          const stepIndex = lesson
                            ? lesson.steps.findIndex((step) => step.cardIds.includes(card.id))
                            : -1;
                          const target =
                            showQuestions || !lesson
                              ? `/roadmap/${card.id}${questionMode ? `?mode=${questionMode}` : ''}`
                              : stepIndex >= 0
                                ? `/walkthrough/${lesson.id}?step=${stepIndex + 1}`
                                : `/walkthrough/${lesson.id}`;
                          return (
                            <li key={card.id}>
                              <Link to={target} className="learn-question-row">
                                <span className="learn-question-title">
                                  <InlineMarkdown>{card.title}</InlineMarkdown>
                                </span>
                                {reviewed && (
                                  <MasteryMark grade={progress?.lastGrade} reviewed />
                                )}
                                {due && (
                                  <span
                                    className="learn-question-due"
                                    title="Due for review"
                                    aria-label="Due for review"
                                  />
                                )}
                                <LevelBadge level={cardLevel(card)} />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
              </div>
              )}
            </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
