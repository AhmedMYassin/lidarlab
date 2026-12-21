import { useEffect, useState } from 'react';
import { Image as ImageIcon, ShieldCheck, X } from 'lucide-react';
import { figuresById } from '../../content';
import type { Figure } from '../types';

/** Resolve a registered figure id against Vite's configured base URL. */
export function figureSrc(id: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  return `${base}/figures/${id}.svg`;
}

/**
 * Renders an original LiDARLab figure with caption, credit, and license.
 * Clicking opens an accessible lightbox with the full-size drawing.
 */
export function FigureView({
  figureId,
  compact = false,
}: {
  figureId: string;
  compact?: boolean;
}) {
  const figure: Figure | undefined = figuresById.get(figureId);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!figure) {
    return (
      <div className="figure-missing">
        <ImageIcon size={16} aria-hidden="true" />
        Figure <code>{figureId}</code> is not registered.
      </div>
    );
  }

  return (
    <figure className={`figure-card${compact ? ' figure-compact' : ''}`}>
      <button
        type="button"
        className="figure-media"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge figure: ${figure.caption}`}
      >
        <img src={figureSrc(figure.id)} alt={figure.alt} loading="lazy" />
        <span className="figure-zoom" aria-hidden="true">
          <ImageIcon size={14} /> Enlarge
        </span>
      </button>
      <figcaption>
        <p className="figure-caption">{figure.caption}</p>
        <p className="figure-credit">
          <ShieldCheck size={13} aria-hidden="true" />
          {figure.credit} · {figure.license}
          <span className="figure-id">#{figure.id}</span>
        </p>
      </figcaption>

      {open && (
        <div
          className="figure-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={figure.caption}
          onClick={() => setOpen(false)}
        >
          <div className="figure-lightbox-inner" onClick={(event) => event.stopPropagation()}>
            <div className="figure-lightbox-bar">
              <span>
                <strong>{figure.id}</strong> · {figure.credit} · {figure.license}
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Close figure"
              >
                <X size={20} />
              </button>
            </div>
            <img src={figureSrc(figure.id)} alt={figure.alt} />
            <p className="figure-lightbox-caption">{figure.caption}</p>
          </div>
        </div>
      )}
    </figure>
  );
}

export function FigureGallery({ figureIds }: { figureIds: string[] }) {
  const ids = Array.from(new Set(figureIds));
  if (ids.length === 0) return null;
  return (
    <div className="figure-gallery">
      {ids.map((id) => (
        <FigureView key={id} figureId={id} />
      ))}
    </div>
  );
}
