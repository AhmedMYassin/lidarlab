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
  visualLessons,
} from '../../content';
import { PageHeader } from '../components/ui';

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
            <h2 id="journey-walkthroughs">Pick a lesson and see the mechanism</h2>
          </div>
          <Brain size={18} className="muted" aria-hidden="true" />
        </div>
        <ul className="journey-lesson-list" aria-label="Visual lessons">
          {visualLessons.map((lesson) => (
            <li key={lesson.id}>
              <Link to={`/walkthrough/${lesson.id}`} className="journey-lesson-item">
                <span className="visual-walkthrough-tag">
                  {familiesById.get(lesson.familyId)?.title ?? 'Concept family'}
                </span>
                <strong>{lesson.title}</strong>
                <span className="journey-lesson-blurb">{lesson.blurb}</span>
                <span className="visual-walkthrough-meta">
                  {lesson.steps.length} steps · {lesson.chapters.length} chapters
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="panel-note">
          Every visual topic follows the same learning pattern:{' '}
          {LEARNING_PATTERN.map(([title]) => title).join(' → ')}.
        </p>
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
