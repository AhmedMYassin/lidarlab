import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  ChevronDown,
  Clock3,
  Eye,
  ListChecks,
  Mic,
  Play,
  RotateCcw,
  Square,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { cards, labs, phases, roles } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { formatDuration, formatRelative } from '../lib/progress';
import {
  CARD_TYPE_LABEL,
  LAB_KIND_LABEL,
  cardCompetency,
  cardLevel,
  labLevel,
  qualityScore,
} from '../lib/ui';
import { selectedRoleBoost } from '../lib/roles';
import type {
  Card,
  Competency,
  Domain,
  Grade,
  Lab,
  Level,
  MockQuestionResult,
  MockSession,
  RoleOverlay,
} from '../types';
import { CardAnswer, CardPrompt } from '../components/CardContent';
import { RubricChecklist } from '../components/AnswerCapture';
import { CodeBlock } from '../components/CodeBlock';
import { FigureView } from '../components/Figure';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import {
  CompetencyBadge,
  DomainBadge,
  EmptyState,
  LabKindBadge,
  LevelBadge,
  PageHeader,
  PhasePill,
  SelfGrade,
} from '../components/ui';

type MockFocus = 'mixed' | Domain;
type MockMode = 'quick' | 'full-loop';
type MockItem =
  | { key: string; kind: 'card'; card: Card }
  | { key: string; kind: 'lab'; lab: Lab };

const FOCUS_OPTIONS: { value: MockFocus; label: string; description: string }[] = [
  { value: 'mixed', label: 'Mixed', description: 'All four domains and cross-cutting concepts, plus every lab kind.' },
  { value: 'hardware', label: 'Hardware', description: 'Optics, link budget, ranging, scanning, emitters, detectors, and electronics.' },
  { value: 'pointcloud', label: 'Point cloud', description: 'Anatomy, artifacts, weather, preprocessing, representations, and features.' },
  { value: 'perception', label: 'Perception', description: 'Detection, segmentation, tracking, lanes, calibration, and sensor health.' },
  { value: 'systems', label: 'ADAS & systems', description: 'L2–L4 architecture, safety, validation, data loops, and system design.' },
  { value: 'shared', label: 'Cross-cutting', description: 'Photon-to-point chains and ideas that connect hardware, data, and safety.' },
];

const MODE_OPTIONS: { value: MockMode; label: string; description: string }[] = [
  {
    value: 'quick',
    label: 'Quick drill',
    description: '5, 8, or 12 stratified prompts across levels and domains for a focused warm-up.',
  },
  {
    value: 'full-loop',
    label: 'Full-loop simulation',
    description: '8 blueprinted prompts spanning physics, artifacts, perception, code/data debugging, calibration, estimates, design, and safety.',
  },
];

const COUNT_OPTIONS = [5, 8, 12] as const;

interface BlueprintSlot {
  label: string;
  description: string;
  match: (item: MockItem) => boolean;
}

