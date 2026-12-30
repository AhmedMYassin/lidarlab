import { useState } from 'react';
import { C, MONO, SANS, SceneShell, Slider, Tag } from './kit';

export type VisualColor = 'accent' | 'amber' | 'green' | 'red' | 'sky' | 'violet';

const COLOR: Record<VisualColor, string> = {
  accent: C.accent,
  amber: C.amber,
  green: C.green,
  red: C.red,
  sky: C.sky,
  violet: C.violet,
};

export interface FlowConfig {
  kind: 'flow';
  title: string;
  stages: { label: string; sub?: string; detail: string; check?: string }[];
}
export interface CompareConfig {
  kind: 'compare';
  title: string;
  options: {
    label: string;
    headline: string;
    points: string[];
    meter?: { label: string; value: string; pct: number; color?: VisualColor };
  }[];
  note?: string;
}
export interface TriageConfig {
  kind: 'triage';
  title: string;
  symptom: string;
  causes: {
    label: string;
    status: 'likely' | 'partial' | 'ruled';
    evidence: string;
    test?: string;
  }[];
  firstTest: string;
}
export interface SliderConfig {
  kind: 'slider';
  title: string;
  slider: {
    label: string;
    min: number;
    max: number;
    step: number;
    initial: number;
    unit?: string;
    format?: (value: number) => string;
  };
  readouts: (value: number) => { label: string; value: string; color?: VisualColor }[];
  gauge?: {
    label: string;
    min: number;
    max: number;
    unit?: string;
    zones: { from: number; to: number; label: string; color?: VisualColor }[];
    value?: (value: number) => number;
  };
  points: string[];
  note?: string;
}
export interface MatrixConfig {
  kind: 'matrix';
  title: string;
  xLabel: string;
  yLabel: string;
  cells: { label: string; x: number; y: number; detail: string; color?: VisualColor }[];
  note?: string;
}
export interface LayersConfig {
  kind: 'layers';
  title: string;
  layers: { label: string; sub: string; detail: string; check?: string }[];
  note?: string;
}

export type CardVisualConfig =
  | FlowConfig
  | CompareConfig
  | TriageConfig
  | SliderConfig
  | MatrixConfig
  | LayersConfig;

function wrap(text: string, max: number, maxLines = 3): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= max) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const clipped = lines.slice(0, maxLines);
    clipped[maxLines - 1] = `${clipped[maxLines - 1].slice(0, Math.max(0, max - 1))}…`;
    return clipped;
  }
  return lines;
}

