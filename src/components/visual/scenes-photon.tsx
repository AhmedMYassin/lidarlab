import { useState } from 'react';
import { C, MONO, SANS, SceneShell, Segmented, Slider, Tag, sci } from './kit';

/* --------------------------------------------------------------------------
   1 · Chain overview
   -------------------------------------------------------------------------- */
const STAGES = [
  { name: 'Emit', sub: 'laser pulse', detail: 'Trigger jitter, pulse-energy drift, or the wrong wavelength class enters here.' },
  { name: 'Propagate', sub: 'beam & medium', detail: 'Beam spreading, attenuation, turbulence, or a contaminated window live here.' },
  { name: 'Reflect', sub: 'target surface', detail: 'Material, incidence angle, and geometry decide how much light returns—and by which path.' },
  { name: 'Collect', sub: 'receiver optics', detail: 'Aperture, focus, and window cleanliness set how much scattered light reaches the detector.' },
  { name: 'Detect', sub: 'SPAD / APD / SiPM', detail: 'Saturation, crosstalk, afterpulsing, and dark counts corrupt the electrical pulse.' },
  { name: 'Time / phase', sub: 'TDC / ADC', detail: 'Walk error, pile-up, and phase ambiguity turn amplitude into timing error.' },
  { name: 'Range', sub: 'R = c·Δt / 2', detail: 'Timing offset, wrong index of refraction, or a missing factor of two shifts every range.' },
  { name: 'Project', sub: 'angles + extrinsics', detail: 'Angle offsets, stale calibration, or the wrong frame convention misplace the point.' },
  { name: 'Label', sub: 'attributes + time', detail: 'Dropped intensity, ring, return index, or timestamp silently degrades downstream use.' },
];

const POS: [number, number][] = [
  [48, 64], [272, 64], [496, 64],
  [496, 150], [272, 150], [48, 150],
  [48, 236], [272, 236], [496, 236],
];
const ARROWS: [number, number, number, number][] = [
  [208, 91, 272, 91], [432, 91, 496, 91],
  [576, 118, 576, 150],
  [496, 177, 432, 177], [272, 177, 208, 177],
  [128, 204, 128, 236],
  [208, 263, 272, 263], [432, 263, 496, 263],
];

