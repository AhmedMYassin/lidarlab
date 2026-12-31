import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Map,
  ScanSearch,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { atlas, atlasById, cardsById, figuresById, glossaryById, labsById } from '../../content';
import type { AtlasEntry } from '../types';
import { FigureView, figureSrc } from '../components/Figure';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import { EmptyState, PageHeader, PhasePill } from '../components/ui';

function AtlasThumb({ entry }: { entry: AtlasEntry }) {
  const figure = figuresById.get(entry.figureId);
  if (!figure) return null;
  return (
    <div className="atlas-thumb">
      <img src={figureSrc(figure.id)} alt={figure.alt} loading="lazy" />
    </div>
  );
}

export function AtlasPage() {
  return (
    <div className="atlas-page">
      <PageHeader
        eyebrow="Reference"
        title="Artifact Atlas"
        description="12 field-observed LiDAR artifact classes. For each: the symptom you see in the point cloud, the physical or numerical mechanism, discriminating detection cues, sensor mitigations, software mitigations, and the concepts and labs that teach it."
        actions={
          <Link to="/labs/diagnostic" className="btn btn-secondary">
            <ScanSearch size={16} aria-hidden="true" />
            Diagnostic labs
          </Link>
        }
      />

      <div className="atlas-grid">
        {atlas.map((entry, index) => {
          const phenomenon = figuresById.get(entry.figureId);
          return (
            <Link key={entry.id} to={`/atlas/${entry.id}`} className="atlas-card">
              <AtlasThumb entry={entry} />
              <div className="atlas-card-body">
                <div className="atlas-card-top">
                  <span className="atlas-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="muted small">
                    {entry.cardIds.length} questions · {entry.labIds.length} {entry.labIds.length === 1 ? 'lab' : 'labs'}
                  </span>
                </div>
                <h2>{entry.name}</h2>
                {entry.aliases.length > 0 && (
                  <p className="atlas-aliases">{entry.aliases.join(' · ')}</p>
                )}
                <p className="atlas-symptom">{entry.symptom}</p>
                <div className="atlas-card-foot">
                  <span className="muted small">
                    <Map size={13} aria-hidden="true" /> {entry.terms.length} terms
                  </span>
                  {phenomenon && <span className="muted small">{entry.figureId}</span>}
                  <ArrowRight size={16} className="concept-card-arrow" aria-hidden="true" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function AtlasDetailPage() {
  const { entryId } = useParams<{ entryId: string }>();
  const entry = entryId ? atlasById.get(entryId) : undefined;

  if (!entry) {
    return (
      <EmptyState
        icon={<Map size={28} />}
        title="That atlas entry does not exist"
        action={
          <Link to="/atlas" className="btn btn-primary">
            Back to Artifact Atlas
          </Link>
        }
      >
        The artifact link may be outdated. Browse the 12 artifact classes from the atlas.
      </EmptyState>
    );
  }

  const index = atlas.findIndex((item) => item.id === entry.id);
  const previous = index > 0 ? atlas[index - 1] : undefined;
  const next = index < atlas.length - 1 ? atlas[index + 1] : undefined;
  const cards = entry.cardIds
    .map((id) => cardsById.get(id))
    .filter((card): card is NonNullable<typeof card> => !!card);
  const labItems = entry.labIds
    .map((id) => labsById.get(id))
    .filter((lab): lab is NonNullable<typeof lab> => !!lab);
  const terms = entry.terms
    .map((id) => glossaryById.get(id))
    .filter((term): term is NonNullable<typeof term> => !!term);

  return (
    <div className="atlas-page">
      <div className="study-nav">
        <Link to="/atlas" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Artifact Atlas
        </Link>
        <span className="study-nav-progress">
          Artifact {index + 1} of {atlas.length}
        </span>
      </div>

      <article className="study-card atlas-detail">
        <header className="study-head">
          <div className="card-meta-row">
            <span className="badge badge-type">Artifact atlas</span>
            <span className="badge badge-soft">#{String(index + 1).padStart(2, '0')}</span>
            <span className="badge badge-soft">
              <code>{entry.id}</code>
            </span>
          </div>
          <h1>{entry.name}</h1>
          {entry.aliases.length > 0 && (
            <p className="term-aliases">
              <span className="muted small">Also called</span> {entry.aliases.join(' · ')}
            </p>
          )}
        </header>

        <div className="study-body">
          <FigureView figureId={entry.figureId} />

          <section className="answer-section">
            <div className="section-label">What you see</div>
            <Markdown>{entry.symptom}</Markdown>
          </section>

          <section className="answer-section">
            <div className="section-label">Mechanism</div>
            <Markdown>{entry.mechanism}</Markdown>
          </section>

          <section className="answer-card atlas-section">
            <div className="section-label">
              <CheckCircle2 size={15} aria-hidden="true" />
              Detection cues
            </div>
            <ul className="check-list">
              {entry.detection.map((item) => (
                <li key={item}>
                  <InlineMarkdown>{item}</InlineMarkdown>
                </li>
              ))}
            </ul>
          </section>

          <div className="answer-columns">
            <section className="answer-card atlas-section">
              <div className="section-label">
                <ShieldCheck size={15} aria-hidden="true" />
                Sensor-side mitigations
              </div>
              <ul className="check-list">
                {entry.sensorMitigation.map((item) => (
                  <li key={item}>
                    <InlineMarkdown>{item}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </section>
            <section className="answer-card atlas-section">
              <div className="section-label">
                <Wrench size={15} aria-hidden="true" />
                Software-side mitigations
              </div>
              <ul className="check-list">
                {entry.softwareMitigation.map((item) => (
                  <li key={item}>
                    <InlineMarkdown>{item}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {terms.length > 0 && (
            <section className="term-section">
              <div className="section-label">Glossary terms</div>
              <div className="term-chips">
                {terms.map((term) => (
                  <Link key={term.id} to={`/glossary/${term.id}`} className="term-chip">
                    {term.term}
                    <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(cards.length > 0 || labItems.length > 0) && (
            <div className="atlas-practice-grid">
              {cards.length > 0 && (
                <section className="answer-card atlas-section">
                  <div className="section-label">
                    <BookOpen size={15} aria-hidden="true" />
                    Concepts that teach this artifact
                  </div>
                  <div className="term-card-list">
                    {cards.map((card) => (
                      <Link key={card.id} to={`/roadmap/${card.id}`} className="term-card-link">
                        <span>
                          <strong>
                            <InlineMarkdown>{card.title}</InlineMarkdown>
                          </strong>
                          <small>
                            <PhasePill phase={card.phase} /> · {card.type}
                          </small>
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
              {labItems.length > 0 && (
                <section className="answer-card atlas-section">
                  <div className="section-label">
                    <FlaskConical size={15} aria-hidden="true" />
                    Labs to practise it
                  </div>
                  <div className="term-card-list">
                    {labItems.map((lab) => (
                      <Link key={lab.id} to={`/labs/${lab.kind}/${lab.id}`} className="term-card-link">
                        <span>
                          <strong>
                            <InlineMarkdown>{lab.title}</InlineMarkdown>
                          </strong>
                          <small>
                            {lab.kind} lab · {lab.minutes} min · phase {lab.phase}
                          </small>
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          <div className="study-footer">
            <Link to="/atlas" className="btn btn-ghost">
              <ArrowLeft size={16} aria-hidden="true" />
              All artifacts
            </Link>
            <div className="study-footer-right">
              {previous && (
                <Link to={`/atlas/${previous.id}`} className="btn btn-secondary">
                  <ArrowLeft size={15} aria-hidden="true" />
                  {previous.name}
                </Link>
              )}
              {next && (
                <Link to={`/atlas/${next.id}`} className="btn btn-primary">
                  {next.name}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
          <p className="figure-credit atlas-credit">
            <ShieldCheck size={13} aria-hidden="true" /> Figure credit: LiDARLab — original work · CC BY 4.0
          </p>
        </div>
      </article>
    </div>
  );
}