function Lines({
  x,
  y,
  text,
  max,
  maxLines = 3,
  size = 10.5,
  fill = C.text,
  lineHeight = 15,
  mono = false,
  weight = 400,
}: {
  x: number;
  y: number;
  text: string;
  max: number;
  maxLines?: number;
  size?: number;
  fill?: string;
  lineHeight?: number;
  mono?: boolean;
  weight?: number;
}) {
  const lines = wrap(text, max, maxLines);
  return (
    <text x={x} y={y} fill={fill} fontSize={size} fontFamily={mono ? MONO : SANS} fontWeight={weight}>
      {lines.map((line, index) => (
        <tspan key={index} x={x} dy={index === 0 ? 0 : lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function Header({ label, title }: { label: string; title: string }) {
  return (
    <>
      <Tag x={24} y={26} fill={C.accentInk} size={8.8}>
        {label}
      </Tag>
      <text x={24} y={48} fill={C.text} fontSize={14.5} fontFamily={SANS} fontWeight={600}>
        {title}
      </text>
    </>
  );
}

function FlowScene({ config }: { config: FlowConfig }) {
  const [selected, setSelected] = useState(0);
  const count = config.stages.length;
  const gap = 10;
  const width = (672 - gap * (count - 1)) / count;
  const active = config.stages[selected];
  return (
    <SceneShell label={`Interactive flow: ${config.title}`}>
      <Header label="ANSWER FLOW · CLICK A STAGE" title={config.title} />
      {config.stages.map((stage, index) => {
        const x = 24 + index * (width + gap);
        const on = index === selected;
        return (
          <g
            key={stage.label}
            role="button"
            tabIndex={0}
            aria-label={`Stage ${index + 1}: ${stage.label}`}
            style={{ cursor: 'pointer' }}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setSelected(index);
              }
            }}
          >
            <rect
              x={x}
              y={104}
              width={width}
              height={76}
              rx={10}
              fill={on ? 'var(--accent-soft)' : C.surface2}
              stroke={on ? C.accent : C.border}
              strokeWidth={on ? 1.6 : 1}
            />
            <text x={x + 10} y={122} fill={on ? C.accentInk : C.faint} fontSize={8.5} fontFamily={MONO} fontWeight={600}>
              {String(index + 1).padStart(2, '0')}
            </text>
            <Lines x={x + 10} y={139} text={stage.label} max={Math.max(12, Math.floor(width / 6.4))} maxLines={2} size={10.5} fill={C.text} lineHeight={13} weight={600} />
            {stage.sub && (
              <Lines x={x + 10} y={164} text={stage.sub} max={Math.max(12, Math.floor(width / 5.0))} maxLines={2} size={8.2} fill={C.muted} lineHeight={9} />
            )}
            {index < count - 1 && (
              <line
                x1={x + width + 1}
                y1={142}
                x2={x + width + gap - 2}
                y2={142}
                stroke={C.borderStrong}
                strokeWidth={1.4}
                markerEnd="url(#vl-arw)"
              />
            )}
          </g>
        );
      })}
      <rect x={24} y={200} width={672} height={202} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={226} fill={C.accentInk} size={9.5}>
        {`${String(selected + 1).padStart(2, '0')} · ${active.label.toUpperCase()}`}
      </Tag>
      <Tag x={678} y={226} anchor="end" fill={C.faint} size={8.5}>
        {`STAGE ${selected + 1} OF ${count}`}
      </Tag>
      <Lines x={42} y={254} text={active.detail} max={92} maxLines={4} size={11} fill={C.text} lineHeight={17} />
      {active.check && (
        <>
          <rect x={42} y={330} width={636} height={54} rx={9} fill={C.surface} stroke={C.border} />
          <Tag x={56} y={350} fill={C.green} size={8.5}>
            WHAT CONFIRMS IT / WHAT TO DO
          </Tag>
          <Lines x={56} y={368} text={active.check} max={102} maxLines={2} size={9.5} fill={C.muted} lineHeight={13} />
        </>
      )}
    </SceneShell>
  );
}

function CompareScene({ config }: { config: CompareConfig }) {
  const [selected, setSelected] = useState(0);
  const count = config.options.length;
  const gap = 8;
  const width = (672 - gap * (count - 1)) / count;
  const active = config.options[selected];
  return (
    <SceneShell label={`Interactive comparison: ${config.title}`}>
      <Header label="COMPARE · CLICK AN OPTION" title={config.title} />
      {config.options.map((option, index) => {
        const x = 24 + index * (width + gap);
        const on = index === selected;
        return (
          <g
            key={option.label}
            role="button"
            tabIndex={0}
            aria-label={option.label}
            style={{ cursor: 'pointer' }}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setSelected(index);
              }
            }}
          >
            <rect x={x} y={66} width={width} height={44} rx={9} fill={on ? 'var(--accent-soft)' : C.surface2} stroke={on ? C.accent : C.border} strokeWidth={on ? 1.6 : 1} />
            <text x={x + width / 2} y={92} textAnchor="middle" fill={on ? C.accentInk : C.muted} fontSize={10.5} fontFamily={SANS} fontWeight={on ? 700 : 500}>
              {wrap(option.label, Math.max(12, Math.floor(width / 6.4)), 1)[0]}
            </text>
          </g>
        );
      })}
      <rect x={24} y={126} width={672} height={276} rx={12} fill={C.surface2} stroke={C.border} />
      <Lines x={44} y={158} text={active.headline} max={active.meter ? 62 : 92} maxLines={2} size={13} fill={C.accentInk} lineHeight={17} weight={600} />
      {active.points.map((point, index) => (
        <g key={index}>
          <circle cx={50} cy={194 + index * 46} r={3} fill={C.accent} />
          <Lines
            x={62}
            y={198 + index * 46}
            text={point}
            max={active.meter ? 80 : 110}
            maxLines={3}
            size={10}
            fill={C.text}
            lineHeight={14}
          />
        </g>
      ))}
      {active.meter && (
        <>
          <rect x={502} y={178} width={174} height={150} rx={10} fill={C.surface} stroke={C.border} />
          <Tag x={518} y={202} fill={C.faint} size={8.5}>
            {active.meter.label.toUpperCase()}
          </Tag>
          <text x={518} y={232} fill={COLOR[active.meter.color ?? 'accent']} fontSize={18} fontFamily={MONO} fontWeight={600}>
            {active.meter.value}
          </text>
          <rect x={518} y={252} width={142} height={10} rx={5} fill={C.surface3} />
          <rect
            x={518}
            y={252}
            width={Math.max(4, Math.min(142, (active.meter.pct / 100) * 142))}
            height={10}
            rx={5}
            fill={COLOR[active.meter.color ?? 'accent']}
          />
          <Lines x={518} y={288} text={`${Math.round(active.meter.pct)}% of the trade-off`} max={26} maxLines={2} size={9} fill={C.faint} lineHeight={12} />
        </>
      )}
      {config.note && (
        <Lines x={44} y={376} text={config.note} max={104} maxLines={2} size={9} fill={C.faint} lineHeight={11} />
      )}
    </SceneShell>
  );
}

