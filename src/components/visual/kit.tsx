import type { ReactNode } from 'react';

/** Shared palette for the interactive SVG walkthroughs. Mirrors the CSS tokens. */
export const C = {
  accent: 'var(--accent)',
  accentStrong: 'var(--accent-strong)',
  accentInk: 'var(--accent-ink)',
  amber: 'var(--amber)',
  green: 'var(--green)',
  red: 'var(--red)',
  sky: 'var(--sky)',
  violet: 'var(--violet)',
  text: 'var(--text)',
  muted: 'var(--muted)',
  faint: 'var(--faint)',
  border: 'var(--border)',
  borderStrong: 'var(--border-strong)',
  surface: 'var(--surface)',
  surface2: 'var(--surface-2)',
  surface3: 'var(--surface-3)',
  bg: 'var(--bg)',
} as const;

export const MONO = 'var(--mono)';
export const SANS = 'var(--sans)';

const SUP: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/** Format a number in scientific notation with Unicode superscripts. */
export function sci(n: number, digits = 2): string {
  if (!Number.isFinite(n) || n === 0) return '0';
  const [mantissa, exponent] = n.toExponential(digits).split('e');
  const sup = exponent
    .split('')
    .map((char) => SUP[char] ?? char)
    .join('');
  return `${mantissa}×10${sup}`;
}

export function SceneShell({
  label,
  children,
  controls,
}: {
  label: string;
  children: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <div className="vl-scene">
      <div className="vl-canvas">
        <svg
          viewBox="0 0 720 420"
          role="img"
          aria-label={label}
          className="vl-svg"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <marker id="vl-arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={C.muted} />
            </marker>
            <marker id="vl-arw-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={C.accent} />
            </marker>
            <marker id="vl-arw-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={C.green} />
            </marker>
            <marker id="vl-arw-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={C.red} />
            </marker>
          </defs>
          {children}
        </svg>
      </div>
      {controls && <div className="vl-controls">{controls}</div>}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="vl-slider">
      <span className="vl-slider-head">
        <span>{label}</span>
        <strong>{display ?? String(value)}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="vl-segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={value === option.value ? 'is-active' : ''}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Chip({
  active = false,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`vl-chip${active ? ' is-active' : ''}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** Small label helper with mono defaults. */
export function Tag({
  x,
  y,
  children,
  fill = C.muted,
  anchor = 'start',
  size = 10.5,
  mono = true,
  weight = 500,
}: {
  x: number;
  y: number;
  children: ReactNode;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
  mono?: boolean;
  weight?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontSize={size}
      fontFamily={mono ? MONO : SANS}
      textAnchor={anchor}
      fontWeight={weight}
    >
      {children}
    </text>
  );
}
