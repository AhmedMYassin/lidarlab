import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock3,
  Code2,
  Eye,
  Lightbulb,
  ListChecks,
  PenTool,
  RotateCcw,
  ScanSearch,
  Siren,
} from 'lucide-react';
import { labs, labsByKind, labsById, familiesById, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { formatRelative } from '../lib/progress';
import { cardCompetency, labLevel, pluralize, qualityScore } from '../lib/ui';
import type { Lab, LabKind } from '../types';
import { CodeBlock } from '../components/CodeBlock';
import { RubricChecklist } from '../components/AnswerCapture';
import { ReferenceLinks, TermChips } from '../components/CardContent';
import { FigureGallery, FigureView } from '../components/Figure';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import {
  CompetencyBadge,
  DomainBadge,
  EmptyState,
  LabKindBadge,
  LevelBadge,
  PageHeader,
  PhasePill,
  ProgressBar,
  ScopeBadge,
  SelfGrade,
} from '../components/ui';

const KIND_ORDER: LabKind[] = ['calculation', 'diagnostic', 'code', 'design', 'incident'];

const KIND_META: Record<
  LabKind,
  { icon: typeof Calculator; title: string; description: string; tone: 'accent' | 'teal' | 'amber' | 'violet' }
> = {
  calculation: {
    icon: Calculator,
    title: 'Calculation labs',
    description:
      'Link budgets, SNR, point rate, data rate, precision, and latency with explicit assumptions and units.',
    tone: 'teal',
  },
  diagnostic: {
    icon: ScanSearch,
    title: 'Diagnostic labs',
    description:
      'Triage point clouds, logs, and failure reports: symptom → mechanism → detection → mitigation.',
    tone: 'amber',
  },
  code: {
    icon: Code2,
    title: 'Code labs',
    description:
      'Read short Python/NumPy and C++ preprocessing, geometry, or tracking snippets and find the bug.',
    tone: 'accent',
  },
  design: {
    icon: PenTool,
    title: 'Design labs',
    description:
      'Make and defend sensor, module, and vehicle architecture trade-offs under stated constraints.',
    tone: 'violet',
  },
  incident: {
    icon: Siren,
    title: 'Incident labs',
    description:
      'Postmortem a field failure or regression under incomplete evidence and decide what to do next.',
    tone: 'amber',
  },
};

function parseKind(value: string | undefined): LabKind | 'all' {
  return value && (KIND_ORDER as string[]).includes(value) ? (value as LabKind) : 'all';
}

function statusLabel(lab: Lab, store: ReturnType<typeof useProgress>['store']): { text: string; tone: string } {
  const progress = store.labs[lab.id];
  if (!progress || progress.attempts === 0) return { text: 'Not attempted', tone: 'muted' };
  if (progress.due && new Date(progress.due).getTime() <= Date.now()) {
    return { text: 'Review due', tone: 'warn' };
  }
  if (progress.lastGrade >= 2) {
    return { text: `Solved · ${['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]}`, tone: 'good' };
  }
  return { text: `Needs another pass · ${['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]}`, tone: 'warn' };
}

export function LabListPage() {
  const { kind: kindParam } = useParams<{ kind?: string }>();
  const kind = parseKind(kindParam);
  const { store } = useProgress();
  const [levelFilter, setLevelFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');

  const items = kind === 'all' ? labs : labsByKind[kind];
  const filtered = items.filter((lab) => levelFilter === 'all' || lab.level === levelFilter);
  const attempted = items.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length;
  const solid = items.filter((lab) => {
    const progress = store.labs[lab.id];
    return progress && progress.attempts > 0 && progress.lastGrade >= 2;
  }).length;
  const score = qualityScore(
    items
      .map((lab) => store.labs[lab.id])
      .filter((progress) => progress && progress.attempts > 0)
      .map((progress) => progress!.lastGrade),
  );

  const grouped = useMemo(
    () =>
      phases
        .map((phase) => ({ phase, labs: filtered.filter((lab) => lab.phase === phase.id) }))
        .filter((group) => group.labs.length > 0),
    [filtered],
  );

  const kindCounts = KIND_ORDER.map((entry) => ({
    kind: entry,
    total: labsByKind[entry].length,
    attempted: labsByKind[entry].filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length,
  }));

  const meta = kind === 'all' ? null : KIND_META[kind];

  return (
    <div className="labs-page">
      <PageHeader
        eyebrow={kind === 'all' ? 'Practice labs' : meta?.title ?? 'Practice labs'}
        title={
          kind === 'all'
            ? 'Work the calculations, diagnostics, code, design, and incidents'
            : meta?.title ?? 'Practice labs'
        }
        description={
          kind === 'all'
            ? '29 labs across five kinds. Every lab is a realistic LiDAR scenario with a committed answer, a model analysis, a rubric, glossary terms, and figures.'
            : meta?.description
        }
        actions={
          <Link to="/field-guide" className="btn btn-secondary">
            <Lightbulb size={16} aria-hidden="true" />
            Field Guide
          </Link>
        }
      />

      <section className="panel lab-summary">
        <div className="lab-summary-main">
          <span className={`stat-icon tone-${kind === 'all' ? 'accent' : meta?.tone ?? 'accent'}`}>
            {kind === 'all' ? <ListChecks size={22} aria-hidden="true" /> : (() => {
              const Icon = meta!.icon;
              return <Icon size={22} aria-hidden="true" />;
            })()}
          </span>
          <div>
            <strong>
              {attempted} of {items.length} {kind === 'all' ? 'labs' : `${KIND_META[kind].title.toLowerCase()}`} attempted
            </strong>
            <p className="muted small">
              {solid} solved at Good or above{attempted > 0 ? ` · ${score}% quality across attempts` : ''}. Re-attempting a lab is encouraged.
            </p>
          </div>
        </div>
        <div className="lab-summary-progress">
          <ProgressBar
            value={(solid / Math.max(1, items.length)) * 100}
            tone={kind === 'all' ? 'teal' : meta?.tone ?? 'accent'}
            height={7}
          />
        </div>
        <div className="kind-filter" role="group" aria-label="Filter labs by kind">
          <Link to="/labs" className={`chip${kind === 'all' ? ' active' : ''}`}>
            All · {labs.length}
          </Link>
          {kindCounts.map((entry) => (
            <Link
              key={entry.kind}
              to={`/labs/${entry.kind}`}
              className={`chip chip-kind chip-kind-${entry.kind}${kind === entry.kind ? ' active' : ''}`}
            >
              {KIND_META[entry.kind].title.replace(' labs', '')} · {entry.total}
            </Link>
          ))}
        </div>
        <div className="track-filter" role="group" aria-label="Filter labs by level">
          {(['all', 1, 2, 3, 4] as const).map((level) => (
            <button
              key={level}
              type="button"
              className={`chip${levelFilter === level ? ' active' : ''}`}
              onClick={() => setLevelFilter(level)}
            >
              {level === 'all' ? 'All levels' : `L${level}`}
            </button>
          ))}
        </div>
      </section>

      {kind === 'all' && (
        <section className="lab-kind-grid" aria-label="Lab kinds">
          {kindCounts.map(({ kind: entryKind, total, attempted: attemptedCount }) => {
            const entryMeta = KIND_META[entryKind];
            const Icon = entryMeta.icon;
            return (
              <Link to={`/labs/${entryKind}`} key={entryKind} className="panel lab-kind-card">
                <span className={`stat-icon tone-${entryMeta.tone}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>{entryMeta.title}</strong>
                  <p>{entryMeta.description}</p>
                  <span className="muted small">
                    {attemptedCount} of {total} attempted
                  </span>
                </div>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            );
          })}
        </section>
      )}

      {grouped.length === 0 ? (
        <EmptyState
          icon={<ScanSearch size={28} />}
          title="No labs match this filter"
          action={
            <button type="button" className="btn btn-primary" onClick={() => setLevelFilter('all')}>
              Show all levels
            </button>
          }
        >
          Try another level or browse all lab kinds.
        </EmptyState>
      ) : (
        <div className="lab-groups">
          {grouped.map(({ phase, labs: phaseLabs }) => (
            <section key={phase.id} className="lab-group">
              <div className="lab-group-head">
                <span className={`phase-number phase-${phase.id}`}>{phase.id}</span>
                <div>
                  <h2>{phase.name}</h2>
                  <p>{phase.weeks}</p>
                </div>
                <span className="phase-group-count">{pluralize(phaseLabs.length, 'lab')}</span>
              </div>
              <div className="lab-grid">
                {phaseLabs.map((lab) => {
                  const status = statusLabel(lab, store);
                  return (
                    <Link key={lab.id} to={`/labs/${lab.kind}/${lab.id}`} className="lab-card">
                      <div className="lab-card-top">
                        <DomainBadge domain={lab.domain} />
                        <LabKindBadge kind={lab.kind} />
                        <PhasePill phase={lab.phase} />
                        <LevelBadge level={labLevel(lab)} />
                        <span className={`lab-status tone-${status.tone}`}>{status.text}</span>
                      </div>
                      <h3>
                        <InlineMarkdown>{lab.title}</InlineMarkdown>
                      </h3>
                      <p className="lab-scenario">
                        <InlineMarkdown>{lab.scenario}</InlineMarkdown>
                      </p>
                      <div className="concept-card-tags">
                        {lab.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="tag">#{tag}</span>
                        ))}
                      </div>
                      <div className="concept-card-foot">
                        <span className="meta-time">
                          <Clock3 size={13} aria-hidden="true" /> {lab.minutes} min
                        </span>
                        <span className="muted small">Commit → reveal → self-grade</span>
                        <ArrowRight size={16} className="concept-card-arrow" aria-hidden="true" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export function LabDetailPage() {
  const { labId } = useParams<{ labId: string; kind?: string }>();
  const { store, gradeLabAttempt, setLabNotes } = useProgress();
  const lab = labId ? labsById.get(labId) : undefined;
  const progress = lab ? store.labs[lab.id] : undefined;

  const [notes, setNotes] = useState(progress?.notes ?? '');
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    setNotes(store.labs[labId ?? '']?.notes ?? '');
    setRevealed(false);
    setResult(null);
    // Reset only when navigating to another lab; notes save on blur/grade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labId]);

  const kindLabs = useMemo(() => (lab ? labsByKind[lab.kind] : []), [lab]);
  const nextLab = useMemo(() => {
    if (!lab || kindLabs.length === 0) return undefined;
    const index = kindLabs.findIndex((item) => item.id === lab.id);
    return kindLabs[(index + 1) % kindLabs.length];
  }, [kindLabs, lab]);

  if (!lab) {
    return (
      <EmptyState
        icon={<ScanSearch size={28} />}
        title="That lab does not exist"
        action={
          <Link to="/labs" className="btn btn-primary">
            Back to all labs
          </Link>
        }
      >
        The lab link may be outdated. Browse the five lab kinds from the labs page.
      </EmptyState>
    );
  }

  const phase = phases.find((item) => item.id === lab.phase);
  const family = familiesById.get(lab.familyId);
  const meta = KIND_META[lab.kind];
  const Icon = meta.icon;
  const listPath = `/labs/${lab.kind}`;
  const previousNoteSaved = progress?.notes === notes;

  const handleReveal = () => {
    if (notes.trim()) setLabNotes(lab.id, notes);
    setRevealed(true);
  };

  const handleGrade = (value: 0 | 1 | 2 | 3) => {
    gradeLabAttempt(lab.id, value, notes);
    setResult(value);
  };

  return (
    <div className="study-page">
      <div className="study-nav">
        <Link to={listPath} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          {meta.title}
        </Link>
        {progress && progress.attempts > 0 && (
          <span className="study-nav-progress">
            {progress.attempts} {progress.attempts === 1 ? 'attempt' : 'attempts'} · last{' '}
            {formatRelative(progress.lastAttemptAt)}
          </span>
        )}
      </div>

      <article className="study-card lab-detail-card">
        <header className="study-head">
          <div className="card-meta-row">
            <DomainBadge domain={lab.domain} />
            <LabKindBadge kind={lab.kind} />
            <PhasePill phase={lab.phase} name={phase?.name} />
            <LevelBadge level={labLevel(lab)} />
            <CompetencyBadge competency={cardCompetency(lab)} />
            <ScopeBadge scope={lab.scope} />
            <span className="meta-time">
              <Clock3 size={13} aria-hidden="true" /> {lab.minutes} min
            </span>
          </div>
          <h1>
            <InlineMarkdown>{lab.title}</InlineMarkdown>
          </h1>
          <p className="lab-detail-scenario">
            <InlineMarkdown>{lab.scenario}</InlineMarkdown>
          </p>
          {family && (
            <div className="family-context">
              <span className="family-eyebrow">Concept family</span>
              <Link to={`/learn?family=${family.id}`} className="family-name">
                {family.title}
              </Link>
            </div>
          )}
          <div className="tag-row">
            {lab.tags.map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        </header>

        <div className="study-body">
          {lab.promptFigure && (
            <div className="prompt-figure">
              <FigureView figureId={lab.promptFigure} />
            </div>
          )}

          {lab.code && <CodeBlock code={lab.code} />}

          <section className="lab-prompt">
            <div className="section-label">
              <PenTool size={15} aria-hidden="true" />
              Your task
            </div>
            <Markdown>{lab.prompt}</Markdown>
          </section>

          {lab.hints && lab.hints.length > 0 && !revealed && (
            <details className="hints">
              <summary>
                <Lightbulb size={15} aria-hidden="true" />
                Stuck? Open a hint
              </summary>
              <ul>
                {lab.hints.map((hint) => (
                  <li key={hint}>
                    <InlineMarkdown>{hint}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <section className="notes-section">
            <label htmlFor="lab-notes">
              <span className="section-label">
                <PenTool size={15} aria-hidden="true" />
                Your analysis
              </span>
              <span className="muted small">
                {notes.length > 0 && !previousNoteSaved
                  ? 'Saving on blur…'
                  : 'Saved locally when you click away or reveal'}
              </span>
            </label>
            <textarea
              id="lab-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              onBlur={() => setLabNotes(lab.id, notes)}
              placeholder="Name the mechanism or broken assumption, show the calculation or diagnosis, propose a fix, and note what you would check in review…"
              rows={5}
            />
          </section>

          {!revealed ? (
            <div className="reveal-panel">
              <p>
                Commit to an analysis first. Write your assumptions, units, and decision; your notes are kept for
                comparison.
              </p>
              <button type="button" className="btn btn-primary btn-large" onClick={handleReveal}>
                <Eye size={17} aria-hidden="true" />
                Reveal model analysis
                <kbd>Space</kbd>
              </button>
            </div>
          ) : (
            <>
              <section className="answer-section lab-answer">
                <div className="section-label">
                  <Icon size={15} aria-hidden="true" />
                  Model analysis
                </div>
                <Markdown>{lab.modelAnswer}</Markdown>
              </section>

              <RubricChecklist
                rubric={lab.rubric}
                staffSignal={lab.staffSignal}
                standard={lab.standard}
              />

              {lab.checklist && lab.checklist.length > 0 && (
                <section className="answer-card">
                  <div className="section-label">
                    <ListChecks size={15} aria-hidden="true" />
                    Review checklist
                  </div>
                  <ul className="check-list">
                    {lab.checklist.map((item) => (
                      <li key={item}>
                        <InlineMarkdown>{item}</InlineMarkdown>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {lab.terms && lab.terms.length > 0 && <TermChips termIds={lab.terms} />}

              {lab.figures && lab.figures.length > 0 && (
                <section className="answer-figures" aria-label="Figures for this lab">
                  <div className="section-label">Figures</div>
                  <FigureGallery figureIds={lab.figures} />
                </section>
              )}

              <ReferenceLinks references={lab.references} />

              <SelfGrade
                onGrade={handleGrade}
                selected={result as 0 | 1 | 2 | 3 | undefined}
                label="How did your analysis compare?"
              />

              {result !== null && (
                <div className="result-banner" role="status">
                  <span className="result-icon">
                    <CheckCircle2 size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>
                      Attempt {Math.max(1, progress?.attempts ?? 1)} saved as{' '}
                      {['Again', 'Hard', 'Good', 'Easy'][result]}.
                    </strong>
                    <p>
                      {result >= 2
                        ? 'Nice analysis. Revisit this lab in a few days and try to explain the fix from memory.'
                        : 'Re-read the model analysis, then use “Try again” after a short break.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="study-footer">
                <Link to={listPath} className="btn btn-ghost">
                  <ArrowLeft size={16} aria-hidden="true" />
                  All {meta.title.toLowerCase()}
                </Link>
                <div className="study-footer-right">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setRevealed(false);
                      setResult(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                    Try again
                  </button>
                  {nextLab && nextLab.id !== lab.id && (
                    <Link to={`/labs/${nextLab.kind}/${nextLab.id}`} className="btn btn-primary">
                      Next lab
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
              <p className="keyboard-hint">
                Shortcuts after reveal: <kbd>0</kbd>
                <kbd>1</kbd>
                <kbd>2</kbd>
                <kbd>3</kbd> to self-grade.
              </p>
            </>
          )}
        </div>
      </article>
    </div>
  );
}