function TriageScene({ config }: { config: TriageConfig }) {
  const [selected, setSelected] = useState(0);
  const count = config.causes.length;
  const gap = 8;
  const width = (672 - gap * (count - 1)) / count;
  const active = config.causes[selected];
  const statusColor = active.status === 'likely' ? C.red : active.status === 'partial' ? C.amber : C.green;
  const statusLabel = active.status === 'likely' ? 'LIKELY CAUSE' : active.status === 'partial' ? 'CONTRIBUTOR' : 'RULED OUT';
  return (
    <SceneShell label={`Interactive diagnosis: ${config.title}`}>
      <Header label="DIAGNOSE · CLICK A CANDIDATE" title={config.title} />
      <rect x={24} y={64} width={672} height={62} rx={10} fill={C.surface2} stroke={C.borderStrong} />
      <Tag x={40} y={84} fill={C.amber} size={8.5}>
        OBSERVED SYMPTOM
      </Tag>
      <Lines x={40} y={104} text={config.symptom} max={98} maxLines={2} size={10.5} fill={C.text} lineHeight={14} />
      {config.causes.map((cause, index) => {
        const x = 24 + index * (width + gap);
        const on = index === selected;
        const color = cause.status === 'likely' ? C.red : cause.status === 'partial' ? C.amber : C.green;
        return (
          <g
            key={cause.label}
            role="button"
            tabIndex={0}
            aria-label={cause.label}
            style={{ cursor: 'pointer' }}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setSelected(index);
              }
            }}
          >
            <rect x={x} y={140} width={width} height={58} rx={9} fill={on ? C.surface : C.surface2} stroke={on ? color : C.border} strokeWidth={on ? 1.6 : 1} />
            <circle cx={x + 16} cy={157} r={3.5} fill={color} />
            <Lines x={x + 26} y={160} text={cause.label} max={Math.max(12, Math.floor((width - 34) / 5.7))} maxLines={2} size={9.5} fill={on ? C.text : C.muted} lineHeight={11.5} weight={on ? 600 : 500} />
            <text x={x + 12} y={190} fill={color} fontSize={8} fontFamily={MONO} fontWeight={600}>
              {cause.status === 'likely' ? 'LIKELY' : cause.status === 'partial' ? 'PARTIAL' : 'RULED OUT'}
            </text>
          </g>
        );
      })}
      <rect x={24} y={208} width={672} height={150} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={232} fill={statusColor} size={9.5}>
        {`${active.label.toUpperCase()} · ${statusLabel}`}
      </Tag>
      <Lines x={42} y={258} text={active.evidence} max={90} maxLines={4} size={10.5} fill={C.text} lineHeight={16} />
      {active.test && (
        <>
          <Tag x={42} y={334} fill={C.faint} size={8.5}>
            DISCRIMINATING TEST
          </Tag>
          <Lines x={42} y={346} text={active.test} max={100} maxLines={2} size={9.5} fill={C.muted} lineHeight={11} />
        </>
      )}
      <rect x={24} y={366} width={672} height={40} rx={9} fill="var(--accent-soft)" stroke={C.accent} />
      <Lines x={40} y={381} text={`FIRST TEST: ${config.firstTest}`} max={110} maxLines={2} size={9} fill={C.accentInk} lineHeight={11} mono weight={600} />
    </SceneShell>
  );
}

