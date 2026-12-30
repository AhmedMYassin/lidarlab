import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Compass,
  FlaskConical,
  Flame,
  Layers,
  Library,
  Map,
  Mic,
  Play,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Target,
} from 'lucide-react';
import { atlas, cards, families, flagshipProjects, glossary, labs, phases, roles, visualLessons } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { InlineMarkdown } from '../components/Markdown';
import {
  activityByDay,
  buildLabReviewQueue,
  buildReviewQueue,
  computeStreak,
  formatDue,
  getNextDue,
  isConfident,
  isMastered,
  todayReviews,
} from '../lib/progress';
import {
  COMPETENCY_LABEL,
  COMPETENCY_ORDER,
  LAB_KIND_LABEL,
  cardCompetency,
  cardLevel,
  labLevel,
  percent,
  pluralize,
  qualityScore,
} from '../lib/ui';
import { computeReadinessGates, gateStatusLabel } from '../lib/readiness';
import { computeCompetenceMatrix } from '../lib/competence';
import { selectedRoleBoost } from '../lib/roles';
import {
  DifficultyDots,
  DomainBadge,
  LevelBadge,
  PhasePill,
  ProgressBar,
} from '../components/ui';
import type { LabKind } from '../types';

function toneForPercent(value: number): 'accent' | 'teal' | 'amber' | 'green' {
  if (value >= 70) return 'green';
  if (value >= 40) return 'teal';
  if (value > 0) return 'accent';
  return 'amber';
}

const LAB_KIND_ORDER: LabKind[] = ['calculation', 'diagnostic', 'code', 'design', 'incident'];

