import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, ExternalLink, GitBranch, ListChecks, Sigma } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Card } from '../types';
import { glossaryById } from '../../content';
import { CodeBlock } from './CodeBlock';
import { FigureGallery, FigureView } from './Figure';
import { InlineMarkdown, Markdown } from './Markdown';
import { RubricChecklist } from './AnswerCapture';

export function CardPrompt({
  card,
  showTitle = true,
}: {
  card: Pick<Card, 'title' | 'problem' | 'question' | 'code' | 'promptFigure' | 'datasheet'>;
  showTitle?: boolean;
}) {
  return (
    <div className="prompt-block">
      {showTitle && (
        <h2 className="prompt-title">
          <InlineMarkdown>{card.title}</InlineMarkdown>
        </h2>
      )}
      <section className="problem-brief" aria-label="Problem and question">
        {card.problem && (
          <Markdown className="problem-markdown">{card.problem}</Markdown>
        )}
        <div className="question-block">
          <div className="section-label">Question</div>
          <Markdown className="question-markdown">{card.question}</Markdown>
        </div>
      </section>
      {card.promptFigure && (
        <div className="prompt-figure">
          <FigureView figureId={card.promptFigure} />
        </div>
      )}
      {card.datasheet && (
        <section className="datasheet-block" aria-label="Datasheet context">
          <div className="section-label">Datasheet context</div>
          <Markdown className="datasheet-markdown">{card.datasheet}</Markdown>
        </section>
      )}
      {card.code && <CodeBlock code={card.code} />}
    </div>
  );
}

export function TermChips({ termIds, label = 'Glossary terms' }: { termIds: string[]; label?: string }) {
  const terms = termIds.map((id) => glossaryById.get(id)).filter((term): term is NonNullable<typeof term> => !!term);
  if (terms.length === 0) return null;
  return (
    <section className="term-section" aria-label={label}>
      <div className="section-label">{label}</div>
      <div className="term-chips">
        {terms.map((term) => (
          <Link key={term.id} to={`/glossary/${term.id}`} className="term-chip">
            {term.term}
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ReferenceLinks({ references }: { references?: Card['references'] }) {
  if (!references || references.length === 0) return null;
  return (
    <section className="references">
      <div className="section-label">Sources & further reading</div>
      <div className="reference-links">
        {references.map((reference) => (
          <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer noopener">
            {reference.label}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}

export function CardAnswer({
  card,
  showRubric = true,
  showTerms = true,
  showFollowUps = true,
  showReferences = true,
  showFigures = true,
  answerText,
  fullAnswer,
  visual,
  reveal = false,
  revealLabel = 'Reveal answer',
}: {
  card: Card;
  showRubric?: boolean;
  showTerms?: boolean;
  showFollowUps?: boolean;
  showReferences?: boolean;
  showFigures?: boolean;
  answerText?: string;
  fullAnswer?: string;
  visual?: ReactNode;
  reveal?: boolean;
  revealLabel?: string;
}) {
  const figureIds = [...card.figures];
  const primaryAnswer = answerText ?? card.answer;
  const hasMoreDetail =
    !!fullAnswer && fullAnswer.trim() !== primaryAnswer.trim();
  const [revealed, setRevealed] = useState(!reveal);

  useEffect(() => {
    setRevealed(!reveal);
  }, [card.id, reveal]);

  const answerSection =
    reveal && !revealed ? (
      <section className="answer-section answer-reveal">
        <div className="section-label">
          <BookOpen size={15} aria-hidden="true" />
          Answer
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>
          {revealLabel}
        </button>
      </section>
    ) : (
      <section className="answer-section">
        <div className="section-label">
          <BookOpen size={15} aria-hidden="true" />
          Answer
        </div>
        <Markdown>{primaryAnswer}</Markdown>
        {(hasMoreDetail || visual) && (
          <div className="answer-detail">
            {hasMoreDetail && (
              <>
                <div className="section-label answer-detail-label">Detailed answer</div>
                <Markdown>{fullAnswer}</Markdown>
              </>
            )}
            {visual && <div className="answer-detail-visual">{visual}</div>}
          </div>
        )}
      </section>
    );

  return (
    <div className="answer-block">
      {answerSection}

      {card.formula && (
        <section className="formula-block">
          <div className="section-label">
            <Sigma size={15} aria-hidden="true" />
            Key relation
          </div>
          <div className="formula-card">
            <Markdown>{`$$${card.formula}$$`}</Markdown>
          </div>
        </section>
      )}

      {showFigures && figureIds.length > 0 && (
        <section className="answer-figures" aria-label="Figures for this concept">
          <div className="section-label">Figures</div>
          <FigureGallery figureIds={figureIds} />
        </section>
      )}

      {card.solutions && card.solutions.length > 0 && (
        <section className="solutions-block">
          <div className="section-label">
            <GitBranch size={15} aria-hidden="true" />
            Ways to implement it
          </div>
          <div className="solutions-grid">
            {card.solutions.map((solution) => (
              <article className="solution-card" key={solution.approach}>
                <h4>
                  <InlineMarkdown>{solution.approach}</InlineMarkdown>
                </h4>
                <dl>
                  <div>
                    <dt>Use when</dt>
                    <dd>
                      <InlineMarkdown>{solution.useWhen}</InlineMarkdown>
                    </dd>
                  </div>
                  <div>
                    <dt>Trade-off</dt>
                    <dd>
                      <InlineMarkdown>{solution.tradeoff}</InlineMarkdown>
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      )}

      {showTerms && <TermChips termIds={card.terms} />}

      {showRubric && (
        <RubricChecklist
          rubric={card.rubric}
          staffSignal={card.staffSignal}
          levelSignals={card.levelSignals}
          standard={card.standard}
        />
      )}

      {(card.checklist?.length || (showFollowUps && card.followUps?.length)) && (
        <div className="answer-columns">
          {card.checklist && card.checklist.length > 0 && (
            <section className="answer-card">
              <div className="section-label">
                <ListChecks size={15} aria-hidden="true" />
                Review checklist
              </div>
              <ul className="check-list">
                {card.checklist.map((item) => (
                  <li key={item}>
                    <InlineMarkdown>{item}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {showFollowUps && card.followUps && card.followUps.length > 0 && (
            <section className="answer-card answer-followups">
              <div className="section-label">
                <ArrowRight size={15} aria-hidden="true" />
                Follow-up questions
              </div>
              <ul className="followup-list">
                {card.followUps.map((item) => (
                  <li key={item}>
                    <InlineMarkdown>{item}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {showReferences && <ReferenceLinks references={card.references} />}
    </div>
  );
}
