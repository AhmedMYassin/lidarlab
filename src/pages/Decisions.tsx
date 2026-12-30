import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, PenTool, RotateCcw } from 'lucide-react';
import { decisionChallenges } from '../../content';
import { PageHeader } from '../components/ui';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import { ReferenceLinks, TermChips } from '../components/CardContent';

const STORAGE_KEY = 'lidarlab.decisions.v1';

interface DecisionEntry {
  option: string;
  reasoning: string;
  revealed: boolean;
}

function loadEntries(): Record<string, DecisionEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, DecisionEntry> = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (value && typeof value === 'object') {
        const entry = value as Record<string, unknown>;
        if (typeof entry.option === 'string' && typeof entry.reasoning === 'string') {
          out[id] = {
            option: entry.option,
            reasoning: entry.reasoning,
            revealed: entry.revealed === true,
          };
        }
      }
    }
    return out;
  } catch {
    return {};
  }
}

function saveEntries(entries: Record<string, DecisionEntry>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Local storage may be unavailable; state still works for this session.
  }
}

export function DecisionsPage() {
  const [entries, setEntries] = useState<Record<string, DecisionEntry>>(() => loadEntries());
  const [error, setError] = useState<Record<string, string>>({});
  const countRevealed = useMemo(
    () => Object.values(entries).filter((entry) => entry.revealed).length,
    [entries],
  );

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  const update = (id: string, patch: Partial<DecisionEntry>) => {
    setEntries((previous) => ({
      ...previous,
      [id]: {
        ...{ option: '', reasoning: '', revealed: false },
        ...(previous[id] ?? {}),
        ...patch,
      },
    }));
  };

  const reveal = (id: string) => {
    const entry = entries[id];
    if (!entry || !entry.option || entry.reasoning.trim().length < 20) {
      setError((previous) => ({
        ...previous,
        [id]: 'Choose an option and write at least a couple of sentences of reasoning before revealing.',
      }));
      return;
    }
    setError((previous) => ({ ...previous, [id]: '' }));
    update(id, { revealed: true });
  };

  return (
    <div className="decisions-page">
      <PageHeader
        eyebrow="Investigate · Engineering Decision Challenges"
        title="Commit to a decision, then defend your reasoning"
        description="Senior engineers are judged on choosing an approach under real constraints. For each challenge, choose a decision and write your reasoning first. Then reveal expected senior-level reasoning, trade-offs, and the evidence that would change the decision."
        actions={
          <span className="badge badge-soft">
            {countRevealed} / {decisionChallenges.length} revealed
          </span>
        }
      />
      <p className="panel-note decisions-intro">
        Saved locally in this browser under a separate key (`lidarlab.decisions.v1`) and never mixed with card
        scheduling. No answer is graded automatically—use the evidence list to challenge your own reasoning.
      </p>
      <div className="decision-list">
        {decisionChallenges.map((challenge) => {
          const entry = entries[challenge.id] ?? { option: '', reasoning: '', revealed: false };
          const revealed = entry.revealed;
          return (
            <article className="panel decision-card" key={challenge.id}>
              <div className="decision-head">
                <span className="journey-stage-number">{String(challenge.index).padStart(2, '0')}</span>
                <div>
                  <p className="eyebrow">Decision challenge {challenge.index}</p>
                  <h2>{challenge.title}</h2>
                  <p className="decision-scenario"><Markdown>{challenge.scenario}</Markdown></p>
                  <p><strong>Your task:</strong> <InlineMarkdown>{challenge.prompt}</InlineMarkdown></p>
                </div>
              </div>

              {!revealed ? (
                <div className="decision-work">
                  <div className="decision-options" role="group" aria-label={`Decision options for ${challenge.title}`}>
                    {challenge.decisionOptions.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={`decision-option${entry.option === option ? ' is-selected' : ''}`}
                        onClick={() => update(challenge.id, { option })}
                        aria-pressed={entry.option === option}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  <label className="decision-reason">
                    <span className="section-label">
                      <PenTool size={14} aria-hidden="true" /> Your reasoning
                    </span>
                    <textarea
                      value={entry.reasoning}
                      onChange={(event) => update(challenge.id, { reasoning: event.target.value })}
                      placeholder="What would you do first? What evidence would you gather? What trade-offs and downstream safety impact matter?"
                      rows={4}
                    />
                  </label>
                  {error[challenge.id] && <p className="decision-error">{error[challenge.id]}</p>}
                  <div className="decision-actions">
                    <button type="button" className="btn btn-primary" onClick={() => reveal(challenge.id)}>
                      <Eye size={16} aria-hidden="true" />
                      Commit decision &amp; reveal senior reasoning
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-small"
                      onClick={() => update(challenge.id, { option: '', reasoning: '', revealed: false })}
                    >
                      <RotateCcw size={14} aria-hidden="true" /> Reset
                    </button>
                  </div>
                </div>
              ) : (
                <div className="decision-reveal">
                  <div className="decision-committed">
                    <span className="section-label">Your committed decision</span>
                    <p><strong>{entry.option}</strong></p>
                    <p>{entry.reasoning}</p>
                  </div>
                  <section className="decision-answer">
                    <span className="section-label">
                      <Compass size={14} aria-hidden="true" /> Expected senior-level reasoning
                    </span>
                    <ul>
                      {challenge.expectedReasoning.map((item) => (
                        <li key={item}><Markdown>{item}</Markdown></li>
                      ))}
                    </ul>
                  </section>
                  <div className="decision-columns">
                    <section>
                      <h3>Alternative trade-offs</h3>
                      <ul>
                        {challenge.tradeoffs.map((item) => (
                          <li key={item}><Markdown>{item}</Markdown></li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3>What evidence would change the decision?</h3>
                      <ul>
                        {challenge.evidenceToChangeDecision.map((item) => (
                          <li key={item}><Markdown>{item}</Markdown></li>
                        ))}
                      </ul>
                    </section>
                  </div>
                  {challenge.terms && challenge.terms.length > 0 && <TermChips termIds={challenge.terms} />}
                  <ReferenceLinks references={challenge.references} />
                  <button
                    type="button"
                    className="btn btn-ghost btn-small"
                    onClick={() => update(challenge.id, { option: '', reasoning: '', revealed: false })}
                  >
                    <RotateCcw size={14} aria-hidden="true" /> Try again
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <section className="panel">
        <h2>Keep going</h2>
        <div className="journey-highlight-grid">
          <Link to="/projects" className="journey-highlight-card">
            <ArrowRight size={16} aria-hidden="true" />
            <strong>Flagship projects</strong>
            <span>Implement and measure the system in five hands-on builds.</span>
          </Link>
          <Link to="/labs" className="journey-highlight-card">
            <ArrowRight size={16} aria-hidden="true" />
            <strong>Practice labs</strong>
            <span>Calculation, diagnostic, C++ code, design, and incident labs.</span>
          </Link>
          <Link to="/mock" className="journey-highlight-card">
            <ArrowRight size={16} aria-hidden="true" />
            <strong>Mock interviews</strong>
            <span>Timed drills and full-loop competency assessment.</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