function ChainOverview() {
  const [selected, setSelected] = useState(0);
  const stage = STAGES[selected];
  return (
    <SceneShell label="Photon-to-point chain with nine clickable stages">
      <Tag x={24} y={32} fill={C.faint}>
        Click a stage to see the failure signature it owns
      </Tag>
      {ARROWS.map(([x1, y1, x2, y2], index) => (
        <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.borderStrong} strokeWidth={1.5} markerEnd="url(#vl-arw)" />
      ))}
      {STAGES.map((item, index) => {
        const [x, y] = POS[index];
        const active = index === selected;
        return (
          <g
            key={item.name}
            role="button"
            tabIndex={0}
            aria-label={`Stage ${index + 1}: ${item.name}`}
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
              y={y}
              width={160}
              height={54}
              rx={10}
              fill={active ? 'var(--accent-soft)' : C.surface2}
              stroke={active ? C.accent : C.border}
              strokeWidth={active ? 1.5 : 1}
            />
            <text x={x + 12} y={y + 18} fill={active ? C.accentInk : C.faint} fontSize={9} fontFamily={MONO} fontWeight={600}>
              {String(index + 1).padStart(2, '0')}
            </text>
            <text x={x + 12} y={y + 34} fill={C.text} fontSize={13} fontFamily={MONO} fontWeight={600}>
              {item.name}
            </text>
            <text x={x + 12} y={y + 47} fill={C.muted} fontSize={9.5} fontFamily={MONO}>
              {item.sub}
            </text>
          </g>
        );
      })}
      <rect x={24} y={314} width={672} height={88} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={340} fill={C.accentInk} size={10}>
        {`${String(selected + 1).padStart(2, '0')} · ${stage.name.toUpperCase()}`}
      </Tag>
      <text x={42} y={365} fill={C.text} fontSize={12.5} fontFamily="var(--sans)">
        {stage.detail.length > 92 ? `${stage.detail.slice(0, 91)}…` : stage.detail}
      </text>
      <Tag x={42} y={387} fill={C.faint} size={9.5}>
        Ask which stage can turn this observation into that error.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   2 · Range from round-trip time
   -------------------------------------------------------------------------- */
function RangeTime() {
  const [dt, setDt] = useState(500);
  const range = (3e8 * dt * 1e-9) / 2;
  const targetX = 150 + (range / 150) * 430;
  return (
    <SceneShell
      label="A pulse travelling to a target and back with round-trip time controlling range"
      controls={
        <Slider
          label="Round-trip time Δt"
          value={dt}
          min={50}
          max={1000}
          step={10}
          display={`${dt} ns`}
          onChange={setDt}
        />
      }
    >
      <Tag x={24} y={30} fill={C.faint}>
        Out and back: 2R = c · Δt
      </Tag>
      <rect x={24} y={48} width={300} height={86} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={72} fill={C.faint} size={9.5}>
        ROUND TRIP
      </Tag>
      <text x={42} y={100} fill={C.text} fontSize={22} fontFamily={MONO} fontWeight={600}>
        {`Δt = ${dt} ns`}
      </text>
      <text x={42} y={122} fill={C.accentInk} fontSize={13} fontFamily={MONO} fontWeight={600}>
        {`R = ${range.toFixed(1)} m`}
      </text>
      <Tag x={492} y={72} fill={C.faint} size={9.5}>
        TIMING SENSITIVITY
      </Tag>
      <Tag x={492} y={94} fill={C.muted} size={10}>
        σ_R = c · σ_t / 2
      </Tag>
      <Tag x={492} y={114} fill={C.amber} size={10}>
        6.7 ps ↔ 1 mm
      </Tag>

      {/* road line and scale */}
      <line x1={70} y1={300} x2={690} y2={300} stroke={C.border} />
      {[0, 50, 100, 150].map((metre) => {
        const x = 150 + (metre / 150) * 430;
        return (
          <g key={metre}>
            <line x1={x} y1={292} x2={x} y2={308} stroke={C.borderStrong} />
            <Tag x={x} y={324} anchor="middle" size={9.5} fill={C.faint}>
              {metre} m
            </Tag>
          </g>
        );
      })}

      {/* sensor */}
      <rect x={56} y={214} width={54} height={36} rx={8} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={83} y={236} anchor="middle" fill={C.text} size={9.5}>
        LiDAR
      </Tag>

      {/* target */}
      <rect x={targetX} y={228} width={14} height={64} rx={3} fill={C.accent} opacity={0.9} />
      <Tag x={targetX + 7} y={220} anchor="middle" fill={C.accentInk} size={10}>
        target
      </Tag>

      {/* paths */}
      <line x1={112} y1={226} x2={targetX} y2={240} stroke={C.accent} strokeWidth={1.6} markerEnd="url(#vl-arw-a)" strokeDasharray="6 4" />
      <line x1={112} y1={240} x2={targetX} y2={262} stroke={C.amber} strokeWidth={1.6} markerEnd="url(#vl-arw-a)" strokeDasharray="6 4" />
      <Tag x={(112 + targetX) / 2} y={214} anchor="middle" fill={C.accentInk} size={9.5}>
        out: R
      </Tag>
      <Tag x={(112 + targetX) / 2} y={286} anchor="middle" fill={C.amber} size={9.5}>
        back: R
      </Tag>
      <circle cx={targetX + 7} cy={226} r={4} fill={C.accent} opacity={0.35} />
      <circle cx={targetX + 7} cy={226} r={2} fill={C.text} />
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   3 · Spherical to Cartesian
   -------------------------------------------------------------------------- */
function Spherical() {
  const [r, setR] = useState(40);
  const [theta, setTheta] = useState(30);
  const [phi, setPhi] = useState(-5);
  const th = (theta * Math.PI) / 180;
  const ph = (phi * Math.PI) / 180;
  const x = r * Math.cos(ph) * Math.cos(th);
  const y = r * Math.cos(ph) * Math.sin(th);
  const z = r * Math.sin(ph);

  const scale = 1.7;
  // Plan view: forward = right, left = up
  const ox = 100;
  const oy = 270;
  const px = ox + r * Math.cos(ph) * Math.cos(th) * scale;
  const py = oy - r * Math.cos(ph) * Math.sin(th) * scale;
  const arcR = 46;
  const ax = ox + arcR * Math.cos(th);
  const ay = oy - arcR * Math.sin(th);

  // Vertical plane view: horizontal = horizontal range, vertical = z
  const sx = 430;
  const sy = 250;
  const spx = sx + r * Math.cos(ph) * scale;
  const spy = sy - z * scale;
  const sarc = 40;
  const sax = sx + sarc * Math.cos(ph);
  const say = sy - sarc * Math.sin(ph);

  return (
    <SceneShell
      label="Spherical coordinates projected into a plan view and a vertical-plane view"
      controls={
        <>
          <Slider label="Range r" value={r} min={10} max={80} display={`${r} m`} onChange={setR} />
          <Slider label="Azimuth θ" value={theta} min={0} max={90} display={`${theta}°`} onChange={setTheta} />
          <Slider label="Elevation φ" value={phi} min={-20} max={20} display={`${phi}°`} onChange={setPhi} />
        </>
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        PLAN VIEW · azimuth from forward x toward left y
      </Tag>
      <line x1={ox} y1={oy} x2={ox + 178} y2={oy} stroke={C.borderStrong} />
      <line x1={ox} y1={oy} x2={ox} y2={oy - 178} stroke={C.borderStrong} />
      <Tag x={ox + 168} y={oy + 18} size={9} fill={C.faint}>
        x
      </Tag>
      <Tag x={ox - 14} y={oy - 168} size={9} fill={C.faint}>
        y
      </Tag>
      <path d={`M ${ox + arcR} ${oy} A ${arcR} ${arcR} 0 0 0 ${ax} ${ay}`} fill="none" stroke={C.amber} strokeWidth={1.4} />
      <line x1={ox} y1={oy} x2={px} y2={py} stroke={C.accent} strokeWidth={1.8} />
      <circle cx={px} cy={py} r={5} fill={C.accent} />
      <Tag x={ox + arcR * 0.82} y={oy - arcR * 0.38} fill={C.amber} size={10}>
        {`θ ${theta}°`}
      </Tag>
      <Tag x={px + 9} y={py - 7} fill={C.text} size={9.5}>
        {`r ${r} m`}
      </Tag>

      <line x1={404} y1={40} x2={404} y2={340} stroke={C.border} strokeDasharray="3 5" />

      <Tag x={430} y={28} fill={C.faint}>
        VERTICAL PLANE · elevation φ
      </Tag>
      <line x1={sx} y1={sy} x2={sx + 190} y2={sy} stroke={C.borderStrong} />
      <line x1={sx} y1={sy} x2={sx} y2={sy - 150} stroke={C.borderStrong} />
      <Tag x={sx + 178} y={sy + 18} size={9} fill={C.faint}>
        r cos φ
      </Tag>
      <Tag x={sx - 2} y={sy - 140} size={9} fill={C.faint}>
        z
      </Tag>
      <path
        d={phi >= 0 ? `M ${sx + sarc} ${sy} A ${sarc} ${sarc} 0 0 0 ${sax} ${say}` : `M ${sx + sarc} ${sy} A ${sarc} ${sarc} 0 0 1 ${sax} ${say}`}
        fill="none"
        stroke={C.amber}
        strokeWidth={1.4}
      />
      <line x1={sx} y1={sy} x2={spx} y2={spy} stroke={C.accent} strokeWidth={1.8} />
      <line x1={spx} y1={spy} x2={spx} y2={sy} stroke={C.borderStrong} strokeDasharray="3 4" />
      <circle cx={spx} cy={spy} r={5} fill={C.accent} />
      <Tag x={sx + sarc * 0.9} y={sy + (phi >= 0 ? 16 : -10)} fill={C.amber} size={10}>
        {`φ ${phi}°`}
      </Tag>

      <rect x={430} y={300} width={266} height={96} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={446} y={322} fill={C.faint} size={9.5}>
        CARTESIAN RESULT
      </Tag>
      <text x={446} y={346} fill={C.text} fontSize={15} fontFamily={MONO} fontWeight={600}>
        {`x ${x.toFixed(1)}   y ${y.toFixed(1)}   z ${z.toFixed(1)}`}
      </text>
      <Tag x={446} y={370} fill={C.muted} size={9.5}>
        x = r cosφ cosθ · y = r cosφ sinθ
      </Tag>
      <Tag x={446} y={386} fill={C.muted} size={9.5}>
        z = r sinφ  (metres)
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   4 · Photon budget
   -------------------------------------------------------------------------- */
function PhotonBudget() {
  const [rangeM, setRangeM] = useState(200);
  const [rho, setRho] = useState(10);
  const apertureArea = Math.PI * 0.0125 * 0.0125;
  const fraction = ((rho / 100) * apertureArea) / (Math.PI * rangeM * rangeM);
  const energy = 1e-6 * fraction;
  const photonEnergy = (6.626e-34 * 2.998e8) / 1550e-9;
  const photons = energy / photonEnergy;
  const targetX = 170 + ((rangeM - 50) / 200) * 380;
  return (
    <SceneShell
      label="Photon budget from a 1 microjoule pulse to returned photons at a target"
      controls={
        <>
          <Slider label="Range R" value={rangeM} min={50} max={250} step={5} display={`${rangeM} m`} onChange={setRangeM} />
          <Slider label="Reflectivity ρ" value={rho} min={5} max={90} step={5} display={`${rho}%`} onChange={setRho} />
        </>
      }
    >
      <rect x={24} y={24} width={672} height={112} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={48} fill={C.faint} size={9.5}>
        RETURNED PULSE AT {rangeM} M
      </Tag>
      <text x={44} y={82} fill={C.text} fontSize={24} fontFamily={MONO} fontWeight={600}>
        {`E ≈ ${sci(energy, 2)} J`}
      </text>
      <text x={382} y={82} fill={C.accentInk} fontSize={22} fontFamily={MONO} fontWeight={600}>
        {`≈ ${Math.round(photons).toLocaleString('en-US')} photons`}
      </text>
      <Tag x={44} y={108} fill={C.muted} size={9.5}>
        {`1 µJ pulse · ${rho}% reflectivity · 25 mm aperture · 1550 nm`}
      </Tag>
      <Tag x={44} y={124} fill={C.faint} size={9.5}>
        η ≈ ρ·A_r / (πR²); photon energy = hc/λ
      </Tag>

      {/* emitter */}
      <rect x={44} y={248} width={78} height={46} rx={9} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={83} y={268} anchor="middle" fill={C.text} size={9.5}>
        emitter
      </Tag>
      <Tag x={83} y={283} anchor="middle" fill={C.faint} size={8.5}>
        1 µJ
      </Tag>

      {/* beam cone */}
      <path
        d={`M 122 258 L ${targetX} 214 L ${targetX} 330 Z`}
        fill="var(--accent)"
        opacity={0.08}
      />
      <line x1={122} y1={258} x2={targetX} y2={214} stroke={C.accent} strokeWidth={1.2} opacity={0.7} />
      <line x1={122} y1={271} x2={targetX} y2={330} stroke={C.accent} strokeWidth={1.2} opacity={0.7} />

      {/* target */}
      <line x1={targetX} y1={232} x2={targetX} y2={350} stroke={C.borderStrong} strokeWidth={2} />
      <rect x={targetX - 4} y={266} width={8} height={60} rx={2} fill={C.amber} opacity={0.85} />
      <Tag x={targetX} y={372} anchor="middle" fill={C.muted} size={9.5}>
        {`ρ ${rho}%`}
      </Tag>

      {/* weak return cone with a few photon dots */}
      <path d={`M ${targetX} 282 L 122 262 L 122 280 Z`} fill="var(--amber)" opacity={0.18} />
      {[0, 1, 2, 3, 4].map((i) => {
        const t = 0.15 + i * 0.17;
        const cx = 122 + (targetX - 122) * t;
        const cy = 282 - (282 - 270) * t + Math.sin(i * 2.1) * 3;
        return <circle key={i} cx={cx} cy={cy} r={2.2} fill={C.amber} opacity={0.9} />;
      })}
      <Tag x={360} y={390} anchor="middle" fill={C.faint} size={9.5}>
        At long range the receiver counts only a sparse handful of returned photons.
      </Tag>

      {/* distance ticks */}
      <line x1={170} y1={398} x2={550} y2={398} stroke={C.border} />
      {[50, 100, 150, 200, 250].map((m) => {
        const x = 170 + ((m - 50) / 200) * 380;
        return (
          <g key={m}>
            <line x1={x} y1={394} x2={x} y2={402} stroke={C.borderStrong} />
            <Tag x={x} y={414} anchor="middle" size={8.5} fill={C.faint}>
              {m}
            </Tag>
          </g>
        );
      })}
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   5 · Point attributes
   -------------------------------------------------------------------------- */
const ATTRIBUTES = [
  { key: 'xyz', short: 'x y z', enables: 'Position in a named frame—the base geometry.', lost: 'There is no point at all.' },
  { key: 'intensity', short: 'intensity', enables: 'Paint, signs, and material cues (range/angle dependent).', lost: 'Detectors lose reflectivity cues and can degrade even with identical xyz.' },
  { key: 'ring', short: 'ring', enables: 'Elevation sampling and ground context.', lost: 'Ground fitting and range-image views get harder.' },
  { key: 'timestamp', short: 't', enables: 'Deskewing, fusion, and timing diagnostics.', lost: 'Motion compensation becomes impossible.' },
  { key: 'return', short: 'return', enables: 'Separating layered surfaces such as foliage or glass.', lost: 'Multiple returns collapse into one and layers merge.' },
  { key: 'velocity', short: 'v / health', enables: 'FMCW Doppler motion cues and noise/confidence flags.', lost: 'Moving-object cues and QA filtering are weakened.' },
];

function PointAttributes() {
  const [selected, setSelected] = useState(1);
  const attr = ATTRIBUTES[selected];
  return (
    <SceneShell label="A LiDAR point record with clickable attributes">
      <Tag x={24} y={28} fill={C.faint}>
        Click a field to see what it enables and what breaks if it is dropped
      </Tag>
      {ATTRIBUTES.map((item, index) => {
        const x = 24 + index * 113;
        const active = index === selected;
        return (
          <g
            key={item.key}
            role="button"
            tabIndex={0}
            aria-label={`Attribute ${item.key}`}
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
              y={52}
              width={103}
              height={58}
              rx={10}
              fill={active ? 'var(--accent-soft)' : C.surface2}
              stroke={active ? C.accent : C.border}
              strokeWidth={active ? 1.5 : 1}
            />
            <text x={x + 11} y={76} fill={active ? C.accentInk : C.text} fontSize={12.5} fontFamily={MONO} fontWeight={600}>
              {item.short}
            </text>
            <text x={x + 11} y={96} fill={C.faint} fontSize={9} fontFamily={MONO}>
              {index === 0 ? 'base' : index === 5 ? 'optional' : 'keep'}
            </text>
          </g>
        );
      })}

      {/* example point record */}
      <rect x={24} y={140} width={672} height={62} rx={10} fill={C.surface} stroke={C.border} />
      <Tag x={40} y={162} fill={C.faint} size={9}>
        ONE POINT RECORD
      </Tag>
      <text x={40} y={186} fill={C.text} fontSize={12.5} fontFamily={MONO}>
        (18.4, -2.1, 0.6) | 42 | ring 12 | t = 1.284 s | return 2
      </text>

      <rect x={24} y={224} width={672} height={158} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={252} fill={C.accentInk} size={10.5}>
        {attr.key.toUpperCase()}
      </Tag>
      <Tag x={44} y={282} fill={C.faint} size={9}>
        ENABLES
      </Tag>
      <text x={44} y={302} fill={C.text} fontSize={13} fontFamily="var(--sans)">
        {attr.enables}
      </text>
      <Tag x={44} y={334} fill={C.faint} size={9}>
        IF DROPPED
      </Tag>
      <text x={44} y={354} fill={C.muted} fontSize={12.5} fontFamily="var(--sans)">
        {attr.lost.length > 84 ? `${attr.lost.slice(0, 83)}…` : attr.lost}
      </text>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   6 · Accuracy vs precision
   -------------------------------------------------------------------------- */
const CLUSTER: [number, number][] = Array.from({ length: 44 }, (_, i) => {
  const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  const b = Math.cos(i * 78.233 + 1.7) * 12543.123;
  return [(a - Math.floor(a)) - 0.5, (b - Math.floor(b)) - 0.5];
});

function AccuracyPrecision() {
  const [bias, setBias] = useState(30);
  const [sigma, setSigma] = useState(2);
  const truthX = 330;
  const truthY = 190;
  const pxPerCm = 3;
  const meanX = truthX - bias * pxPerCm;
  const spread = sigma * pxPerCm;
  return (
    <SceneShell
      label="Scatter of repeated range measurements showing precision spread and systematic bias"
      controls={
        <>
          <Slider label="Bias (accuracy)" value={bias} min={-40} max={40} step={1} display={`${bias > 0 ? '+' : ''}${bias} cm`} onChange={setBias} />
          <Slider label="Spread σ (precision)" value={sigma} min={0.5} max={8} step={0.5} display={`±${sigma.toFixed(1)} cm`} onChange={setSigma} />
        </>
      }
    >
      <rect x={24} y={24} width={672} height={86} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={48} fill={C.faint} size={9}>
        BIAS OF THE MEAN
      </Tag>
      <text x={44} y={74} fill={bias === 0 ? C.green : C.amber} fontSize={19} fontFamily={MONO} fontWeight={600}>
        {`${Math.abs(bias).toFixed(0)} cm ${bias >= 0 ? 'too close' : 'too far'}`}
      </text>
      <Tag x={330} y={48} fill={C.faint} size={9}>
        SPREAD AROUND THE MEAN
      </Tag>
      <text x={330} y={74} fill={C.accentInk} fontSize={19} fontFamily={MONO} fontWeight={600}>
        {`±${sigma.toFixed(1)} cm`}
      </text>
      <Tag x={548} y={98} fill={C.faint} size={8.5}>
        illustrative scatter
      </Tag>

      {/* truth crosshair and offset */}
      <line x1={truthX - 16} y1={truthY} x2={truthX + 16} y2={truthY} stroke={C.green} strokeWidth={1.5} />
      <line x1={truthX} y1={truthY - 16} x2={truthX} y2={truthY + 16} stroke={C.green} strokeWidth={1.5} />
      <circle cx={truthX} cy={truthY} r={9} fill="none" stroke={C.green} strokeWidth={1.2} opacity={0.7} />
      <Tag x={truthX} y={truthY - 26} anchor="middle" fill={C.green} size={9.5}>
        truth
      </Tag>
      <line x1={truthX} y1={truthY + 28} x2={meanX} y2={truthY + 28} stroke={C.amber} strokeWidth={1.5} markerEnd="url(#vl-arw)" markerStart="url(#vl-arw)" />
      <Tag x={(truthX + meanX) / 2} y={truthY + 46} anchor="middle" fill={C.amber} size={9.5}>
        {`bias ${Math.abs(bias)} cm`}
      </Tag>

      {CLUSTER.map(([u, v], index) => (
        <circle
          key={index}
          cx={meanX + u * 2 * spread}
          cy={truthY + v * 2 * spread - 50}
          r={2.6}
          fill={C.accent}
          opacity={0.78}
        />
      ))}
      <line x1={meanX} y1={truthY - 76} x2={meanX} y2={truthY + 2} stroke={C.accentInk} strokeDasharray="3 4" />
      <circle cx={meanX} cy={truthY - 50} r={4.5} fill="none" stroke={C.accentInk} strokeWidth={1.5} />
      <Tag x={meanX} y={truthY - 88} anchor="middle" fill={C.accentInk} size={9.5}>
        measured mean
      </Tag>

      <rect x={24} y={320} width={672} height={70} rx={12} fill={C.surface2} stroke={C.border} />
      <text x={44} y={350} fill={C.text} fontSize={13} fontFamily="var(--sans)">
        More averaging shrinks the scatter (precision). It cannot remove the offset from truth.
      </text>
      <Tag x={44} y={374} fill={C.faint} size={9.5}>
        Only calibration, reference targets, and controlled tests improve accuracy.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   7 · Coordinate frames
   -------------------------------------------------------------------------- */
type FrameId = 'sensor' | 'vehicle' | 'world';

function Frames() {
  const [frame, setFrame] = useState<FrameId>('sensor');
  const values: Record<FrameId, { coords: string; label: string; note: string }> = {
    sensor: {
      coords: '(20.0, 2.0, -0.5) m',
      label: 'Sensor frame',
      note: 'Raw return: x forward, y left, z up from the optical centre.',
    },
    vehicle: {
      coords: '(21.8, 2.0, 1.1) m',
      label: 'Vehicle frame',
      note: 'Example extrinsic translation (1.8, 0, 1.6) m, identity rotation.',
    },
    world: {
      coords: '(98.0, 31.8, 1.1) m',
      label: 'World frame',
      note: 'Example ego pose at t: translation (100, 10, 0) m, yaw 90°.',
    },
  };
  const boxes: { id: FrameId; x: number; title: string; sub: string }[] = [
    { id: 'sensor', x: 24, title: 'Sensor', sub: 'p_sensor' },
    { id: 'vehicle', x: 264, title: 'Vehicle', sub: 'p_vehicle' },
    { id: 'world', x: 504, title: 'World', sub: 'p_world(t)' },
  ];
  return (
    <SceneShell
      label="Coordinate frame chain from sensor to vehicle to world"
      controls={
        <Segmented<FrameId>
          label="Choose coordinate frame"
          value={frame}
          onChange={setFrame}
          options={[
            { value: 'sensor', label: 'Sensor' },
            { value: 'vehicle', label: 'Vehicle' },
            { value: 'world', label: 'World' },
          ]}
        />
      }
    >
      <Tag x={24} y={30} fill={C.faint}>
        One point, three named frames—each needs its own transform
      </Tag>
      {boxes.map((box) => {
        const active = box.id === frame;
        return (
          <g key={box.id} role="button" tabIndex={0} aria-label={box.title} style={{ cursor: 'pointer' }} onClick={() => setFrame(box.id)}>
            <rect
              x={box.x}
              y={70}
              width={192}
              height={92}
              rx={14}
              fill={active ? 'var(--accent-soft)' : C.surface2}
              stroke={active ? C.accent : C.border}
              strokeWidth={active ? 1.6 : 1}
            />
            <text x={box.x + 16} y={104} fill={active ? C.accentInk : C.text} fontSize={16} fontFamily={MONO} fontWeight={600}>
              {box.title}
            </text>
            <text x={box.x + 16} y={130} fill={C.muted} fontSize={11} fontFamily={MONO}>
              {box.sub}
            </text>
          </g>
        );
      })}
      <line x1={216} y1={110} x2={264} y2={110} stroke={C.accent} strokeWidth={1.6} markerEnd="url(#vl-arw-a)" />
      <line x1={456} y1={110} x2={504} y2={110} stroke={C.accent} strokeWidth={1.6} markerEnd="url(#vl-arw-a)" />
      <Tag x={240} y={186} anchor="middle" fill={C.accentInk} size={8.8}>
        T_veh←sensor
      </Tag>
      <Tag x={240} y={200} anchor="middle" fill={C.faint} size={8.5}>
        extrinsic
      </Tag>
      <Tag x={480} y={186} anchor="middle" fill={C.accentInk} size={8.8}>
        T_world←veh(t)
      </Tag>
      <Tag x={480} y={200} anchor="middle" fill={C.faint} size={8.5}>
        ego pose at timestamp
      </Tag>

      <rect x={24} y={226} width={672} height={70} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={250} fill={C.faint} size={9}>
        FORMULA
      </Tag>
      <Tag x={42} y={274} fill={C.text} size={12}>
        p_world = T_world←veh(t) · T_veh←sensor · p_sensor
      </Tag>

      <rect x={24} y={316} width={672} height={82} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={340} fill={C.accentInk} size={10}>
        {values[frame].label.toUpperCase()}
      </Tag>
      <text x={42} y={364} fill={C.text} fontSize={16} fontFamily={MONO} fontWeight={600}>
        {values[frame].coords}
      </text>
      <Tag x={42} y={386} fill={C.muted} size={9.5} mono={false}>
        {values[frame].note}
      </Tag>
      <Tag x={682} y={340} anchor="end" fill={C.faint} size={8.5}>
        example values
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   8 · Range bias / walk error
   -------------------------------------------------------------------------- */
function RangeBias() {
  const [amplitude, setAmplitude] = useState(100);
  const [mode, setMode] = useState<'fixed' | 'cfd' | 'geometry'>('fixed');
  const a = amplitude / 100;
  const trueRange = 30;
  const bias = mode === 'fixed' ? 1.5 * a : mode === 'cfd' ? 0.05 : 1.5;
  const measured = trueRange - bias;

  const pxPerM = 16;
  const xLidar = 60;
  const xTrue = xLidar + trueRange * pxPerM;
  const xMeasured = xLidar + measured * pxPerM;

  // Pulse schematic
  const baseY = 338;
  const peakH = 16 + 66 * a;
  const peakY = baseY - peakH;
  const riseStart = 116;
  const riseEnd = 206;
  const fallEnd = 296;
  const fixedLevel = 16;
  const fixedY = baseY - fixedLevel;
  const cfdLevel = 0.5 * peakH;
  const cfdY = baseY - cfdLevel;
  const activeLevel = mode === 'cfd' ? cfdLevel : fixedLevel;
  const xCross = riseStart + (riseEnd - riseStart) * (activeLevel / peakH);
  const xRef = riseStart + (riseEnd - riseStart) * (fixedLevel / (16 + 66 * 0.1));
  const earlyPx = Math.max(0, xRef - xCross);

  // Bias vs amplitude diagnostic plot
  const px0 = 428;
  const px1 = 668;
  const py0 = 360;
  const py1 = 270;
  const ampX = (amp: number) => px0 + ((amp - 10) / 90) * (px1 - px0);
  const biasY = (b: number) => py0 - (b / 1.5) * (py0 - py1);
  const markerX = ampX(amplitude);
  const markerY = biasY(bias);

  const verdict =
    mode === 'fixed'
      ? { label: 'WALK ERROR', color: C.amber }
      : mode === 'cfd'
        ? { label: 'CFD FIX', color: C.green }
        : { label: 'GEOMETRIC', color: C.red };

  const pulseLine1 =
    mode === 'cfd'
      ? 'Constant-fraction trigger crosses at 50% of peak.'
      : mode === 'geometry'
        ? 'A geometric offset ignores return brightness.'
        : 'Stronger return crosses the fixed threshold earlier.';
  const pulseLine2 =
    mode === 'geometry'
      ? 'Bias stays 1.5 m at every amplitude — not walk error.'
      : mode === 'cfd'
        ? 'Crossing time is amplitude-independent ⇒ bias ≈ 0.'
        : 'Early timestamp ⇒ range reads too close (walk error).';

  return (
    <SceneShell
      label="Range walk error on a bright sign, with attenuation and constant-fraction comparison"
      controls={
        <>
          <Slider
            label="Return amplitude (ND attenuation / reflectivity)"
            value={amplitude}
            min={10}
            max={100}
            step={5}
            display={`${amplitude}%`}
            onChange={setAmplitude}
          />
          <Segmented
            label="Detection hypothesis"
            value={mode}
            options={[
              { value: 'fixed', label: 'Fixed threshold' },
              { value: 'cfd', label: 'Constant fraction' },
              { value: 'geometry', label: 'Geometric offset' },
            ]}
            onChange={setMode}
          />
        </>
      }
    >
      {/* Metric cards */}
      {[
        { label: 'TRUE RANGE', value: `${trueRange.toFixed(1)} m`, color: C.green },
        { label: 'MEASURED', value: `${measured.toFixed(1)} m`, color: C.amber },
        { label: 'RANGE BIAS', value: `${bias.toFixed(2)} m`, color: C.accentInk },
        { label: 'VERDICT', value: verdict.label, color: verdict.color },
      ].map((item, index) => (
        <g key={item.label}>
          <rect x={24 + index * 168} y={16} width={160} height={68} rx={10} fill={C.surface2} stroke={C.border} />
          <Tag x={40 + index * 168} y={40} fill={C.faint} size={9}>
            {item.label}
          </Tag>
          <text
            x={40 + index * 168}
            y={66}
            fill={item.color}
            fontSize={index === 3 ? 15 : 20}
            fontFamily={MONO}
            fontWeight={600}
          >
            {item.value}
          </text>
        </g>
      ))}

      {/* Range ruler */}
      <rect x={24} y={94} width={672} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <line x1={40} y1={166} x2={680} y2={166} stroke={C.border} />
      {[0, 10, 20, 30].map((m) => {
        const x = xLidar + m * pxPerM;
        return (
          <g key={m}>
            <line x1={x} y1={158} x2={x} y2={174} stroke={C.borderStrong} />
            <Tag x={x} y={188} anchor="middle" size={9} fill={C.faint}>
              {`${m} m`}
            </Tag>
          </g>
        );
      })}
      <rect x={xLidar - 24} y={130} width={46} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={xLidar - 1} y={151} anchor="middle" size={9} fill={C.text}>
        LiDAR
      </Tag>

      {/* True target */}
      <line x1={xTrue} y1={120} x2={xTrue} y2={166} stroke={C.green} strokeWidth={2} />
      <rect x={xTrue - 6} y={140} width={12} height={26} rx={3} fill={C.green} opacity={0.85} />
      <Tag x={xTrue + 10} y={132} fill={C.green} size={9}>
        true sign
      </Tag>

      {/* Measured return */}
      <circle cx={xMeasured} cy={166} r={6} fill={C.amber} />
      <circle cx={xMeasured} cy={166} r={11} fill="none" stroke={C.amber} opacity={0.4} />
      <line x1={xMeasured} y1={108} x2={xMeasured} y2={154} stroke={C.amber} strokeDasharray="3 4" />
      <Tag x={xMeasured} y={102} anchor="middle" fill={C.amber} size={9}>
        measured
      </Tag>
      {bias > 0.1 && (
        <g>
          <line x1={xMeasured} y1={148} x2={xTrue} y2={148} stroke={C.accentInk} strokeWidth={1.4} />
          <Tag x={xMeasured - 8} y={144} anchor="end" fill={C.accentInk} size={8.5}>
            {`bias ${bias.toFixed(2)} m`}
          </Tag>
        </g>
      )}

      {/* Pulse schematic */}
      <rect x={24} y={212} width={360} height={190} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={234} fill={C.faint} size={9}>
        RECEIVE PULSE vs THRESHOLD (SCHEMATIC)
      </Tag>
      <line x1={92} y1={baseY} x2={366} y2={baseY} stroke={C.borderStrong} />
      <path
        d={`M ${riseStart} ${baseY} C ${riseStart + 30} ${baseY} ${riseEnd - 35} ${peakY} ${riseEnd} ${peakY} C ${riseEnd + 30} ${peakY} ${fallEnd - 30} ${baseY} ${fallEnd} ${baseY}`}
        fill="none"
        stroke={C.amber}
        strokeWidth={2}
      />
      {/* Fixed threshold */}
      <line
        x1={92}
        y1={fixedY}
        x2={366}
        y2={fixedY}
        stroke={mode === 'cfd' ? C.borderStrong : C.red}
        strokeDasharray="4 4"
        strokeWidth={1.2}
        opacity={mode === 'cfd' ? 0.7 : 1}
      />
      <Tag x={360} y={fixedY - 5} anchor="end" fill={mode === 'cfd' ? C.faint : C.red} size={8}>
        fixed thr
      </Tag>
      {/* CFD threshold */}
      <line
        x1={92}
        y1={cfdY}
        x2={366}
        y2={cfdY}
        stroke={mode === 'cfd' ? C.green : C.borderStrong}
        strokeDasharray="2 4"
        strokeWidth={1.2}
        opacity={mode === 'cfd' ? 1 : 0.55}
      />
      <Tag x={360} y={cfdY - 5} anchor="end" fill={mode === 'cfd' ? C.green : C.faint} size={8}>
        50% peak
      </Tag>
      {/* Crossing marker */}
      <line x1={xCross} y1={baseY} x2={xCross} y2={peakY - 6} stroke={C.accentInk} strokeDasharray="3 3" />
      <circle cx={xCross} cy={baseY - activeLevel} r={3.5} fill={C.accentInk} />
      <Tag x={xCross} y={peakY - 12} anchor="middle" fill={C.accentInk} size={8}>
        crossing
      </Tag>
      {mode === 'fixed' && earlyPx > 3 && (
        <Tag x={xRef + 4} y={baseY + 14} fill={C.faint} size={8}>
          early Δt
        </Tag>
      )}
      <text x={42} y={364} fill={C.text} fontSize={10.5} fontFamily={SANS}>
        {pulseLine1}
      </text>
      <text x={42} y={380} fill={C.faint} fontSize={9.5} fontFamily={SANS}>
        {pulseLine2}
      </text>
      <text x={42} y={394} fill={C.faint} fontSize={8.2} fontFamily={SANS}>
        Also check TDC/ADC threshold, saturation, pile-up, per-channel calibration.
      </text>

      {/* Diagnostic plot */}
      <rect x={396} y={212} width={300} height={190} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={414} y={234} fill={C.faint} size={9}>
        ATTENUATION TEST · bias vs amplitude
      </Tag>
      <line x1={px0} y1={py0} x2={px1 + 4} y2={py0} stroke={C.borderStrong} />
      <line x1={px0} y1={py0} x2={px0} y2={py1 - 4} stroke={C.borderStrong} />
      <Tag x={px0 - 6} y={py0 + 3} anchor="end" fill={C.faint} size={8}>
        0
      </Tag>
      <Tag x={px0 - 6} y={py1 + 3} anchor="end" fill={C.faint} size={8}>
        1.5m
      </Tag>
      {/* Fixed-threshold walk curve */}
      <line
        x1={ampX(10)}
        y1={biasY(1.5 * 0.1)}
        x2={ampX(100)}
        y2={biasY(1.5)}
        stroke={C.amber}
        strokeWidth={mode === 'fixed' ? 2.2 : 1.4}
        opacity={mode === 'fixed' ? 1 : 0.55}
      />
      {/* CFD curve */}
      <line
        x1={ampX(10)}
        y1={biasY(0.05)}
        x2={ampX(100)}
        y2={biasY(0.05)}
        stroke={C.green}
        strokeWidth={mode === 'cfd' ? 2.2 : 1.4}
        opacity={mode === 'cfd' ? 1 : 0.55}
      />
      {/* Geometry curve */}
      <line
        x1={ampX(10)}
        y1={biasY(1.5)}
        x2={ampX(100)}
        y2={biasY(1.5)}
        stroke={C.red}
        strokeWidth={mode === 'geometry' ? 2.2 : 1.4}
        strokeDasharray="5 4"
        opacity={mode === 'geometry' ? 1 : 0.5}
      />
      {/* Current operating point */}
      <line x1={markerX} y1={markerY} x2={markerX} y2={py0} stroke={C.accentInk} strokeDasharray="2 3" opacity={0.7} />
      <circle cx={markerX} cy={markerY} r={5} fill={C.accentInk} stroke={C.surface2} strokeWidth={1.5} />
      <Tag x={px0} y={374} fill={C.faint} size={8}>
        10%
      </Tag>
      <Tag x={px1} y={374} anchor="end" fill={C.faint} size={8}>
        100% amp
      </Tag>
      {/* Legend */}
      <line x1={414} y1={389} x2={426} y2={389} stroke={C.amber} strokeWidth={2} />
      <Tag x={430} y={392} fill={C.muted} size={8} mono={false}>
        fixed
      </Tag>
      <line x1={476} y1={389} x2={488} y2={389} stroke={C.green} strokeWidth={2} />
      <Tag x={492} y={392} fill={C.muted} size={8} mono={false}>
        CFD
      </Tag>
      <line x1={532} y1={389} x2={544} y2={389} stroke={C.red} strokeWidth={2} strokeDasharray="4 3" />
      <Tag x={548} y={392} fill={C.muted} size={8} mono={false}>
        geometry
      </Tag>
      <Tag x={680} y={392} anchor="end" fill={C.faint} size={8} mono={false}>
        slope ⇒ walk
      </Tag>
    </SceneShell>
  );
}

export const photonScenes = {
  'chain-overview': ChainOverview,
  'range-time': RangeTime,
  spherical: Spherical,
  'photon-budget': PhotonBudget,
  'point-attributes': PointAttributes,
  'accuracy-precision': AccuracyPrecision,
  frames: Frames,
  'range-bias': RangeBias,
};
