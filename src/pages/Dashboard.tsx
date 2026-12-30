import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Compass,
  FlaskConical,
  Layers,
  Library,
  Mic,
  Play,
  ScanSearch,
  Sparkles,
  Target,
} from 'lucide-react';
import { cards, decisionChallenges, labs } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { InlineMarkdown } from '../components/Markdown';
import { buildReviewQueue, isConfident } from '../lib/progress';
import { isSolvedLab } from '../lib/readiness';
import { computeCompetenceMatrix } from '../lib/competence';
import { percent } from '../lib/ui';
import { ProgressBar } from '../components/ui';

const JOURNEY_STAGES = [
  { number: '01', title: 'How LiDAR sees the world', families: ['photon-to-point', 'optics-link-budget', 'ranging-principles'] },
  { number: '02', title: 'How measurements become a point cloud', families: ['point-cloud-anatomy', 'artifacts', 'calibration'] },
  { number: '03', title: 'How software processes the point cloud', families: ['preprocessing', 'representations-features', 'software-geometry'] },
  { number: '04', title: 'How perception understands objects', families: ['detection', 'segmentation-tracking', 'weather-interference'] },
  { number: '05', title: 'How the vehicle uses perception', families: ['adas-safety', 'system-design', 'sensor-health', 'software-runtime'] },
  { number: '06', title: 'How a senior engineer builds the system', families: ['software-runtime', 'software-assurance', 'engineering-leadership', 'interview'] },
];

const DIMENSION_SPECS: Record<string, { families: string[]; hardware?: boolean; ids?: string[] }> = {
  fundamentals: {
    families: ['photon-to-point', 'optics-link-budget', 'ranging-principles', 'emitters', 'detectors-electronics'],
    hardware: true,
  },
  pointcloud: { families: ['pointcloud', 'preprocessing', 'artifacts', 'weather-interference', 'representations-features'] },
  perception: { families: ['detection', 'segmentation-tracking'] },
  cpp: {
    families: ['software-geometry'],
    ids: ['rt-concurrency-zero-copy', 'rt-races-deadlocks', 'rt-api-interfaces', 'rt-frame-overrun', 'sw-cpp-performance'],
  },
  realtime: { families: ['software-runtime'], ids: ['sys-architecture-data-rate'] },
  'system-design': { families: ['system-design', 'adas-safety', 'calibration'] },
  safety: { families: ['adas-safety', 'software-assurance', 'sensor-health', 'calibration'] },
  seniority: { families: ['engineering-leadership', 'interview'] },
};

function cardsForDimension(id: string) {
  const spec = DIMENSION_SPECS[id];
  if (!spec) return cards;
  return cards.filter(
    (card) =>
      spec.families.includes(card.familyId) ||
      (spec.hardware && card.domain === 'hardware') ||
      (spec.ids?.includes(card.id) ?? false),
  );
}

function countRevealedDecisions(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem('lidarlab.decisions.v1');
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return 0;
    return Object.values(parsed as Record<string, unknown>).filter(
      (entry) => !!entry && typeof entry === 'object' && (entry as { revealed?: unknown }).revealed === true,
    ).length;
  } catch {
    return 0;
  }
}

function toneForPercent(value: number): 'accent' | 'teal' | 'amber' | 'green' {
  if (value >= 70) return 'green';
  if (value >= 40) return 'teal';
  if (value > 0) return 'accent';
  return 'amber';
}