function SliderScene({ config }: { config: SliderConfig }) {
  const [value, setValue] = useState(config.slider.initial);
  const readouts = config.readouts(value);
  const format = config.slider.format ?? ((v: number) => `${v}${config.slider.unit ?? ''}`);
  const gauge = config.gauge;
  const gaugeValue = gauge ? (gauge.value ? gauge.value(value) : value) : value;
  const gx0 = 56;
  const gx1 = 664;
  const gMin = gauge?.min ?? config.slider.min;
  const gMax = gauge?.max ?? config.slider.max;
  const mapX = (v: number) => gx0 + ((v - gMin) / Math.max(gMax - gMin, 1e-9)) * (gx1 - gx0);
  const markerX = Math.max(gx0, Math.min(gx1, mapX(gaugeValue)));
  const cardCount = Math.min(readouts.length, 3);
  const cardWidth = cardCount > 0 ? (672 - 8 * (cardCount - 1)) / cardCount : 0;
  return (
    <SceneShell
      label={`Interactive model: ${config.title}`}
      controls={
        <Slider
          label={config.slider.label}
          value={value}
          min={config.slider.min}
          max={config.slider.max}
          step={config.slider.step}
          display={format(value)}
          onChange={setValue}
        />
      }
    >
      <Header label="LIVE MODEL · DRAG THE SLIDER" title={config.title} />
      {readouts.slice(0, 3).map((item, index) => (
        <g key={item.label}>
          <rect x={24 + index * (cardWidth + 8)} y={64} width={cardWidth} height={60} rx={10} fill={C.surface2} stroke={C.border} />
          <Tag x={40 + index * (cardWidth + 8)} y={84} fill={C.faint} size={8.5}>
            {item.label.toUpperCase()}
          </Tag>
          <text x={40 + index * (cardWidth + 8)} y={110} fill={COLOR[item.color ?? 'accent']} fontSize={18} fontFamily={MONO} fontWeight={600}>
            {item.value}
          </text>
        </g>
      ))}
      <rect x={24} y={132} width={672} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={156} fill={C.faint} size={8.8}>
        {(gauge?.label ?? 'PARAMETER RANGE').toUpperCase()}
      </Tag>
      {gauge ? (
        <>
          {gauge.zones.map((zone) => {
            const x1 = Math.max(gx0, Math.min(gx1, mapX(zone.from)));
            const x2 = Math.max(gx0, Math.min(gx1, mapX(zone.to)));
            const color = COLOR[zone.color ?? 'sky'];
            return (
              <g key={zone.label}>
                <rect x={x1} y={178} width={Math.max(2, x2 - x1)} height={14} rx={4} fill={color} opacity={0.28} />
                <rect x={x1} y={178} width={Math.max(2, x2 - x1)} height={3} rx={1.5} fill={color} />
                <text x={(x1 + x2) / 2} y={207} textAnchor="middle" fill={color} fontSize={8} fontFamily={MONO}>
                  {zone.label}
                </text>
              </g>
            );
          })}
          <line x1={gx0} y1={185} x2={gx1} y2={185} stroke={C.borderStrong} />
          <line x1={markerX} y1={166} x2={markerX} y2={208} stroke={C.accentInk} strokeWidth={1.5} />
          <circle cx={markerX} cy={185} r={6} fill={C.accentInk} stroke={C.surface2} strokeWidth={1.5} />
          <Tag x={gx0} y={226} fill={C.faint} size={8}>
            {`${gMin}${gauge.unit ?? config.slider.unit ?? ''}`}
          </Tag>
          <Tag x={gx1} y={226} anchor="end" fill={C.faint} size={8}>
            {`${gMax}${gauge.unit ?? config.slider.unit ?? ''}`}
          </Tag>
        </>
      ) : (
        <>
          <line x1={gx0} y1={188} x2={gx1} y2={188} stroke={C.borderStrong} />
          <line x1={markerX} y1={170} x2={markerX} y2={206} stroke={C.accentInk} strokeWidth={1.5} />
          <circle cx={markerX} cy={188} r={6} fill={C.accentInk} />
          <Tag x={gx0} y={222} fill={C.faint} size={8}>
            {`${gMin}${config.slider.unit ?? ''}`}
          </Tag>
          <Tag x={gx1} y={222} anchor="end" fill={C.faint} size={8}>
            {`${gMax}${config.slider.unit ?? ''}`}
          </Tag>
        </>
      )}
      <rect x={24} y={244} width={672} height={166} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={264} fill={C.accentInk} size={8.8}>
        WHAT THE ANSWER REQUIRES
      </Tag>
      {config.points.slice(0, 4).map((point, index) => (
        <g key={index}>
          <circle cx={48} cy={281 + index * 29} r={2.6} fill={C.accent} />
          <Lines x={58} y={284 + index * 29} text={point} max={122} maxLines={2} size={9.3} fill={C.text} lineHeight={11.5} />
        </g>
      ))}
      {config.note && (
        <Lines x={42} y={400} text={config.note} max={126} maxLines={1} size={8.2} fill={C.faint} lineHeight={10} />
      )}
    </SceneShell>
  );
}