export function Dashboard() {
  const { store } = useProgress();
  const now = useMemo(() => new Date(), []);
  const queue = useMemo(() => buildReviewQueue(cards, store, now), [store, now]);
  const dueLabs = useMemo(() => buildLabReviewQueue(labs, store, now), [store, now]);
  const gates = useMemo(() => computeReadinessGates(cards, labs, store), [store]);
  const competence = useMemo(() => computeCompetenceMatrix(cards, labs, store), [store]);
  const activity = useMemo(() => activityByDay(store, 14, now), [store, now]);
  const streak = useMemo(() => computeStreak(store, now), [store, now]);

  const introducedCards = cards.filter((card) => store.cards[card.id]);
  const confidentCards = cards.filter((card) => isConfident(store.cards[card.id]));
  const masteredCards = cards.filter((card) => isMastered(store.cards[card.id]));
  const reviewsToday = todayReviews(store, now);
  const nextDue = getNextDue(store, now);
  const nextCard =
    queue.queue[0]?.card ??
    cards.find((card) => !store.cards[card.id]) ??
    cards.find((card) => !isConfident(store.cards[card.id])) ??
    cards[0];

  const attemptedLabs = labs.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0);
  const solvedLabs = labs.filter((lab) => {
    const progress = store.labs[lab.id];
    return !!progress && progress.attempts > 0 && progress.lastGrade >= 2;
  });

  const phaseStats = phases.map((phase) => {
    const phaseCards = cards.filter((card) => card.phase === phase.id);
    const solid = phaseCards.filter((card) => isConfident(store.cards[card.id])).length;
    const touched = phaseCards.filter((card) => store.cards[card.id]).length;
    return {
      phase,
      total: phaseCards.length,
      solid,
      touched,
      pct: percent(solid, phaseCards.length),
    };
  });

  const competencyCoverage = COMPETENCY_ORDER.map((competency) => {
    const related = cards.filter((card) => cardCompetency(card) === competency);
    const touchedCards = related.filter((card) => store.cards[card.id]);
    const confident = related.filter((card) => isConfident(store.cards[card.id])).length;
    const score = touchedCards.length
      ? qualityScore(touchedCards.map((card) => store.cards[card.id].lastGrade))
      : 0;
    return {
      id: competency,
      label: COMPETENCY_LABEL[competency],
      score,
      total: related.length,
      touched: touchedCards.length,
      confident,
    };
  }).filter((item) => item.total > 0);

  const kindDone = LAB_KIND_ORDER.map((kind) => {
    const items = labs.filter((lab) => lab.kind === kind);
    return {
      kind,
      total: items.length,
      attempted: items.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length,
    };
  });

  const lastMock = store.sessions[store.sessions.length - 1];
  const lastMockAvg = lastMock ? qualityScore(lastMock.results.map((result) => result.grade)) : null;
  const maxActivity = Math.max(1, ...activity.map((day) => day.count));
  const selectedRoleStats = roles
    .filter((role) => store.settings.roles.includes(role.id))
    .map((role) => ({
      ...role,
      matches:
        role.id === 'broad'
          ? cards.length + labs.length
          : [...cards, ...labs].filter(
              (item) =>
                selectedRoleBoost(
                  {
                    tags: item.tags,
                    title: item.title,
                    type: 'type' in item ? item.type : item.kind,
                    competency: cardCompetency(item),
                    domain: item.domain,
                  },
                  role.id,
                ) > 0,
            ).length,
    }));
  const totalActivity = activity.reduce((sum, day) => sum + day.count, 0);
  const metGates = gates.filter((gate) => gate.status === 'met').length;

  return (
    <div className="dashboard">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> A concept-first LiDAR & ADAS engineering academy
          </p>
          <h1>
            Follow the photon to the point cloud.
            <span> Then defend the safety case.</span>
          </h1>
          <p className="hero-description">
            {cards.length} leveled concept cards across {families.length} concept families and {phases.length}{' '}
            phases, {labs.length} calculation, diagnostic, code, design, and incident labs, an artifact atlas,
            a {glossary.length}-term glossary, {visualLessons.length} visual walkthroughs, {flagshipProjects.length} flagship projects, and original figures. Every number is conditioned and sourced; everything
            runs local-first in this browser.
          </p>
          <div className="hero-actions">
            <Link to="/journey" className="btn btn-primary">
              <Play size={16} aria-hidden="true" />
              Start guided visual path
            </Link>
            {queue.totalDue > 0 ? (
              <Link to="/review" className="btn btn-secondary">
                Review due · {queue.totalDue}
              </Link>
            ) : (
              <Link to="/learn" className="btn btn-secondary">
                Browse question bank
              </Link>
            )}
            <Link to="/field-guide" className="btn btn-ghost">
              How to use LiDARLab
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="hero-notes">
            <span>
              <CheckCircle2 size={14} aria-hidden="true" /> 100% local — progress never leaves this browser
            </span>
            <span>
              <Layers size={14} aria-hidden="true" /> Hardware → point cloud → perception → safety → systems
            </span>
          </div>
        </div>
        <div className="hero-side">
          <div
            className="hero-ring"
            style={{ '--pct': `${percent(confidentCards.length, cards.length) * 3.6}deg` } as React.CSSProperties}
          >
            <div className="hero-ring-inner">
              <strong>{percent(confidentCards.length, cards.length)}%</strong>
              <span>concepts solid</span>
            </div>
          </div>
          <div className="hero-side-meta">
            <div>
              <strong>{introducedCards.length}</strong>
              <span>introduced</span>
            </div>
            <div>
              <strong>{confidentCards.length}</strong>
              <span>confident</span>
            </div>
            <div>
              <strong>{solvedLabs.length}</strong>
              <span>labs solved</span>
            </div>
          </div>
        </div>
      </section>

      <section className="stat-grid" aria-label="Progress summary">
        <div className="stat-card">
          <span className="stat-icon tone-accent">
            <Brain size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Concepts introduced</p>
            <p className="stat-value">
              {introducedCards.length}
              <span> / {cards.length}</span>
            </p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon tone-teal">
            <CheckCircle2 size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Confident (Good+)</p>
            <p className="stat-value">
              {confidentCards.length}
              <span> / {cards.length}</span>
            </p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon tone-violet">
            <FlaskConical size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Labs solved</p>
            <p className="stat-value">
              {solvedLabs.length}
              <span> / {labs.length}</span>
            </p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon tone-amber">
            <Flame size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Study streak</p>
            <p className="stat-value">
              {streak}
              <span> {streak === 1 ? 'day' : 'days'}</span>
            </p>
          </div>
        </div>
      </section>

      <section className="journey-mode-grid dashboard-modes" aria-label="Four primary experiences">
        <Link to="/journey" className="journey-mode-card is-primary">
          <BookOpen size={18} aria-hidden="true" />
          <strong>Learn</strong>
          <span>Guided visual walkthroughs and technical explanations.</span>
        </Link>
        <Link to="/labs" className="journey-mode-card">
          <FlaskConical size={18} aria-hidden="true" />
          <strong>Practice</strong>
          <span>Calculation, diagnostic, C++ code, design, and incident labs.</span>
        </Link>
        <Link to="/decisions" className="journey-mode-card">
          <Compass size={18} aria-hidden="true" />
          <strong>Investigate</strong>
          <span>Engineering decisions, artifacts, incidents, and diagnostics.</span>
        </Link>
        <Link to="/mock" className="journey-mode-card">
          <Mic size={18} aria-hidden="true" />
          <strong>Interview</strong>
          <span>Mock loops, system design, and demonstrated competence.</span>
        </Link>
      </section>

      <section className="panel competence-panel" aria-labelledby="dashboard-competence">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Evidence-based readiness</p>
            <h2 id="dashboard-competence">Five demonstrated-competence levels</h2>
          </div>
          <Target size={18} className="muted" aria-hidden="true" />
        </div>
        <p className="panel-note">
          Cards read count only as Exposure. Understanding requires retained recall; Application requires a solved lab;
          Engineering judgment requires design/incident evidence; Ownership requires defending L3+ work in a full-loop mock.
        </p>
        <div className="competence-grid">
          {competence.map((item) => (
            <article className="competence-card" key={item.id}>
              <div className="competence-card-head">
                <strong>{item.label}</strong>
                <span className="competence-level-badge">L{item.level} · {item.levelLabel}</span>
              </div>
              <ProgressBar value={(item.level / 5) * 100} height={6} tone={item.level >= 4 ? 'green' : item.level >= 2 ? 'teal' : 'amber'} />
              <p className="panel-note"><strong>Next:</strong> {item.nextStep}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="panel next-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Up next</p>
                <h2>{queue.totalDue > 0 ? 'Your next review is ready' : 'Continue the curriculum'}</h2>
              </div>
              <Link to="/review" className="text-link">
                Review queue <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="next-card">
              <div className="next-card-main">
                <div className="card-meta-row">
                  <DomainBadge domain={nextCard.domain} />
                  <PhasePill phase={nextCard.phase} name={phases.find((p) => p.id === nextCard.phase)?.name} />
                  <DifficultyDots difficulty={nextCard.difficulty} />
                  <LevelBadge level={cardLevel(nextCard)} />
                  <span className="muted small">{nextCard.minutes} min</span>
                </div>
                <h3>
                  <InlineMarkdown>{nextCard.title}</InlineMarkdown>
                </h3>
                <p className="next-card-tags">
                  {nextCard.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="tag">
                      #{tag}
                    </span>
                  ))}
                </p>
              </div>
              <Link
                to={queue.totalDue > 0 ? '/review' : `/learn/${nextCard.id}`}
                className="btn btn-primary btn-small"
              >
                {queue.totalDue > 0 ? 'Start review' : 'Open concept'}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="queue-breakdown">
              <span>
                <i className="dot-new" /> {pluralize(queue.newRemaining, 'new card')} available
              </span>
              <span>
                <RotateCcw size={13} aria-hidden="true" /> {pluralize(queue.dueReviews, 'review')} due
              </span>
              {dueLabs.length > 0 && (
                <span>
                  <FlaskConical size={13} aria-hidden="true" /> {pluralize(dueLabs.length, 'lab')} due for
                  another pass
                </span>
              )}
              <span className="muted">
                {nextDue ? `Next scheduled review ${formatDue(nextDue, now)}` : 'No scheduled reviews yet'}
              </span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Curriculum</p>
                <h2>Eleven phases, photon to fleet</h2>
              </div>
              <span className="muted small">
                {confidentCards.length} of {cards.length} confident · {reviewsToday} reviews today
              </span>
            </div>
            <div className="phase-list">
              {phaseStats.map(({ phase, total, solid, touched, pct }) => (
                <Link key={phase.id} to={`/learn?phase=${phase.id}`} className="phase-row">
                  <span className={`phase-number phase-${phase.id}`}>{phase.id}</span>
                  <div className="phase-row-main">
                    <div className="phase-row-title">
                      <strong>{phase.name}</strong>
                      <span className="muted small">
                        {touched ? `${solid} solid · ${total} cards` : `${total} cards`}
                      </span>
                    </div>
                    <ProgressBar value={pct} height={6} tone={toneForPercent(pct)} />
                    <p className="phase-focus">{phase.focus.join(' · ')}</p>
                  </div>
                  <span className="phase-weeks">{phase.weeks}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Practice</p>
                <h2>Labs, references & interview reps</h2>
              </div>
              <span className="muted small">{totalActivity} activities in 14 days</span>
            </div>
            <div className="practice-grid">
              <Link to="/labs" className="practice-card">
                <span className="practice-icon tone-accent">
                  <FlaskConical size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Labs</strong>
                  <p>
                    {attemptedLabs.length} of {labs.length} calculation, diagnostic, code, design, and incident
                    labs attempted
                  </p>
                </div>
                <ProgressBar value={percent(attemptedLabs.length, labs.length)} height={5} />
              </Link>
              <Link to="/atlas" className="practice-card">
                <span className="practice-icon tone-amber">
                  <Map size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Artifact Atlas</strong>
                  <p>{atlas.length} field-observed artifacts: symptoms, mechanisms, detection cues, and mitigations</p>
                </div>
                <ProgressBar value={100} height={5} tone="amber" />
              </Link>
              <Link to="/glossary" className="practice-card">
                <span className="practice-icon tone-teal">
                  <Library size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Glossary</strong>
                  <p>{glossary.length} terms with formulas, units, aliases, related terms, and card back-links</p>
                </div>
                <ProgressBar value={100} height={5} tone="teal" />
              </Link>
              <Link to="/mock" className="practice-card">
                <span className="practice-icon tone-violet">
                  <Mic size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Mock Interview</strong>
                  <p>
                    {lastMock
                      ? `Last ${lastMock.mode === 'full-loop' ? 'full loop' : 'quick drill'} ${lastMockAvg}% · ${lastMock.results.length} prompts`
                      : 'No mock session yet. Try a quick drill or an 8-prompt full loop.'}
                  </p>
                </div>
                <ProgressBar value={lastMockAvg ?? 0} height={5} tone="violet" />
              </Link>
            </div>
            <div className="lab-kind-summary">
              {kindDone.map(({ kind, total, attempted }) => (
                <div key={kind} className="lab-kind-stat">
                  <strong>
                    {attempted}/{total}
                  </strong>
                  <span>{LAB_KIND_LABEL[kind].replace(' lab', '')}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="dashboard-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Evidence gates</p>
                <h2>Where you stand</h2>
              </div>
              <Target size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="gate-list">
              {gates.map((gate) => (
                <div className={`gate-row gate-${gate.status}`} key={gate.id}>
                  <div className="gate-top">
                    <span>{gate.label}</span>
                    <span className={`gate-status gate-status-${gate.status}`}>
                      {gateStatusLabel(gate.status)}
                    </span>
                  </div>
                  <ProgressBar
                    value={gate.pct}
                    height={6}
                    tone={gate.status === 'met' ? 'green' : gate.status === 'missing' ? 'amber' : 'teal'}
                  />
                  <div className="gate-foot">
                    <span className="gate-count">
                      {gate.current} / {gate.target}
                    </span>
                    <span className="muted small">{gate.description}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="panel-note">
              {metGates} of {gates.length} evidence gates met. “Evidence missing” means you have not attempted
              that kind of work yet, not that you failed it. This is a local study signal, not a hiring
              prediction.
            </p>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Concept breadth</p>
                <h2>Competency coverage</h2>
              </div>
              <Layers size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="readiness-list">
              {competencyCoverage.map((item) => (
                <div className="readiness-row" key={item.id}>
                  <div className="readiness-top">
                    <span>{item.label}</span>
                    <strong>{item.touched === 0 ? '—' : `${item.score}%`}</strong>
                  </div>
                  <ProgressBar
                    value={item.touched === 0 ? 0 : item.score}
                    height={6}
                    tone={item.touched === 0 ? 'amber' : item.score >= 60 ? 'teal' : 'accent'}
                  />
                  <span className="muted small">
                    {item.touched === 0
                      ? `No evidence yet · ${item.total} cards available`
                      : `${item.touched} of ${item.total} touched · ${item.confident} confident`}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Last 14 days</p>
                <h2>Study rhythm</h2>
              </div>
              <span className="muted small">streak {streak}</span>
            </div>
            <div className="activity-chart" role="img" aria-label="Study activity over the last 14 days">
              {activity.map((day, index) => (
                <div className="activity-col" key={day.date} title={`${day.date}: ${day.count} activities`}>
                  <div className="activity-bar-wrap">
                    <div
                      className={`activity-bar${day.count === 0 ? ' empty' : ''}`}
                      style={{ height: `${day.count === 0 ? 4 : 12 + (day.count / maxActivity) * 88}%` }}
                    />
                  </div>
                  <span>{index === activity.length - 1 ? 'Today' : index % 3 === 0 ? day.date.slice(8) : ''}</span>
                </div>
              ))}
            </div>
            <div className="practice-mini">
              <div>
                <span className="stat-mini-label">Concept bank</span>
                <strong>{cards.length} Q&As</strong>
              </div>
              <div>
                <span className="stat-mini-label">Labs</span>
                <strong>{labs.length} scenarios</strong>
              </div>
              <div>
                <span className="stat-mini-label">Mocks</span>
                <strong>{store.sessions.length}</strong>
              </div>
            </div>
          </section>

          <section className="panel role-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Interview focus</p>
                <h2>Your overlays</h2>
              </div>
              <Link to="/settings" className="text-link">
                Edit
              </Link>
            </div>
            <div className="role-list">
              {selectedRoleStats.length === 0 && <p className="muted small">No role overlays selected.</p>}
              {selectedRoleStats.map((role) => (
                <div key={role.id} className="role-chip-row">
                  <strong>{role.name}</strong>
                  <span>{role.id === 'broad' ? 'Universal core' : `${role.matches} weighted prompts`}</span>
                  <span>{role.topics.slice(0, 3).join(' · ')}</span>
                </div>
              ))}
            </div>
            <div className="grade-legend">
              <span>
                <i className="legend-dot" /> 0–1 learning
              </span>
              <span>
                <i className="legend-dot good" /> 2–3 confident
              </span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Reference</p>
                <h2>Jump back in</h2>
              </div>
              <Compass size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="quick-links">
              <Link to="/learn" className="quick-link">
                <BookOpen size={16} aria-hidden="true" />
                <span>Concept bank</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/labs" className="quick-link">
                <FlaskConical size={16} aria-hidden="true" />
                <span>All {labs.length} labs</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/atlas" className="quick-link">
                <ScanSearch size={16} aria-hidden="true" />
                <span>Artifact Atlas</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/glossary" className="quick-link">
                <Library size={16} aria-hidden="true" />
                <span>Glossary</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link to="/field-guide" className="quick-link">
                <Compass size={16} aria-hidden="true" />
                <span>Field Guide</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <p className="panel-note">
              <CalendarCheck size={13} aria-hidden="true" /> Daily new-card limit: {store.settings.dailyNewLimit} ·
              adjust in Settings.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
