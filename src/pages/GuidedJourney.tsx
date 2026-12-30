import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Compass,
  FlaskConical,
  Gauge,
  Layers,
  Map as MapIcon,
  Mic,
  Play,
  Target,
} from 'lucide-react';
import {
  cards,
  decisionChallenges,
  familiesById,
  flagshipProjects,
  learningProfiles,
  phases,
  tracks,
  visualLessons,
} from '../../content';
import { useProgress } from '../context/ProgressContext';
import { computeCompetenceMatrix } from '../lib/competence';
import { labs } from '../../content';
import { PageHeader, ProgressBar } from '../components/ui';

const JOURNEY_STAGES = [
  {
    number: '01',
    title: 'How LiDAR sees the world',
    description:
      'Light emission, reflection, reception, time/phase measurement, and link-budget limits. Learn to explain what a point physically represents.',
    lessonId: 'photon-to-point',
    families: ['photon-to-point', 'optics-link-budget', 'ranging-principles'],
  },
  {
    number: '02',
    title: 'How measurements become a point cloud',
    description:
      'Coordinate frames, timestamps, calibration, deskewing, and point-cloud organization. See why a scan is a time span, not an instant.',
    lessonId: 'pipeline-to-adas',
    families: ['point-cloud-anatomy', 'artifacts', 'calibration'],
  },
  {
    number: '03',
    title: 'How software processes the point cloud',
    description:
      'Filtering, motion compensation, ground/non-ground segmentation, voxelization, clustering, and features under real-time constraints.',
    lessonId: 'pipeline-to-adas',
    families: ['preprocessing', 'representations-features', 'software-geometry'],
  },
  {
    number: '04',
    title: 'How perception understands objects',
    description:
      'Detection, 3D boxes, tracking, data association, uncertainty, and temporal consistency. Move from points to defensible object hypotheses.',
    lessonId: 'pipeline-to-adas',
    families: ['detection', 'segmentation-tracking', 'weather-interference'],
  },
  {
    number: '05',
    title: 'How the vehicle uses perception',
    description:
      'ADAS integration, sensor fusion, timing, safety, degraded operation, and validation evidence. Connect a perception failure to vehicle behaviour.',
    lessonId: 'pipeline-to-adas',
    families: ['adas-safety', 'system-design', 'sensor-health', 'software-runtime'],
  },
  {
    number: '06',
    title: 'How a senior engineer builds the system',
    description:
      'Architecture, modern C++, memory/concurrency, WCET, testing/debugging, and technical leadership. Defend design decisions end to end.',
    lessonId: 'pipeline-to-adas',
    families: ['software-runtime', 'software-assurance', 'engineering-leadership', 'interview'],
  },
];

const TRIAGE_PASS = [
  {
    title: 'What exactly do you see in the data?',
    body: 'Name the observation precisely — geometry, intensity, range offset, timing, echo count, or a missing return — and separate sensor facts from inference.',
  },
  {
    title: 'What is the simplest physical or numerical mechanism?',
    body: 'Walk the photon-to-point chain — emission, propagation, reflection, receiver, detector, timing, range computation, transforms — and ask which stage creates this exact signature.',
  },
  {
    title: 'What else would look the same?',
    body: 'List look-alikes before choosing a cause, such as blooming vs a thin object, multipath vs a real wall behind glass, or misalignment vs motion.',
  },
  {
    title: 'How can the sensor, software, or test separate them?',
    body: 'Pick discriminating evidence: multi-echo or waveform shape, intensity and spatial spread, temporal persistence, cross-sensor agreement, or targeted test patterns.',
  },
  {
    title: 'What is the conditioned number?',
    body: 'Quantify only with explicit assumptions — wavelength, pulse energy, aperture, reflectivity, range, background, target fill, and timing budget — with units and limits.',
  },
  {
    title: 'What does it mean for the system and the safety case?',
    body: 'Translate the mechanism into degraded-mode behaviour: latency, false-positive burden, availability, fallback, ODD monitoring, validation coverage, and the fix loop.',
  },
];

const LEARNING_PATTERN = [
  ['Problem', 'What engineering problem are we solving?'],
  ['Visual explanation', 'Show the mechanism on an interactive board.'],
  ['Technical depth', 'Math, code, and implementation details.'],
  ['Trade-offs', 'Alternatives, limits, and costs.'],
  ['Failure scenarios', 'What goes wrong and how you detect it.'],
  ['Interview challenge', 'Reason about a new scenario and commit to a decision.'],
  ['Knowledge check', 'Verify understanding before moving on.'],
];