function MatrixScene({ config }: { config: MatrixConfig }) {
  const [selected, setSelected] = useState(0);
  const active = config.cells[selected];
  const gx = 70;
  const gy = 84;
  const gw = 386;
  const gh = 246;
  const pos = (cell: { x: number; y: number }) => ({
    cx: gx + 18 + cell.x * (gw - 36),
    cy: gy + gh - 18 - cell.y * (gh - 36),
  });
  return (
    <SceneShell label={`Interactive map: ${config.title}`}>
      <Header label="CONCEPT MAP · CLICK A POINT" title={config.title} />
      <rect x={gx} y={gy} width={gw} height={gh} rx={10} fill={C.surface2} stroke={C.border} />
      <line x1={gx + gw / 2} y1={gy + 8} x2={gx + gw / 2} y2={gy + gh - 8} stroke={C.border} strokeDasharray="4 5" />
      <line x1={gx + 8} y1={gy + gh / 2} x2={gx + gw - 8} y2={gy + gh / 2} stroke={C.border} strokeDasharray="4 5" />
      <line x1={gx} y1={gy + gh} x2={gx + gw} y2={gy + gh} stroke={C.borderStrong} markerEnd="url(#vl-arw)" />
      <line x1={gx} y1={gy + gh} x2={gx} y2={gy} stroke={C.borderStrong} markerEnd="url(#vl-arw)" />
      <Tag x={gx + gw / 2} y={gy + gh + 22} anchor="middle" fill={C.muted} size={9}>
        {config.xLabel}
      </Tag>
      <text x={gx - 14} y={gy + gh / 2} transform={`rotate(-90 ${gx - 14} ${gy + gh / 2})`} textAnchor="middle" fill={C.muted} fontSize={9} fontFamily={MONO}>
        {config.yLabel}
      </text>
      {config.cells.map((cell, index) => {
        const { cx, cy } = pos(cell);
        const on = index === selected;
        const color = COLOR[cell.color ?? 'accent'];
        return (
          <g
            key={cell.label}
            role="button"
            tabIndex={0}
            aria-label={cell.label}
            style={{ cursor: 'pointer' }}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setSelected(index);
              }
            }}
          >
            {on && <circle cx={cx} cy={cy} r={15} fill="none" stroke={color} strokeOpacity={0.45} strokeWidth={1.5} />}
            <circle cx={cx} cy={cy} r={on ? 8 : 6} fill={color} stroke={C.surface2} strokeWidth={1.5} />
            <text x={cx} y={cy - 14} textAnchor="middle" fill={on ? C.text : C.muted} fontSize={8.6} fontFamily={SANS} fontWeight={on ? 700 : 500}>
              {cell.label}
            </text>
          </g>
        );
      })}
      <rect x={482} y={84} width={214} height={246} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={498} y={108} fill={COLOR[active.color ?? 'accent']} size={9}>
        {active.label.toUpperCase()}
      </Tag>
      <Lines x={498} y={134} text={active.detail} max={32} maxLines={11} size={10} fill={C.text} lineHeight={15} />
      {config.note && (
        <Lines x={24} y={382} text={config.note} max={112} maxLines={2} size={9} fill={C.faint} lineHeight={11} />
      )}
    </SceneShell>
  );
}

