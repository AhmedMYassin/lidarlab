import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Library,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import { atlas, cardsById, glossary as glossaryList, glossaryById } from '../../content';
import { DOMAINS, DOMAIN_META } from '../lib/ui';
import type { Domain, Term } from '../types';
import { Markdown, InlineMarkdown } from '../components/Markdown';
import { DomainBadge, EmptyState, PageHeader } from '../components/ui';

function matchesQuery(term: Term, needle: string): boolean {
  if (!needle) return true;
  const haystack = [
    term.term,
    term.id,
    term.definition,
    ...(term.aliases ?? []),
    ...(term.related ?? []),
    term.formula ?? '',
    term.unit ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

export function GlossaryPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const domainParam = params.get('domain');
  const domain: Domain | 'all' =
    domainParam && (DOMAINS as string[]).includes(domainParam) ? (domainParam as Domain) : 'all';

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return glossaryList
      .filter((term) => domain === 'all' || term.domain === domain)
      .filter((term) => matchesQuery(term, needle))
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [domain, query]);

  const grouped = useMemo(() => {
    const map = new Map<Domain, Term[]>();
    for (const term of filtered) {
      map.set(term.domain, [...(map.get(term.domain) ?? []), term]);
    }
    return DOMAINS.filter((item) => map.has(item)).map((item) => ({
      domain: item,
      terms: map.get(item) ?? [],
    }));
  }, [filtered]);

  const domainCounts = useMemo(() => {
    const counts = new Map<Domain, number>();
    for (const term of glossaryList) counts.set(term.domain, (counts.get(term.domain) ?? 0) + 1);
    return counts;
  }, []);

  return (
    <div className="glossary-page">
      <PageHeader
        eyebrow="Reference"
        title="Glossary"
        description={`${glossaryList.length} canonical terms across hardware, point clouds, perception, systems, and cross-cutting topics. Each term ties back to the questions and atlas entries that use it.`}
      />

      <section className="filter-panel" aria-label="Filter glossary">
        <div className="search-field">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => update('q', event.target.value)}
            placeholder="Search terms, aliases, formulas, definitions…"
            aria-label="Search glossary"
          />
          {query && (
            <button
              type="button"
              className="clear-input"
              onClick={() => update('q', '')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-row">
          <div className="domain-filter" role="group" aria-label="Filter by domain">
            <button
              type="button"
              className={`chip${domain === 'all' ? ' active' : ''}`}
              onClick={() => update('domain', 'all')}
            >
              All domains · {glossaryList.length}
            </button>
            {DOMAINS.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip chip-domain-${item}${domain === item ? ' active' : ''}`}
                onClick={() => update('domain', item)}
                title={DOMAIN_META[item].description}
              >
                {DOMAIN_META[item].short} · {domainCounts.get(item) ?? 0}
              </button>
            ))}
          </div>
          <span className="muted small">
            {filtered.length} of {glossaryList.length} terms shown
          </span>
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Library size={28} />}
          title="No terms match"
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setParams({}, { replace: true })}
            >
              Clear filters
            </button>
          }
        >
          Try a shorter query, an alias, or clear the domain filter.
        </EmptyState>
      ) : (
        <div className="glossary-groups">
          {grouped.map(({ domain: groupDomain, terms }) => (
            <section key={groupDomain} className="glossary-group" aria-labelledby={`glossary-${groupDomain}`}>
              <div className="glossary-group-head">
                <DomainBadge domain={groupDomain} />
                <h2 id={`glossary-${groupDomain}`}>{DOMAIN_META[groupDomain].label}</h2>
                <span className="muted small">{terms.length} terms</span>
              </div>
              <div className="glossary-grid">
                {terms.map((term) => (
                  <Link key={term.id} to={`/glossary/${term.id}`} className="glossary-card">
                    <div className="glossary-card-top">
                      <h3>{term.term}</h3>
                      {term.unit && <span className="glossary-unit">{term.unit}</span>}
                    </div>
                    {term.aliases && term.aliases.length > 0 && (
                      <p className="glossary-aliases">also: {term.aliases.slice(0, 3).join(', ')}</p>
                    )}
                    <p className="glossary-def">{term.definition}</p>
                    <div className="glossary-card-foot">
                      {term.formula && (
                        <span className="glossary-formula-flag">
                          <Sigma size={12} aria-hidden="true" /> formula
                        </span>
                      )}
                      {term.cardIds && term.cardIds.length > 0 && (
                        <span className="muted small">
                          {term.cardIds.length} {term.cardIds.length === 1 ? 'question' : 'questions'}
                        </span>
                      )}
                      <ArrowRight size={14} className="concept-card-arrow" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export function TermDetailPage() {
  const { termId } = useParams<{ termId: string }>();
  const term = termId ? glossaryById.get(termId) : undefined;

  if (!term) {
    return (
      <EmptyState
        icon={<Library size={28} />}
        title="That term does not exist"
        action={
          <Link to="/glossary" className="btn btn-primary">
            Back to glossary
          </Link>
        }
      >
        The term link may be outdated. Search the glossary for the concept instead.
      </EmptyState>
    );
  }

  const linkedCards = (term.cardIds ?? [])
    .map((id) => cardsById.get(id))
    .filter((card): card is NonNullable<typeof card> => !!card);
  const related = (term.related ?? [])
    .map((id) => glossaryById.get(id))
    .filter((item): item is NonNullable<typeof item> => !!item);
  const linkedAtlas = atlas.filter((entry) => entry.terms.includes(term.id));

  return (
    <div className="term-page">
      <div className="study-nav">
        <Link to="/glossary" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Glossary
        </Link>
        <span className="study-nav-progress">{DOMAIN_META[term.domain].label}</span>
      </div>

      <article className="panel term-detail">
        <header className="term-head">
          <div className="card-meta-row">
            <DomainBadge domain={term.domain} />
            {term.unit && <span className="badge badge-soft">Unit: {term.unit}</span>}
            <span className="badge badge-soft">
              <code>{term.id}</code>
            </span>
          </div>
          <h1>{term.term}</h1>
          {term.aliases && term.aliases.length > 0 && (
            <p className="term-aliases">
              <span className="muted small">Also known as</span> {term.aliases.join(' · ')}
            </p>
          )}
        </header>

        <section className="term-definition">
          <div className="section-label">Definition</div>
          <Markdown>{term.definition}</Markdown>
        </section>

        {term.formula && (
          <section className="formula-block">
            <div className="section-label">
              <Sigma size={15} aria-hidden="true" />
              Relation
            </div>
            <div className="formula-card">
              <Markdown>{`$$${term.formula}$$`}</Markdown>
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="term-related">
            <div className="section-label">Related terms</div>
            <div className="term-chips">
              {related.map((item) => (
                <Link key={item.id} to={`/glossary/${item.id}`} className="term-chip">
                  {item.term}
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {term.references && term.references.length > 0 && (
          <section className="references">
            <div className="section-label">Sources</div>
            <div className="reference-links">
              {term.references.map((reference) => (
                <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer noopener">
                  {reference.label}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        )}

        {linkedCards.length > 0 && (
          <section className="term-cards">
            <div className="section-label">
              <BookOpen size={15} aria-hidden="true" />
              Concepts that use this term
            </div>
            <div className="term-card-list">
              {linkedCards.map((card) => (
                <Link key={card.id} to={`/roadmap/${card.id}`} className="term-card-link">
                  <span>
                    <strong>
                      <InlineMarkdown>{card.title}</InlineMarkdown>
                    </strong>
                    <small>
                      Phase {card.phase} · {card.type}
                    </small>
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {linkedAtlas.length > 0 && (
          <section className="term-atlas">
            <div className="section-label">Artifact Atlas entries using this term</div>
            <div className="term-chips">
              {linkedAtlas.map((entry) => (
                <Link key={entry.id} to={`/atlas/${entry.id}`} className="term-chip">
                  {entry.name}
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="study-footer">
          <Link to="/glossary" className="btn btn-ghost">
            <ArrowLeft size={16} aria-hidden="true" />
            All terms
          </Link>
          <div className="study-footer-right">
            <Link to="/atlas" className="btn btn-secondary">
              Artifact Atlas
            </Link>
            <Link to="/roadmap" className="btn btn-primary">
              Browse concepts
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