const FULL_LOOP_BLUEPRINT: BlueprintSlot[] = [
  {
    label: 'Physics, optics & link budget',
    description: 'Explain a physical relation, wavelength/eye-safety trade-off, or link-budget term.',
    match: (item) => itemDomain(item) === 'hardware' || itemCompetency(item) === 'optics-radiometry' || itemCompetency(item) === 'ranging-architectures',
  },
  {
    label: 'Point cloud & artifacts',
    description: 'Diagnose a point-cloud artifact, weather effect, or data-anatomy clue.',
    match: (item) => itemDomain(item) === 'pointcloud' || itemCompetency(item) === 'artifacts-robustness' || itemCompetency(item) === 'pointcloud-data',
  },
  {
    label: 'Perception & detection',
    description: 'Reason about detection, segmentation, representations, tracking, or lane extraction.',
    match: (item) =>
      itemCompetency(item) === 'detection-segmentation' ||
      itemCompetency(item) === 'preprocessing-representation' ||
      itemCompetency(item) === 'tracking-localization' ||
      itemDomain(item) === 'perception',
  },
  {
    label: 'Code & data debugging',
    description: 'Read a snippet or diagnostic, trace the data path, and name the bug or check.',
    match: (item) => itemHasCode(item) || itemIsCardType(item, ['diagnostic', 'figure']) || itemIsLabKind(item, ['code', 'diagnostic']),
  },
  {
    label: 'Calibration & sensor health',
    description: 'Reason about misalignment, timing sync, blockage, degraded mode, or diagnostics.',
    match: (item) =>
      itemCompetency(item) === 'calibration-synchronization' ||
      itemCompetency(item) === 'sensor-health-diagnostics' ||
      itemTags(item).some((tag) => ['calibration', 'blockage', 'misalignment', 'sensor-health', 'diagnostics'].some((keyword) => tag.includes(keyword))),
  },
  {
    label: 'Quantitative estimate',
    description: 'Produce a conditioned number: photon budget, point rate, data rate, latency, or precision.',
    match: (item) => itemIsCardType(item, ['calculation']) || itemIsLabKind(item, ['calculation']) || itemCompetency(item) === 'detectors-electronics',
  },
  {
    label: 'Design trade-off',
    description: 'Make and defend an architecture or sensor-design choice with explicit cost.',
    match: (item) =>
      (itemIsCardType(item, ['design']) || itemIsLabKind(item, ['design'])) && itemLevel(item) >= 2,
  },
  {
    label: 'Safety case & incident',
    description: 'Postmortem a field failure or defend a safety/validation argument under ambiguity.',
    match: (item) =>
      ((itemIsCardType(item, ['incident']) || itemIsLabKind(item, ['incident'])) && itemLevel(item) >= 3) ||
      itemCompetency(item) === 'adas-safety' ||
      itemCompetency(item) === 'systems-mlops',
  },
];

function itemHasCode(item: MockItem): boolean {
  return item.kind === 'card' ? !!item.card.code : !!item.lab.code;
}

function itemIsCardType(item: MockItem, types: Card['type'][]): boolean {
  return item.kind === 'card' && types.includes(item.card.type);
}

function itemIsLabKind(item: MockItem, kinds: Lab['kind'][]): boolean {
  return item.kind === 'lab' && kinds.includes(item.lab.kind);
}

function mockPool(focus: MockFocus): MockItem[] {
  const cardItems: MockItem[] = cards
    .filter((card) => focus === 'mixed' || card.domain === focus)
    .map((card) => ({ key: `card:${card.id}`, kind: 'card', card }));
  const labItems: MockItem[] = labs
    .filter((lab) => focus === 'mixed' || lab.domain === focus)
    .map((lab) => ({ key: `lab:${lab.id}`, kind: 'lab', lab }));
  return [...cardItems, ...labItems];
}

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function itemDomain(item: MockItem): Domain {
  return item.kind === 'card' ? item.card.domain : item.lab.domain;
}

function itemPhase(item: MockItem): number {
  return item.kind === 'card' ? item.card.phase : item.lab.phase;
}

function itemTitle(item: MockItem): string {
  return item.kind === 'card' ? item.card.title : item.lab.title;
}

function itemMinutes(item: MockItem): number {
  return item.kind === 'card' ? item.card.minutes : item.lab.minutes;
}

function itemLevel(item: MockItem): Level {
  return item.kind === 'card' ? cardLevel(item.card) : labLevel(item.lab);
}

function itemCompetency(item: MockItem): Competency {
  return item.kind === 'card' ? cardCompetency(item.card) : cardCompetency(item.lab);
}

function itemTags(item: MockItem): string[] {
  return item.kind === 'card' ? item.card.tags : item.lab.tags;
}

function itemRoleBoost(item: MockItem, selectedRoles: RoleOverlay['id'][]): number {
  return selectedRoleBoost(
    {
      tags: itemTags(item),
      title: itemTitle(item),
      type: item.kind === 'card' ? item.card.type : item.lab.kind,
      competency: itemCompetency(item),
      domain: itemDomain(item),
    },
    selectedRoles,
  );
}

function weightedOrder(items: MockItem[], selectedRoles: RoleOverlay['id'][]): MockItem[] {
  return shuffled(items).sort((a, b) => itemRoleBoost(b, selectedRoles) - itemRoleBoost(a, selectedRoles));
}