function LayersScene({ config }: { config: LayersConfig }) {
  const [selected, setSelected] = useState(0);
  const active = config.layers[selected];
  const count = config.layers.length;
  const gap = 8;
  const height = Math.min(64, (320 - gap * (count - 1)) / count);
  return (
    <SceneShell label={`Interactive layer stack: ${config.title}`}>
      <Header label="STACK · CLICK A LAYER" title={config.title} />
      {config.layers.map((layer, index) => {
        const y = 68 + index * (height + gap);
        const on = index === selected;
        return (
          <g
            key={layer.label}
            role="button"
            tabIndex={0}
            aria-label={layer.label}
            style={{ cursor: 'pointer' }}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setSelected(index);
              }
            }}
          >
            <rect x={24} y={y} width={330} height={height} rx={9} fill={on ? 'var(--accent-soft)' : C.surface2} stroke={on ? C.accent : C.border} strokeWidth={on ? 1.6 : 1} />
            <rect x={24} y={y} width={5} height={height} rx={2.5} fill={on ? C.accent : C.borderStrong} />
            <text x={42} y={y + Math.min(22, height / 2 - 4)} fill={on ? C.accentInk : C.faint} fontSize={8.2} fontFamily={MONO} fontWeight={600}>
              {String(index + 1).padStart(2, '0')}
            </text>
            <text x={62} y={y + Math.min(22, height / 2 - 4)} fill={C.text} fontSize={11} fontFamily={SANS} fontWeight={600}>
              {layer.label}
            </text>
            <Lines x={42} y={y + Math.min(42, height - 12)} text={layer.sub} max={64} maxLines={1} size={8.8} fill={C.muted} lineHeight={11} />
          </g>
        );
      })}
      <rect x={370} y={68} width={326} height={326} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={388} y={94} fill={C.accentInk} size={9}>
        {`${String(selected + 1).padStart(2, '0')} · ${active.label.toUpperCase()}`}
      </Tag>
      <Lines x={388} y={122} text={active.detail} max={48} maxLines={7} size={10.5} fill={C.text} lineHeight={16} />
      {active.check && (
        <>
          <rect x={388} y={256} width={290} height={116} rx={9} fill={C.surface} stroke={C.border} />
          <Tag x={402} y={278} fill={C.green} size={8.5}>
            WHAT TO CHECK / WHY IT MATTERS
          </Tag>
          <Lines x={402} y={298} text={active.check} max={44} maxLines={4} size={9.5} fill={C.muted} lineHeight={14} />
        </>
      )}
      {config.note && (
        <Lines x={388} y={380} text={config.note} max={70} maxLines={2} size={8} fill={C.faint} lineHeight={10} />
      )}
    </SceneShell>
  );
}

export function CardVisual({ config }: { config: CardVisualConfig }) {
  switch (config.kind) {
    case 'flow':
      return <FlowScene config={config} />;
    case 'compare':
      return <CompareScene config={config} />;
    case 'triage':
      return <TriageScene config={config} />;
    case 'slider':
      return <SliderScene config={config} />;
    case 'matrix':
      return <MatrixScene config={config} />;
    case 'layers':
      return <LayersScene config={config} />;
  }
}
