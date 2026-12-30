import { useMemo } from 'react';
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
} from 'lucide-react';
import {
  decisionChallenges,
  familiesById,
  flagshipProjects,
  phases,
  visualLessons,
} from '../../content';
import { PageHeader } from '../components/ui';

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
  const lessonById = useMemo(() => new Map(visualLessons.map((lesson) => [lesson.id, lesson])), []);

  return (
    <div className="journey-page">
      <PageHeader
        eyebrow="Learn · Guided engineering journey"
        title="From understanding LiDAR to engineering production-ready ADAS systems"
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
                      Questions →
                    </Link>
                  )}
                </p>
              </div>
            </article>
          );
        })}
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

    </div>
  );
}