function buildQuickDrill(pool: MockItem[], count: number, selectedRoles: RoleOverlay['id'][]): MockItem[] {
  const buckets: MockItem[][] = ([1, 2, 3, 4] as Level[]).map((level) =>
    weightedOrder(pool.filter((item) => itemLevel(item) === level), selectedRoles),
  );
  const selected: MockItem[] = [];
  const used = new Set<string>();
  let added = true;
  while (selected.length < count && added) {
    added = false;
    for (const bucket of buckets) {
      if (selected.length >= count) break;
      while (bucket.length > 0) {
        const next = bucket.shift()!;
        if (used.has(next.key)) continue;
        used.add(next.key);
        selected.push(next);
        added = true;
        break;
      }
    }
  }
  for (const fallback of weightedOrder(pool, selectedRoles)) {
    if (selected.length >= count) break;
    if (used.has(fallback.key)) continue;
    used.add(fallback.key);
    selected.push(fallback);
  }
  return shuffled(selected);
}

function buildFullLoop(pool: MockItem[], selectedRoles: RoleOverlay['id'][]): { items: MockItem[]; slots: BlueprintSlot[] } {
  const selected: MockItem[] = [];
  const used = new Set<string>();
  const slots: BlueprintSlot[] = [];
  for (const slot of FULL_LOOP_BLUEPRINT) {
    const remaining = pool.filter((item) => !used.has(item.key));
    if (remaining.length === 0) break;
    const matching = remaining.filter(slot.match);
    const candidates = matching.length > 0 ? matching : remaining;
    const next = weightedOrder(candidates, selectedRoles)[0];
    if (!next) continue;
    used.add(next.key);
    selected.push(next);
    slots.push(slot);
  }
  return { items: selected, slots };
}

function itemKindLabel(item: MockItem): string {
  if (item.kind === 'card') return CARD_TYPE_LABEL[item.card.type];
  return LAB_KIND_LABEL[item.lab.kind];
}

function MockQuestion({ item }: { item: MockItem }) {
  if (item.kind === 'card') {
    return <CardPrompt card={item.card} showTitle={false} />;
  }
  return (
    <div className="prompt-block">
      {item.lab.promptFigure && (
        <div className="prompt-figure">
          <FigureView figureId={item.lab.promptFigure} />
        </div>
      )}
      <p className="lab-detail-scenario">
        <InlineMarkdown>{item.lab.scenario}</InlineMarkdown>
      </p>
      {item.lab.code && <CodeBlock code={item.lab.code} />}
      <Markdown>{item.lab.prompt}</Markdown>
    </div>
  );
}

