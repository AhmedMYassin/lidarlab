import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, RotateCcw, ShieldCheck, X, ZoomIn, ZoomOut } from 'lucide-react';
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


const FIGURE_COLOR_MAP: Record<string, string> = {
  '#070c12': 'var(--bg)',
  '#0e1721': 'var(--surface)',
  '#13202c': 'var(--surface-2)',
  '#223443': 'var(--border)',
  '#31495d': 'var(--border-strong)',
  '#e2edf5': 'var(--text)',
  '#9fb3c4': 'var(--muted)',
  '#7a90a3': 'var(--faint)',
  '#2dd4bf': 'var(--accent)',
  '#5eead4': 'var(--green)',
  '#f0b35a': 'var(--amber)',
  '#60a5fa': 'var(--sky)',
  '#a78bfa': 'var(--violet)',
  '#fb7185': 'var(--red)',
  '#0c0c0b': 'var(--bg)',
  '#111110': 'var(--bg-elevated)',
  '#131312': 'var(--surface)',
  '#1a1a18': 'var(--surface-2)',
  '#171715': 'var(--surface-2)',
  '#262624': 'var(--border)',
  '#3a3a35': 'var(--border-strong)',
  '#4a4a44': 'var(--border-strong)',
  '#3f3f3a': 'var(--border-strong)',
  '#3f4b55': 'var(--border-strong)',
  '#d9d7d2': 'var(--text)',
  '#a3a19a': 'var(--muted)',
  '#8a8881': 'var(--faint)',
  '#f4512c': 'var(--accent)',
  '#e46b45': 'var(--accent-strong)',
  '#ffb199': 'var(--accent-ink)',
  '#e6b45f': 'var(--amber)',
  '#ff8c85': 'var(--red)',
  '#8eb8f0': 'var(--sky)',
  '#b3a3e8': 'var(--violet)',
  '#8fd08a': 'var(--green)',
  '#e58aa8': 'var(--ph-10)',
  '#8a6a3c': 'var(--amber)',
  '#5b4d8f': 'var(--violet)',
};

function recolorSvg(markup: string): string {
  return markup.replace(/#[0-9a-fA-F]{6}/g, (hex) => FIGURE_COLOR_MAP[hex.toLowerCase()] ?? hex);
}

interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

function parseViewBox(value: string): ViewBox {
  const [x, y, w, h] = value.split(/[\s,]+/).map(Number);
  if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) {
    return { x: 0, y: 0, w: 960, h: 560 };
  }
  return { x, y, w, h };
}

export function InteractiveFigure({ figureId }: { figureId: string }) {
  const figure: Figure | undefined = figuresById.get(figureId);
  const canvasRef = useRef<HTMLDivElement>(null);
  const viewBoxRef = useRef<ViewBox>({ x: 0, y: 0, w: 960, h: 560 });
  const baseRef = useRef<ViewBox>({ x: 0, y: 0, w: 960, h: 560 });
  const dragRef = useRef<{ px: number; py: number; box: ViewBox } | null>(null);
  const [svg, setSvg] = useState('');
  const [viewBox, setViewBoxState] = useState<ViewBox>({ x: 0, y: 0, w: 960, h: 560 });

  const setViewBox = (box: ViewBox) => {
    viewBoxRef.current = box;
    setViewBoxState(box);
  };

  useEffect(() => {
    let cancelled = false;
    setSvg('');
    fetch(figureSrc(figureId))
      .then((response) => response.text())
      .then((text) => {
        if (cancelled) return;
        const recolored = recolorSvg(text);
        const doc = new DOMParser().parseFromString(recolored, 'image/svg+xml');
        const parsed = parseViewBox(doc.documentElement.getAttribute('viewBox') ?? '0 0 960 560');
        baseRef.current = parsed;
        setViewBox(parsed);
        setSvg(recolored);
      })
      .catch(() => {
        if (!cancelled) setSvg('');
      });
    return () => {
      cancelled = true;
    };
  }, [figureId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !svg) return;
    const svgEl = canvas.querySelector('svg');
    if (!svgEl) return;
    svgEl.setAttribute('width', '100%');
    svgEl.setAttribute('height', '100%');
    const texts = Array.from(svgEl.querySelectorAll('text'));
    const handlers: { el: SVGTextElement; handler: () => void }[] = [];
    for (const text of texts) {
      if (!text.textContent?.trim()) continue;
      text.classList.add('interactive-figure-label');
      const handler = () => {
        try {
          const box = text.getBBox();
          const base = baseRef.current;
          const w = Math.max(box.width + 140, base.w * 0.32);
          const h = Math.max(box.height + 140, base.h * 0.32);
          const cx = box.x + box.width / 2;
          const cy = box.y + box.height / 2;
          setViewBox({ x: cx - w / 2, y: cy - h / 2, w, h });
        } catch {
          // getBBox can fail before layout; ignore the focus request.
        }
      };
      text.addEventListener('click', handler);
      handlers.push({ el: text, handler });
    }
    return () => {
      for (const { el, handler } of handlers) el.removeEventListener('click', handler);
    };
  }, [svg]);

  if (!figure) {
    return (
      <div className="figure-missing">
        <ImageIcon size={16} aria-hidden="true" />
        Figure <code>{figureId}</code> is not registered.
      </div>
    );
  }

  const zoom = (factor: number) => {
    const current = viewBoxRef.current;
    const base = baseRef.current;
    const nextW = Math.min(Math.max(current.w * factor, base.w * 0.22), base.w * 1.1);
    const nextH = nextW * (current.h / current.w);
    const cx = current.x + current.w / 2;
    const cy = current.y + current.h / 2;
    setViewBox({ x: cx - nextW / 2, y: cy - nextH / 2, w: nextW, h: nextH });
  };

  const reset = () => setViewBox(baseRef.current);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('text')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { px: event.clientX, py: event.clientY, box: viewBoxRef.current };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dx = ((event.clientX - drag.px) / Math.max(rect.width, 1)) * drag.box.w;
    const dy = ((event.clientY - drag.py) / Math.max(rect.height, 1)) * drag.box.h;
    setViewBox({ ...drag.box, x: drag.box.x - dx, y: drag.box.y - dy });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const svgWithViewBox = svg.replace(
    /viewBox="[^"]*"/,
    `viewBox="${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}"`,
  );

  return (
    <figure className="interactive-figure">
      <div className="interactive-figure-toolbar">
        <span className="section-label">Interactive figure · click a label to focus, drag to pan</span>
        <div className="interactive-figure-controls">
          <button type="button" className="icon-btn" onClick={() => zoom(0.75)} aria-label="Zoom in">
            <ZoomIn size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => zoom(1.35)} aria-label="Zoom out">
            <ZoomOut size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={reset} aria-label="Reset view">
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
      <div
        ref={canvasRef}
        className="interactive-figure-canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        dangerouslySetInnerHTML={{ __html: svgWithViewBox }}
      />
      <figcaption>
        <p className="figure-caption">{figure.caption}</p>
      </figcaption>
    </figure>
  );
}
