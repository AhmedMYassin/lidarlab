import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Circle,
  FlaskConical,
  Layers,
  Target,
} from 'lucide-react';
import {
  cards,
  familiesById,
  labsById,
  learningProfiles,
  tracks,
} from '../../content';
import { useProgress } from '../context/ProgressContext';
import { isSolvedLab } from '../lib/readiness';
import { PageHeader, ProgressBar } from '../components/ui';

const PROFILE_KEY = 'lidarlab.profile.v1';
const WEEKS_KEY = 'lidarlab.track.weeks.v1';

function loadString(key: string): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function loadWeeks(): Set<number> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(WEEKS_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is number => Number.isInteger(item)));
  } catch {
    return new Set();
  }
}

export function StudyPlanPage() {
  const { store } = useProgress();
  const track = tracks[0];
  const [profileId, setProfileId] = useState(() => loadString(PROFILE_KEY) || learningProfiles[0].id);
  const [completedWeeks, setCompletedWeeks] = useState<Set<number>>(() => loadWeeks());

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_KEY, profileId);
    } catch {
      // Storage may be unavailable; selection still works in this session.
    }
  }, [profileId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WEEKS_KEY, JSON.stringify([...completedWeeks].sort((a, b) => a - b)));
    } catch {
      // Storage may be unavailable; checkboxes still work in this session.
    }
  }, [completedWeeks]);

  const profile = learningProfiles.find((item) => item.id === profileId) ?? learningProfiles[0];

  const toggleWeek = (week: number) => {
    setCompletedWeeks((previous) => {
      const next = new Set(previous);
      if (next.has(week)) next.delete(week);
      else next.add(week);
      return next;
    });
  };

  const trackProgress = useMemo(() => {
    if (!track) return { cardsStudied: 0, cardsTotal: 0, labsSolved: 0, labsTotal: 0, pct: 0 };
    const trackFamilyIds = new Set(track.weeks.flatMap((week) => week.families));
    const trackCardIds = new Set(
      cards.filter((card) => trackFamilyIds.has(card.familyId)).map((card) => card.id),
    );
    const trackLabIds = new Set(track.weeks.flatMap((week) => week.labs));
    const cardsStudied = [...trackCardIds].filter((id) => store.cards[id]).length;
    const labsSolved = [...trackLabIds].filter((id) => isSolvedLab(store.labs[id])).length;
    const completed = Math.min(track.weeks.length, completedWeeks.size);
    const pct = track.weeks.length > 0 ? Math.round((completed / track.weeks.length) * 100) : 0;
    return {
      cardsStudied,
      cardsTotal: trackCardIds.size,
      labsSolved,
      labsTotal: trackLabIds.size,
      pct,
    };
  }, [track, store, completedWeeks]);

  if (!track) return null;

  return (
    <div className="study-plan-page">
      <PageHeader
        eyebrow="Study plan"
        title="Follow the 10-week software-engineer track"
        description="Choose a preparation profile for recommendations, then work the weekly outcome-driven track. Family and lab links open the merged visual question and practice views."
        actions={
          <Link to="/roadmap" className="btn btn-secondary">
            <BookOpen size={16} aria-hidden="true" />
            Open roadmap
          </Link>
        }
      />

      <section className="panel study-plan-summary">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Track progress</p>
            <h2>{track.name}</h2>
            <p className="panel-note">{track.description}</p>
          </div>
          <span className="badge badge-soft">
            {completedWeeks.size} / {track.weeks.length} weeks marked complete
          </span>
        </div>
        <div className="study-plan-stats">
          <div>
            <strong>{trackProgress.cardsStudied} / {trackProgress.cardsTotal}</strong>
            <span>questions studied in track families</span>
          </div>
          <div>
            <strong>{trackProgress.labsSolved} / {trackProgress.labsTotal}</strong>
            <span>track labs solved</span>
          </div>
          <div>
            <strong>{trackProgress.pct}%</strong>
            <span>weekly milestones checked</span>
          </div>
        </div>
        <ProgressBar value={trackProgress.pct} tone="teal" height={7} />
      </section>

      <section className="panel" aria-labelledby="profile-heading">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Preparation profile</p>
            <h2 id="profile-heading">Choose your starting point</h2>
          </div>
          <Target size={18} className="muted" aria-hidden="true" />
        </div>
        <div className="study-plan-profile-grid" role="group" aria-label="Preparation profile">
          {learningProfiles.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`study-plan-profile${item.id === profile.id ? ' is-active' : ''}`}
              aria-pressed={item.id === profile.id}
              onClick={() => setProfileId(item.id)}
            >
              <strong>{item.name}</strong>
              <span>{item.audience}</span>
            </button>
          ))}
        </div>
        <div className="study-plan-profile-detail">
          <p>
            <strong>Emphasis:</strong> {profile.emphasis}
          </p>
          <div className="study-plan-link-row">
            {profile.startHere.map((to, index) => (
              <Link key={to} to={to} className="btn btn-secondary btn-small">
                {index === 0 ? 'Start here' : 'Start here'} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ))}
          </div>
          <div className="study-plan-link-groups">
            <div>
              <span className="section-label">Recommended families</span>
              <div className="term-chips">
                {profile.recommendedFamilies.map((familyId) => {
                  const family = familiesById.get(familyId);
                  return family ? (
                    <Link key={familyId} to={`/roadmap?family=${familyId}`} className="term-chip">
                      {family.title} <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
            <div>
              <span className="section-label">Recommended labs</span>
              <div className="term-chips">
                {profile.recommendedLabs.map((labId) => {
                  const lab = labsById.get(labId);
                  return lab ? (
                    <Link key={labId} to={`/labs/${lab.kind}/${lab.id}`} className="term-chip">
                      {lab.title} <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="study-plan-weeks" aria-label="Weekly syllabus">
        {track.weeks.map((week) => {
          const complete = completedWeeks.has(week.week);
          return (
            <article key={week.week} className={`panel study-plan-week${complete ? ' is-complete' : ''}`}>
              <header className="study-plan-week-head">
                <button
                  type="button"
                  className="study-plan-week-check"
                  onClick={() => toggleWeek(week.week)}
                  aria-pressed={complete}
                  aria-label={`Mark week ${week.week} ${complete ? 'incomplete' : 'complete'}`}
                >
                  {complete ? <CheckCircle2 size={22} aria-hidden="true" /> : <Circle size={22} aria-hidden="true" />}
                </button>
                <div>
                  <p className="eyebrow">
                    <CalendarRange size={13} aria-hidden="true" /> Week {week.week}
                  </p>
                  <h2>{week.title}</h2>
                </div>
              </header>
              <p className="study-plan-focus">{week.focus}</p>
              <p className="study-plan-outcome">
                <strong>Outcome:</strong> {week.outcome}
              </p>
              <div className="study-plan-week-links">
                <div>
                  <span className="section-label">
                    <BookOpen size={13} aria-hidden="true" /> Question families
                  </span>
                  <div className="term-chips">
                    {week.families.map((familyId) => {
                      const family = familiesById.get(familyId);
                      return family ? (
                        <Link key={familyId} to={`/roadmap?family=${familyId}`} className="term-chip">
                          {family.title} <ArrowRight size={12} aria-hidden="true" />
                        </Link>
                      ) : null;
                    })}
                  </div>
                </div>
                <div>
                  <span className="section-label">
                    <FlaskConical size={13} aria-hidden="true" /> Labs
                  </span>
                  <div className="term-chips">
                    {week.labs.map((labId) => {
                      const lab = labsById.get(labId);
                      return lab ? (
                        <Link key={labId} to={`/labs/${lab.kind}/${lab.id}`} className="term-chip">
                          {lab.title} <ArrowRight size={12} aria-hidden="true" />
                        </Link>
                      ) : null;
                    })}
                  </div>
                </div>
                {week.links && week.links.length > 0 && (
                  <div>
                    <span className="section-label">
                      <Layers size={13} aria-hidden="true" /> Milestones
                    </span>
                    <div className="term-chips">
                      {week.links.map((link) => (
                        <Link key={link.to} to={link.to} className="term-chip">
                          {link.label} <ArrowRight size={12} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {week.hardwareOptional && (
                <p className="study-plan-optional">{week.hardwareOptional}</p>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