function MockAnswer({ item }: { item: MockItem }) {
  if (item.kind === 'card') {
    return <CardAnswer card={item.card} />;
  }
  return (
    <div className="answer-block">
      <section className="answer-section">
        <div className="section-label">Model analysis</div>
        <Markdown>{item.lab.modelAnswer}</Markdown>
      </section>
      <RubricChecklist
        rubric={item.lab.rubric}
        staffSignal={item.lab.staffSignal}
        standard={item.lab.standard}
      />
      {item.lab.checklist && item.lab.checklist.length > 0 && (
        <section className="answer-card">
          <div className="section-label">
            <ListChecks size={15} aria-hidden="true" />
            Review checklist
          </div>
          <ul className="check-list">
            {item.lab.checklist.map((entry) => (
              <li key={entry}>
                <InlineMarkdown>{entry}</InlineMarkdown>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function focusLabel(focus: MockFocus): string {
  return FOCUS_OPTIONS.find((option) => option.value === focus)?.label ?? focus;
}

export function MockInterview() {
  const { store, saveMock } = useProgress();
  const [focus, setFocus] = useState<MockFocus>('mixed');
  const [mode, setMode] = useState<MockMode>('quick');
  const [count, setCount] = useState<(typeof COUNT_OPTIONS)[number]>(8);
  const [stage, setStage] = useState<'setup' | 'active' | 'results'>('setup');
  const [questions, setQuestions] = useState<MockItem[]>([]);
  const [slotLabels, setSlotLabels] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<'answer' | 'reveal'>('answer');
  const [notes, setNotes] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [results, setResults] = useState<MockQuestionResult[]>([]);
  const [activeFocus, setActiveFocus] = useState<MockFocus>('mixed');
  const [activeMode, setActiveMode] = useState<MockMode>('quick');

  const pool = useMemo(() => mockPool(focus), [focus]);
  const current = questions[index];
  const recentSessions = [...store.sessions].reverse().slice(0, 4);

  useEffect(() => {
    if (stage !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [stage, startedAt]);

  const begin = (
    nextFocus: MockFocus = focus,
    nextCount: number = count,
    nextMode: MockMode = mode,
  ) => {
    const available = mockPool(nextFocus);
    const selectedRoles: RoleOverlay['id'][] =
      store.settings.roles.length > 0 ? store.settings.roles : ['broad'];
    let selected: MockItem[];
    let slots: BlueprintSlot[] = [];
    if (nextMode === 'full-loop') {
      const built = buildFullLoop(available, selectedRoles);
      selected = built.items;
      slots = built.slots;
    } else {
      selected = buildQuickDrill(available, Math.min(nextCount, available.length), selectedRoles);
    }
    setQuestions(selected);
    setSlotLabels(slots.map((slot) => slot.label));
    setIndex(0);
    setStep('answer');
    setNotes('');
    setResults([]);
    setActiveFocus(nextFocus);
    setActiveMode(nextMode);
    setStartedAt(Date.now());
    setElapsed(0);
    setStage('active');
    window.scrollTo({ top: 0 });
  };

  const finish = (
    finalResults: MockQuestionResult[],
    finalStartedAt = startedAt,
    finalFocus: MockFocus = activeFocus,
    finalMode: MockMode = activeMode,
  ) => {
    const finishedAt = new Date();
    const session: MockSession = {
      id: `mock-${finishedAt.getTime()}`,
      startedAt: new Date(finalStartedAt).toISOString(),
      finishedAt: finishedAt.toISOString(),
      seconds: Math.max(0, Math.floor((finishedAt.getTime() - finalStartedAt) / 1000)),
      focus: finalFocus,
      mode: finalMode,
      results: finalResults,
    };
    saveMock(session);
    setElapsed(session.seconds);
    setStage('results');
    window.scrollTo({ top: 0 });
  };

  const submitAnswer = () => {
    setStep('reveal');
  };

  const handleGrade = (value: Grade) => {
    if (!current) return;
    const nextResults: MockQuestionResult[] = [
      ...results,
      {
        itemId: current.kind === 'card' ? current.card.id : current.lab.id,
        title: itemTitle(current),
        note: notes,
        grade: value,
      },
    ];
    setResults(nextResults);
    if (index + 1 >= questions.length) {
      finish(nextResults);
    } else {
      setIndex(index + 1);
      setStep('answer');
      setNotes('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const endEarly = () => {
    if (results.length === 0) {
      if (window.confirm('End this mock without answering any questions?')) {
        setStage('setup');
      }
      return;
    }
    if (
      window.confirm(
        `End the mock now? ${results.length} answered question${results.length === 1 ? '' : 's'} will be scored.`,
      )
    ) {
      finish(results);
    }
  };

  if (stage === 'active' && current) {
    const phaseName = phases.find((phase) => phase.id === itemPhase(current))?.name;
    const progressPct = Math.round((index / questions.length) * 100);

    return (
      <div className="mock-page">
        <div className="mock-topbar">
          <div className="mock-timer" aria-live="off">
            <Timer size={17} aria-hidden="true" />
            <strong>{formatDuration(elapsed)}</strong>
            <span className="muted small">elapsed</span>
          </div>
          <div className="mock-topbar-center">
            <span>
              Question <strong>{index + 1}</strong> of {questions.length}
            </span>
            <div className="mock-topbar-bar">
              <div className="mock-topbar-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={endEarly}>
            <Square size={13} aria-hidden="true" />
            End mock
          </button>
        </div>

        <article className="study-card mock-card">
          <header className="study-head">
            <div className="card-meta-row">
              <DomainBadge domain={itemDomain(current)} />
              <PhasePill phase={itemPhase(current)} name={phaseName} />
              <span className="badge badge-type">{itemKindLabel(current)}</span>
              <LevelBadge level={itemLevel(current)} />
              <CompetencyBadge competency={itemCompetency(current)} />
              {current.kind === 'lab' && <LabKindBadge kind={current.lab.kind} />}
              <span className="badge badge-soft">
                {activeMode === 'full-loop' ? slotLabels[index] ?? 'Full loop' : 'Quick drill'}
              </span>
              <span className="badge badge-soft">{focusLabel(activeFocus)} mock</span>
              <span className="meta-time">
                <Clock3 size={13} aria-hidden="true" /> target {itemMinutes(current)} min
              </span>
            </div>
            <h1>
              <InlineMarkdown>{itemTitle(current)}</InlineMarkdown>
            </h1>
          </header>

          <div className="study-body">
            <MockQuestion item={current} />

            {step === 'answer' ? (
              <>
                <section className="notes-section mock-notes">
                  <label htmlFor="mock-notes">
                    <span className="section-label">
                      <Mic size={15} aria-hidden="true" />
                      Your answer notes
                    </span>
                    <span className="muted small">Speak the answer aloud, then capture the key points here.</span>
                  </label>
                  <textarea
                    id="mock-notes"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Key points, assumptions or units, a failure mode, and the fix or check you would propose…"
                    rows={5}
                    autoFocus
                  />
                </section>
                <div className="reveal-panel">
                  <p>The timer keeps running. Submit when you have committed to an answer.</p>
                  <button type="button" className="btn btn-primary btn-large" onClick={submitAnswer}>
                    <Eye size={17} aria-hidden="true" />
                    Submit & reveal model answer
                  </button>
                </div>
              </>
            ) : (
              <>
                {notes.trim() && (
                  <section className="mock-answer-notes">
                    <div className="section-label">Your answer</div>
                    <p>{notes}</p>
                  </section>
                )}
                <MockAnswer item={current} />
                <SelfGrade
                  onGrade={handleGrade}
                  label={
                    index + 1 >= questions.length
                      ? 'Grade your answer — this finishes the mock'
                      : 'Grade your answer'
                  }
                />
              </>
            )}
          </div>
        </article>
      </div>
    );
  }

  if (stage === 'results') {
    const total = results.length;
    const good = results.filter((result) => result.grade >= 2).length;
    const score = qualityScore(results.map((result) => result.grade));
    const answers = questions.length;
    const sessionSeconds = elapsed;
    const avgSeconds = total ? Math.round(sessionSeconds / total) : 0;
    const modeLabel = activeMode === 'full-loop' ? 'full-loop simulation' : 'quick drill';

    return (
      <div className="mock-page">
        <PageHeader
          eyebrow="Mock interview"
          title="Debrief"
          description="Review the answers you found hardest first. Then revisit the concepts and labs you marked Again or Hard."
          actions={
            <button type="button" className="btn btn-ghost" onClick={() => setStage('setup')}>
              <ArrowLeft size={16} aria-hidden="true" />
              Mock setup
            </button>
          }
        />

        <section className="panel mock-results-summary">
          <div className="results-score">
            <div className="results-ring" style={{ '--pct': `${score * 3.6}deg` } as React.CSSProperties}>
              <div>
                <strong>{score}%</strong>
                <span>quality score</span>
              </div>
            </div>
            <div className="results-summary-copy">
              <p className="eyebrow">
                {focusLabel(activeFocus)} {modeLabel} · {total} of {answers} answered
              </p>
              <h2>
                {activeMode === 'full-loop'
                  ? score >= 70
                    ? 'Full-loop simulation complete. Review the gaps before calling it evidence.'
                    : 'Full-loop debrief: name the missing evidence and close it.'
                  : score >= 80
                    ? 'Quick drill complete. Keep the recall warm.'
                    : score >= 60
                      ? 'Useful quick drill — a few concepts need another pass.'
                      : 'Useful diagnostic. Turn the misses into review cards.'}
              </h2>
              <p>
                {good} of {total} answers were Good or Easy. The score is a self-assessment signal, not a hiring
                verdict. Readiness gates require repeated, varied evidence across cards, labs, and full loops.
              </p>
            </div>
          </div>
          <div className="summary-stats mock-summary-stats">
            <div>
              <strong>{formatDuration(sessionSeconds)}</strong>
              <span>Total time</span>
            </div>
            <div>
              <strong>{formatDuration(avgSeconds)}</strong>
              <span>Avg / question</span>
            </div>
            <div>
              <strong>{good}</strong>
              <span>Good or Easy</span>
            </div>
            <div>
              <strong>{total - good}</strong>
              <span>To revisit</span>
            </div>
          </div>
        </section>

        <div className="mock-debrief-list">
          {results.map((result, resultIndex) => {
            const item = questions.find(
              (question) =>
                (question.kind === 'card' ? question.card.id : question.lab.id) === result.itemId,
            );
            return (
              <details
                key={`${result.itemId}-${resultIndex}`}
                className="debrief-item"
                open={result.grade < 2}
              >
                <summary>
                  <span className={`grade-pill grade-${['again', 'hard', 'good', 'easy'][result.grade]}`}>
                    {['Again', 'Hard', 'Good', 'Easy'][result.grade]}
                  </span>
                  <span className="debrief-title">
                    <strong>
                      <InlineMarkdown>{result.title}</InlineMarkdown>
                    </strong>
                    <small>Question {resultIndex + 1}</small>
                  </span>
                  <ChevronDown size={18} className="debrief-chevron" aria-hidden="true" />
                </summary>
                <div className="debrief-body">
                  {result.note.trim() ? (
                    <div className="debrief-note">
                      <span className="section-label">Your answer</span>
                      <p>{result.note}</p>
                    </div>
                  ) : (
                    <p className="muted small">No written notes for this answer.</p>
                  )}
                  {item && <MockAnswer item={item} />}
                </div>
              </details>
            );
          })}
        </div>

        <div className="mock-results-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => begin(activeFocus, COUNT_OPTIONS.includes(count) ? count : 8, activeMode)}
          >
            <RotateCcw size={16} aria-hidden="true" />
            New {focusLabel(activeFocus)} {modeLabel}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setStage('setup')}>
            Change setup
          </button>
          <Link to="/review" className="btn btn-ghost">
            Review weak cards
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mock-page">
      <PageHeader
        eyebrow="Mock interview"
        title="Practice thinking out loud"
        description="A timed practice loop with quick drills or a blueprinted full-loop simulation. Commit to an answer, reveal the model and rubric, then grade yourself honestly."
      />

      <div className="mock-layout">
        <section className="panel mock-setup">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Configure</p>
              <h2>Build your loop</h2>
            </div>
            <Target size={19} className="muted" aria-hidden="true" />
          </div>

          <div className="setup-group">
            <span className="setup-label">Format</span>
            <div className="focus-grid">
              {MODE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`focus-option${mode === option.value ? ' selected' : ''}`}
                  onClick={() => setMode(option.value)}
                  aria-pressed={mode === option.value}
                >
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="setup-group">
            <span className="setup-label">Focus</span>
            <div className="setup-domain-grid">
              {FOCUS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`focus-option${focus === option.value ? ' selected' : ''}`}
                  onClick={() => setFocus(option.value)}
                  aria-pressed={focus === option.value}
                >
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </button>
              ))}
            </div>
          </div>

          {mode === 'quick' ? (
            <div className="setup-group">
              <span className="setup-label">Questions</span>
              <div className="count-options">
                {COUNT_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`count-option${count === option ? ' selected' : ''}`}
                    onClick={() => setCount(option)}
                    aria-pressed={count === option}
                  >
                    <strong>{option}</strong>
                    <small>{option === 5 ? '~10–15 min' : option === 8 ? '~20 min' : '~30 min'}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="setup-group">
              <span className="setup-label">Full-loop blueprint</span>
              <ol className="blueprint-list">
                {FULL_LOOP_BLUEPRINT.map((slot) => (
                  <li key={slot.label}>
                    <strong>{slot.label}</strong>
                    <span>{slot.description}</span>
                  </li>
                ))}
              </ol>
              <p className="muted small">
                Draws one prompt per round where available, prefers prompts relevant to your role overlays, and
                never repeats a prompt.
              </p>
            </div>
          )}

          <div className="setup-availability">
            <span>
              <strong>{pool.length}</strong> prompts available in {focusLabel(focus)}
            </span>
            <span className="muted small">
              {pool.filter((item) => item.kind === 'card').length} concepts ·{' '}
              {pool.filter((item) => item.kind === 'lab').length} labs
            </span>
          </div>

          <button type="button" className="btn btn-primary btn-large setup-start" onClick={() => begin()}>
            <Play size={17} aria-hidden="true" />
            {mode === 'full-loop'
              ? 'Start full-loop simulation · 8 prompts'
              : `Start ${Math.min(count, pool.length)}-question quick drill`}
          </button>
          <p className="panel-note">
            The timer is for pressure, not a hard cutoff. If you need to stop, use “End mock” and only answered
            questions are scored.
          </p>
        </section>

        <aside className="mock-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">How it works</p>
                <h2>Think, commit, compare</h2>
              </div>
              <Mic size={18} className="muted" aria-hidden="true" />
            </div>
            <ol className="how-list">
              <li>
                <span>1</span>
                <div>
                  <strong>Answer aloud first.</strong>
                  <p>
                    State the mechanism, the assumptions and units, and one failure mode or trade-off before writing
                    notes.
                  </p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>Reveal and self-check the rubric.</strong>
                  <p>
                    Compare against must-hit points and red flags. Mark Good only if your explanation was complete
                    and accurate.
                  </p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Debrief the misses.</strong>
                  <p>
                    Re-read the weak concepts, then open them in Learn, Labs, and Review to reschedule them.
                    Full-loop results feed the readiness gates.
                  </p>
                </div>
              </li>
            </ol>
            <div className="mock-tip">
              <BarChart3 size={16} aria-hidden="true" />
              <p>
                Aim for <strong>2–4 minutes per question</strong>. A strong answer names the rule, explains why it
                exists, conditions every number, and gives a concrete failure case.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">History</p>
                <h2>Recent mocks</h2>
              </div>
              <Trophy size={18} className="muted" aria-hidden="true" />
            </div>
            {recentSessions.length === 0 ? (
              <EmptyState
                icon={<Mic size={24} />}
                title="No mocks yet"
                action={
                  <button type="button" className="btn btn-secondary" onClick={() => begin()}>
                    Start a short mock
                  </button>
                }
              >
                Your first timed session will appear here with its score and timing.
              </EmptyState>
            ) : (
              <div className="session-list">
                {recentSessions.map((session) => {
                  const sessionScore = qualityScore(session.results.map((result) => result.grade));
                  return (
                    <div className="session-row" key={session.id}>
                      <div>
                        <strong>
                          {session.mode === 'full-loop' ? 'Full-loop' : 'Quick drill'} · {focusLabel(session.focus as MockFocus)} ·{' '}
                          {session.results.length} questions
                        </strong>
                        <span className="muted small">
                          {formatRelative(session.finishedAt)} · {formatDuration(session.seconds)}
                        </span>
                      </div>
                      <span className={`session-score${sessionScore >= 70 ? ' good' : ''}`}>{sessionScore}%</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="panel mock-role-hint">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Overlays</p>
                <h2>Target roles</h2>
              </div>
              <Link to="/settings" className="text-link">Edit</Link>
            </div>
            <div className="role-mini-list">
              {store.settings.roles.map((roleId) => {
                const role = roles.find((entry) => entry.id === roleId);
                return role ? (
                  <span key={roleId} className="role-mini">{role.name}</span>
                ) : null;
              })}
              {store.settings.roles.length === 0 && (
                <span className="muted small">No overlays selected.</span>
              )}
            </div>
            <p className="panel-note">
              Overlays weight prompt selection in quick drills and full loops: hardware prioritizes optics,
              ranging, emitters, and detectors; perception prioritizes artifacts, data, detection, and tracking;
              systems prioritizes ADAS architecture, safety, validation, and data loops; validation prioritizes
              diagnostics, calibration, and incidents; research prioritizes papers, benchmarks, and datasets. The
              universal core stays included.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