export function Dashboard() {
  const { store } = useProgress();
  const now = useMemo(() => new Date(), []);
  const queue = useMemo(() => buildReviewQueue(cards, store, now), [store, now]);
  const competence = useMemo(() => computeCompetenceMatrix(cards, labs, store), [store]);
  const revealedDecisions = useMemo(() => countRevealedDecisions(), []);

  const studiedCards = cards.filter((card) => store.cards[card.id]);
  const solvedLabs = labs.filter((lab) => isSolvedLab(store.labs[lab.id]));
  const studiedPct = percent(studiedCards.length, cards.length);

  const nextAction = useMemo(() => {
    const dueEntries = cards
      .map((card) => ({ card, progress: store.cards[card.id] }))
      .filter(
        (entry): entry is { card: (typeof cards)[number]; progress: NonNullable<typeof entry.progress> } =>
          !!entry.progress && new Date(entry.progress.due).getTime() <= now.getTime(),
      )
      .sort((a, b) => new Date(a.progress.due).getTime() - new Date(b.progress.due).getTime());

    if (dueEntries.length > 0) {
      const count = dueEntries.length;
      return {
        card: dueEntries[0].card,
        reason: `${count} question${count === 1 ? '' : 's'} due`,
      };
    }

    const newCard = cards.find((card) => !store.cards[card.id]);
    if (newCard) {
      return {
        card: newCard,
        reason: (
          <>
            Next new question: <InlineMarkdown>{newCard.title}</InlineMarkdown>
          </>
        ),
      };
    }

    const weakest = [...competence].sort((a, b) => a.level - b.level)[0];
    const dimensionCards = cardsForDimension(weakest.id);
    const card =
      dimensionCards.find((item) => !isConfident(store.cards[item.id])) ?? dimensionCards[0] ?? cards[0];
    return {
      card,
      reason: `All caught up — strengthen ${weakest.label}`,
    };
  }, [store, now, competence]);

  const reason: ReactNode = nextAction.reason;

  return (
    <div className="dashboard">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> LiDARLab · senior LiDAR &amp; ADAS interview prep
          </p>
          <h1>
            LiDARLab
            <span>From understanding LiDAR to engineering production-ready ADAS systems</span>
          </h1>
          <p className="hero-description">
            Every question opens in a unified visual walkthrough with in-place self-grading. Study your next
            concept, practice labs, and test your reasoning against real engineering decisions.
          </p>
          <div className="hero-actions">
            <Link to={`/learn/${nextAction.card.id}`} className="btn btn-primary">
              <Play size={16} aria-hidden="true" />
              Continue preparing
            </Link>
            {studiedCards.length === 0 && (
              <Link to="/walkthrough/photon-to-point" className="btn btn-secondary">
                Start visual walkthrough
              </Link>
            )}
          </div>
          <div className="hero-notes">
            <span>
              <ArrowRight size={14} aria-hidden="true" /> {reason}
            </span>
            <span>
              <CheckCircle2 size={14} aria-hidden="true" /> 100% local — progress never leaves this browser
            </span>
          </div>
        </div>
        <div className="hero-side">
          <div
            className="hero-ring"
            style={{ '--pct': `${studiedPct * 3.6}deg` } as CSSProperties}
          >
            <div className="hero-ring-inner">
              <strong>{studiedPct}%</strong>
              <span>cards studied</span>
            </div>
          </div>
        </div>
      </section>

      <section className="stat-grid" aria-label="Progress summary">
        {[
          { label: 'Questions studied', tone: 'tone-accent', Icon: BookOpen, value: <>{studiedCards.length}<span> / {cards.length}</span></> },
          { label: 'Due today', tone: 'tone-amber', Icon: CalendarCheck, value: queue.dueReviews },
          { label: 'New seen today', tone: 'tone-teal', Icon: Brain, value: <>{queue.newIntroducedToday}<span> / {store.settings.dailyNewLimit}</span></> },
          { label: 'Labs solved', tone: 'tone-violet', Icon: FlaskConical, value: <>{solvedLabs.length}<span> / {labs.length}</span></> },
          { label: 'Mock sessions', tone: 'tone-accent', Icon: Mic, value: store.sessions.length },
          { label: 'Decisions revealed', tone: 'tone-teal', Icon: Compass, value: <>{revealedDecisions}<span> / {decisionChallenges.length}</span></> },
        ].map(({ label, tone, Icon, value }) => (
          <div className="stat-card" key={label}>
            <span className={`stat-icon ${tone}`}>
              <Icon size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="stat-label">{label}</p>
              <p className="stat-value">{value}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="panel competence-panel" aria-labelledby="dashboard-competence">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Evidence-based readiness</p>
            <h2 id="dashboard-competence">Eight dimensions · five demonstrated-competence levels</h2>
          </div>
          <Target size={18} className="muted" aria-hidden="true" />
        </div>
        <p className="panel-note">
          Reading a card counts only as Exposure. Understanding requires retained recall; Application requires a solved
          lab; Engineering judgment requires design/incident evidence; Ownership requires defending L3+ work in a
          full-loop mock.
        </p>
        <div className="competence-grid">
          {competence.map((item) => (
            <article className="competence-card" key={item.id}>
              <div className="competence-card-head">
                <strong>{item.label}</strong>
                <span className="competence-level-badge">
                  L{item.level} · {item.levelLabel}
                </span>
              </div>
              <p className="panel-note">{item.description}</p>
              <ProgressBar
                value={(item.level / 5) * 100}
                height={6}
                tone={item.level >= 4 ? 'green' : item.level >= 2 ? 'teal' : 'amber'}
              />
              <ul className="competence-evidence">
                <li>{item.evidence.exposure}</li>
                <li>{item.evidence.understanding}</li>
                <li>{item.evidence.application}</li>
                <li>{item.evidence.judgment}</li>
                <li>{item.evidence.ownership}</li>
              </ul>
              <p className="panel-note">
                <strong>Next:</strong> {item.nextStep}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="dashboard-journey">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Guided journey</p>
            <h2 id="dashboard-journey">Six stages from photons to production systems</h2>
          </div>
          <Link to="/journey" className="text-link">
            Open journey <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className="journey-stage-grid">
          {JOURNEY_STAGES.map((stage) => {
            const stageCards = cards.filter((card) => stage.families.includes(card.familyId));
            const studied = stageCards.filter((card) => store.cards[card.id]).length;
            const pct = percent(studied, stageCards.length);
            return (
              <Link key={stage.number} to="/journey" className="panel journey-stage">
                <span className="journey-stage-number">{stage.number}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3>{stage.title}</h3>
                  <ProgressBar value={pct} height={6} tone={toneForPercent(pct)} />
                  <p className="panel-note">
                    {studied} / {stageCards.length} cards studied
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="panel" aria-labelledby="dashboard-links">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Reference</p>
            <h2 id="dashboard-links">Jump back in</h2>
          </div>
          <Layers size={18} className="muted" aria-hidden="true" />
        </div>
        <div className="quick-links">
          {[
            { to: '/journey', label: 'Guided journey', Icon: Compass },
            { to: '/learn', label: 'Question bank', Icon: BookOpen },
            { to: '/mock', label: 'Mock interview', Icon: Mic },
            { to: '/decisions', label: 'Decision challenges', Icon: Target },
            { to: '/projects', label: 'Flagship projects', Icon: Layers },
            { to: '/labs', label: 'Practice labs', Icon: FlaskConical },
            { to: '/glossary', label: 'Glossary', Icon: Library },
            { to: '/atlas', label: 'Artifact atlas', Icon: ScanSearch },
          ].map(({ to, label, Icon }) => (
            <Link key={to} to={to} className="quick-link">
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
