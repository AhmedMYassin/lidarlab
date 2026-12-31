import { Link } from 'react-router-dom';
import { ArrowRight, FlaskConical, Layers } from 'lucide-react';
import { flagshipProjects, labs } from '../../content';
import { PageHeader } from '../components/ui';
import { Markdown } from '../components/Markdown';
import { FigureView } from '../components/Figure';
import { ReferenceLinks } from '../components/CardContent';

export function ProjectsPage() {
  return (
    <div className="projects-page">
      <PageHeader
        eyebrow="Flagship projects"
        title="Build and defend the full LiDAR system"
        description="Five end-to-end projects turn the visuals, questions, and labs into practical engineering work. Synthetic datasets and recorded/replayed point clouds are sufficient—no physical LiDAR hardware is required."
        actions={
          <Link to="/roadmap" className="btn btn-secondary">
            <Layers size={16} aria-hidden="true" />
            Roadmap
          </Link>
        }
      />
      <div className="project-stack">
        {flagshipProjects.map((project) => (
          <article className="panel project-card" key={project.id}>
            <div className="project-head">
              <span className="journey-stage-number">{String(project.index).padStart(2, '0')}</span>
              <div>
                <p className="eyebrow">Flagship project {project.index}</p>
                <h2>{project.title}</h2>
                <p className="project-problem">{project.problem}</p>
              </div>
            </div>
            <div className="project-layout">
              <div className="project-main">
                <section>
                  <h3>Requirements</h3>
                  <ul>
                    {project.requirements.map((item) => (
                      <li key={item}><Markdown>{item}</Markdown></li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3>Assumptions &amp; constraints</h3>
                  <ul>
                    {project.constraints.map((item) => (
                      <li key={item}><Markdown>{item}</Markdown></li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3>Implementation exercise</h3>
                  <p>{project.implementation}</p>
                  {project.labs.length > 0 && (
                    <div className="tag-row">
                      {project.labs.map((labId) => {
                        const lab = labs.find((item) => item.id === labId);
                        return lab ? (
                          <Link key={labId} to={`/labs/${lab.kind}/${lab.id}`} className="tag">
                            <FlaskConical size={12} aria-hidden="true" /> {lab.title}
                          </Link>
                        ) : null;
                      })}
                    </div>
                  )}
                </section>
                <section>
                  <h3>Tests</h3>
                  <ul>
                    {project.tests.map((item) => (
                      <li key={item}><Markdown>{item}</Markdown></li>
                    ))}
                  </ul>
                </section>
              </div>
              <aside className="project-side">
                <FigureView figureId={project.architectureFigureId} />
                <section>
                  <h3>Performance measurements</h3>
                  <ul>
                    {project.performanceMetrics.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3>Failure scenarios</h3>
                  <ul>
                    {project.failureScenarios.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3>Senior-level interview questions</h3>
                  <ul>
                    {project.interviewQuestions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3>Related questions</h3>
                  <div className="tag-row">
                    {project.cards.map((cardId) => (
                      <Link key={cardId} to={`/roadmap/${cardId}`} className="tag">
                        <ArrowRight size={12} aria-hidden="true" /> {cardId}
                      </Link>
                    ))}
                  </div>
                </section>
                <ReferenceLinks references={project.references} />
              </aside>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