export function GuidedJourney() {
  const { store } = useProgress();
  const [profileId, setProfileId] = useState(learningProfiles[0].id);
  const profile = learningProfiles.find((item) => item.id === profileId) ?? learningProfiles[0];
  const matrix = useMemo(() => computeCompetenceMatrix(cards, labs, store), [store]);
  const lessonById = useMemo(() => new Map(visualLessons.map((lesson) => [lesson.id, lesson])), []);

  return (
    <div className="journey-page">
      <PageHeader
        eyebrow="Learn · Guided engineering journey"
        title="From understanding LiDAR to engineering production-ready ADAS systems"
        description="Follow one continuous system: a vehicle receives LiDAR measurements, turns them into a point cloud, detects and tracks objects, and delivers bounded-latency, health-annotated information to ADAS. Every interview question opens in the visual walkthrough view; the guided family walkthroughs tie the concepts together."
        actions={
          <Link to="/walkthrough/photon-to-point" className="btn btn-primary">
            <Play size={16} aria-hidden="true" />
            Start with visual walkthroughs
          </Link>
        }
      />

      <section className="panel journey-continuous">
        <div className="panel-head">
          <div>
            <p className="eyebrow">The continuous scenario</p>
            <h2>One frame from photons to an ADAS decision</h2>
          </div>
          <Layers size={18} className="muted" aria-hidden="true" />
        </div>
        <p className="journey-pipeline">
          <strong>Raw measurements</strong> → <strong>timestamped point cloud</strong> →{' '}
          <strong>filtering / deskew / ground / representation</strong> →{' '}
          <strong>detection &amp; tracking</strong> → <strong>health + uncertainty + ADAS decision</strong>
        </p>
        <p className="panel-note">
          Every phase contributes one piece of this pipeline. The flagship walkthrough{' '}
          <Link to="/walkthrough/pipeline-to-adas" className="text-link">
            “One frame, one ADAS decision”
          </Link>{' '}
          ties the whole system together, including voxel-size trade-offs, frame-overrun behaviour, and degraded operation.
        </p>
        <div className="journey-mode-grid">
          <Link to="/journey" className="journey-mode-card is-primary">
            <BookOpen size={18} aria-hidden="true" />
            <strong>Learn</strong>
            <span>Guided visual walkthroughs and progressive explanations.</span>
          </Link>
          <Link to="/labs" className="journey-mode-card">
            <FlaskConical size={18} aria-hidden="true" />
            <strong>Practice</strong>
            <span>Calculation, diagnostic, C++ code, design, and incident labs.</span>
          </Link>
          <Link to="/decisions" className="journey-mode-card">
            <Compass size={18} aria-hidden="true" />
            <strong>Investigate</strong>
            <span>Artifacts, incidents, and engineering decision challenges.</span>
          </Link>
          <Link to="/mock" className="journey-mode-card">
            <Mic size={18} aria-hidden="true" />
            <strong>Interview</strong>
            <span>Mock loops, system design, and demonstrated competence.</span>
          </Link>
        </div>
      </section>

      <section className="panel" aria-labelledby="journey-walkthroughs">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Primary learning mode · visual walkthroughs</p>
            <h2 id="journey-walkthroughs">Learn the mechanism first, step by step</h2>
          </div>
          <Brain size={18} className="muted" aria-hidden="true" />
        </div>
        <div className="visual-walkthrough-grid">
          {visualLessons.map((lesson) => (
            <Link
              key={lesson.id}
              to={`/walkthrough/${lesson.id}`}
              className="visual-walkthrough-card"
            >
              <span className="visual-walkthrough-tag">
                {familiesById.get(lesson.familyId)?.title ?? 'Concept family'}
              </span>
              <strong>{lesson.title}</strong>
              <p>{lesson.blurb}</p>
              <span className="visual-walkthrough-meta">
                {lesson.steps.length} steps · {lesson.chapters.length} chapters
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <p className="panel-note">
          Every visual topic follows the same learning pattern:{' '}
          {LEARNING_PATTERN.map(([title]) => title).join(' → ')}.
        </p>
      </section>

      <section className="journey-stage-grid" aria-label="Six-stage learning journey">
        {JOURNEY_STAGES.map((stage) => {
          const lesson = lessonById.get(stage.lessonId);
          const phaseList = phases.filter((phase) =>
            stage.families.some((familyId) => familiesById.get(familyId)?.phase === phase.id),
          );
          return (
            <article className="panel journey-stage" key={stage.number}>
              <span className="journey-stage-number">{stage.number}</span>
              <div>
                <h3>{stage.title}</h3>
                <p>{stage.description}</p>
                <div className="tag-row">
                  {stage.families.map((familyId) => (
                    <Link key={familyId} to={`/learn?family=${familyId}`} className="tag">
                      #{familyId}
                    </Link>
                  ))}
                </div>
                <p className="panel-note">
                  {phaseList.length > 0 && `Phases: ${phaseList.map((phase) => phase.id).join(', ')} · `}
                  {lesson ? (
                    <Link to={`/walkthrough/${lesson.id}`} className="text-link">
                      Visual walkthrough →
                    </Link>
                  ) : (
                    <Link to="/learn" className="text-link">
                      Question bank →
                    </Link>
                  )}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="panel" aria-labelledby="journey-profile">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Adaptive preparation</p>
            <h2 id="journey-profile">Choose your preparation profile</h2>
          </div>
          <Target size={18} className="muted" aria-hidden="true" />
        </div>
        <div className="journey-profile-row">
          {learningProfiles.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`journey-profile-card${profileId === item.id ? ' is-active' : ''}`}
              onClick={() => setProfileId(item.id)}
              aria-pressed={profileId === item.id}
            >
              <strong>{item.name}</strong>
              <span>{item.audience}</span>
            </button>
          ))}
        </div>
        <div className="journey-profile-detail">
          <p>
            <strong>Learning emphasis:</strong> {profile.emphasis}
          </p>
          <p className="panel-note">
            <strong>Start here:</strong>{' '}
            {profile.startHere.map((to, index) => (
              <span key={to}>
                {index > 0 && ' · '}
                <Link to={to} className="text-link">{to}</Link>
              </span>
            ))}
          </p>
          <div className="tag-row">
            {profile.recommendedFamilies.map((familyId) => (
              <Link key={familyId} to={`/learn?family=${familyId}`} className="tag">
                #{familyId}
              </Link>
            ))}
          </div>
          <p className="panel-note">
            Recommended labs:{' '}
            {profile.recommendedLabs.map((labId, index) => {
              const lab = labs.find((item) => item.id === labId);
              if (!lab) return null;
              return (
                <span key={labId}>
                  {index > 0 && ', '}
                  <Link to={`/labs/${lab.kind}/${lab.id}`} className="text-link">
                    {lab.title}
                  </Link>
                </span>
              );
            })}
          </p>
          <p className="panel-note">
            Depth levels distinguish <strong>must know</strong>, <strong>should know</strong>, and{' '}
            <strong>advanced specialization</strong>: software-engineering depth is mandatory for the
            software-engineer track, while hardware physics is included to make informed architectural decisions.
          </p>
        </div>
      </section>

      <section className="panel" aria-labelledby="journey-track">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Outcome-driven roadmap</p>
            <h2 id="journey-track">10-week software-engineer interview track</h2>
          </div>
          <Compass size={18} className="muted" aria-hidden="true" />
        </div>
        {tracks.map((track) => (
          <div key={track.id}>
            <p className="panel-note">{track.description}</p>
            <div className="playbook-practice-grid">
              {track.weeks.map((week) => (
                <article className="playbook-practice-card" key={week.week}>
                  <span className="playbook-practice-icon">W{week.week}</span>
                  <div>
                    <strong>{week.title}</strong>
                    <p>{week.focus}</p>
                    <p className="panel-note">
                      <strong>Outcome:</strong> {week.outcome}
                      {week.hardwareOptional ? ` · ${week.hardwareOptional}` : ''}
                    </p>
                    <div className="tag-row">
                      {week.labs.map((labId) => {
                        const lab = labs.find((item) => item.id === labId);
                        return lab ? (
                          <Link key={labId} to={`/labs/${lab.kind}/${lab.id}`} className="tag">
                            {lab.title}
                          </Link>
                        ) : null;
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="panel" aria-labelledby="journey-flagship">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Flagship projects & decision challenges</p>
            <h2 id="journey-flagship">Connect the concepts in end-to-end engineering work</h2>
          </div>
          <Gauge size={18} className="muted" aria-hidden="true" />
        </div>
        <div className="journey-highlight-grid">
          <Link to="/projects" className="journey-highlight-card">
            <MapIcon size={18} aria-hidden="true" />
            <strong>{flagshipProjects.length} flagship projects</strong>
            <span>Pipeline, real-time module, calibration/sync, health monitoring, and system design.</span>
          </Link>
          <Link to="/decisions" className="journey-highlight-card">
            <Compass size={18} aria-hidden="true" />
            <strong>{decisionChallenges.length} decision challenges</strong>
            <span>Commit to a decision, explain reasoning, then compare expected senior reasoning and evidence.</span>
          </Link>
        </div>
      </section>

      <section className="panel" aria-labelledby="journey-competence">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Evidence-based readiness</p>
            <h2 id="journey-competence">Demonstrated competence, not cards completed</h2>
          </div>
          <Target size={18} className="muted" aria-hidden="true" />
        </div>
        <p className="panel-note">
          Reading a card counts only as Exposure. Understanding requires retained recall, Application requires a solved
          lab, Engineering judgment requires design/incident evidence, and Ownership requires defending a production
          design or failure-handling exercise in a full-loop mock.
        </p>
        <div className="competence-grid">
          {matrix.map((item) => (
            <article className="competence-card" key={item.id}>
              <div className="competence-card-head">
                <strong>{item.label}</strong>
                <span className="competence-level-badge">
                  L{item.level} · {item.levelLabel}
                </span>
              </div>
              <p className="panel-note">{item.description}</p>
              <ProgressBar value={(item.level / 5) * 100} height={6} tone={item.level >= 4 ? 'green' : item.level >= 2 ? 'teal' : 'amber'} />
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

      <section className="panel" aria-labelledby="journey-triage">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Field triage</p>
            <h2 id="journey-triage">How to attack any question — the diagnostic method</h2>
          </div>
          <Compass size={18} className="muted" aria-hidden="true" />
        </div>
        <ol className="journey-triage-list">
          {TRIAGE_PASS.map((step, index) => (
            <li key={step.title}>
              <span className="journey-triage-number">{index + 1}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
