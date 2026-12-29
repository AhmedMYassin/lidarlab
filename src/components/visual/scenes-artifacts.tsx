import { useState } from 'react';
import { C, Chip, MONO, SceneShell, Slider, Tag } from './kit';

/* --------------------------------------------------------------------------
   9 · What an artifact is (direct return vs four artifact families)
   -------------------------------------------------------------------------- */
type ArtifactKind = 'real' | 'bloom' | 'ghost' | 'mixed' | 'interference';

const ARTIFACT_INFO: Record<ArtifactKind, { label: string; detail: string }> = {
  real: {
    label: 'Direct return',
    detail: 'A real surface at the reported time and range: sign face plus background wall.',
  },
  bloom: {
    label: 'Blooming',
    detail: 'Halo around a saturated seed: same range, adjacent angles, driven by receiver overload.',
  },
  ghost: {
    label: 'Multipath ghost',
    detail: 'Detached cluster at longer range behind the reflector: an indirect optical path.',
  },
  mixed: {
    label: 'Mixed pixel',
    detail: 'One footprint straddles a depth edge, returning a blended range between two surfaces.',
  },
  interference: {
    label: 'Interference / crosstalk',
    detail: 'Sparse points that form no coherent surface—another emitter or channel coupling.',
  },
};

const HALO = Array.from({ length: 18 }, (_, i) => {
  const x = 430 + Math.cos(i * 1.9) * (14 + (i % 4) * 4);
  const y = 145 + Math.sin(i * 2.7) * (38 + (i % 3) * 8);
  return [x, y] as const;
});
const GHOST = Array.from({ length: 16 }, (_, i) => {
  const x = 548 + Math.sin(i * 3.1) * 9;
  const y = 132 + i * 4.4;
  return [x, y] as const;
});
const MIXED = Array.from({ length: 14 }, (_, i) => {
  const x = 448 + Math.sin(i * 2.2) * 14;
  const y = 118 + i * 10.5;
  return [x, y] as const;
});
const INTERF = Array.from({ length: 16 }, (_, i) => {
  const x = 250 + ((i * 83) % 400);
  const y = 74 + ((i * 57) % 190);
  return [x, y] as const;
});

function ArtifactDirect() {
  const [kind, setKind] = useState<ArtifactKind>('ghost');
  const opacityFor = (target: ArtifactKind) => (kind === target || kind === 'real' ? 1 : 0.16);
  const info = ARTIFACT_INFO[kind];
  return (
    <SceneShell
      label="Point cloud scene separating direct returns from blooming, ghost, mixed-pixel, and interference artifacts"
      controls={
        <div className="vl-segmented" role="group" aria-label="Artifact family">
          {(Object.keys(ARTIFACT_INFO) as ArtifactKind[]).map((key) => (
            <button
              key={key}
              type="button"
              className={kind === key ? 'is-active' : ''}
              aria-pressed={kind === key}
              onClick={() => setKind(key)}
            >
              {ARTIFACT_INFO[key].label}
            </button>
          ))}
        </div>
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        Every extra point has a different geometry relative to the real scene
      </Tag>
      <line x1={24} y1={298} x2={696} y2={298} stroke={C.border} />

      {/* sensor and rays */}
      <rect x={34} y={170} width={52} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={60} y={191} anchor="middle" size={8.8} fill={C.text}>
        LiDAR
      </Tag>
      <line x1={86} y1={184} x2={430} y2={160} stroke={C.borderStrong} strokeDasharray="3 5" opacity={0.7} />

      {/* background wall */}
      <line x1={626} y1={78} x2={626} y2={292} stroke={C.borderStrong} strokeWidth={2} />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={`w${i}`} cx={626} cy={92 + i * 14} r={2.2} fill={C.green} opacity={kind === 'real' || kind === 'mixed' ? 0.9 : 0.22} />
      ))}

      {/* real sign */}
      <rect x={420} y={96} width={20} height={106} rx={3} fill={C.green} opacity={kind === 'real' ? 0.95 : 0.38} />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={`s${i}`} cx={430} cy={104 + i * 10} r={2.1} fill={C.green} opacity={kind === 'bloom' || kind === 'ghost' ? 0.35 : 0.9} />
      ))}
      <Tag x={430} y={88} anchor="middle" fill={C.green} size={9}>
        sign
      </Tag>

      {/* bloom halo */}
      <g opacity={opacityFor('bloom')}>
        {HALO.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.3} fill={C.amber} />
        ))}
      </g>
      {kind === 'bloom' && <Tag x={470} y={70} fill={C.amber} size={9.5}>halo at sign range</Tag>}

      {/* ghost cluster */}
      <g opacity={opacityFor('ghost')}>
        {GHOST.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.3} fill={C.red} />
        ))}
        <line x1={440} y1={150} x2={540} y2={165} stroke={C.red} strokeDasharray="4 4" opacity={0.6} />
      </g>
      {kind === 'ghost' && <Tag x={548} y={84} anchor="middle" fill={C.red} size={9.5}>detached ghost</Tag>}

      {/* mixed pixels */}
      <g opacity={opacityFor('mixed')}>
        {MIXED.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2} fill={C.violet} />
        ))}
      </g>
      {kind === 'mixed' && <Tag x={460} y={70} fill={C.violet} size={9.5}>flying points between depths</Tag>}

      {/* interference */}
      <g opacity={opacityFor('interference')}>
        {INTERF.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2} fill={C.sky} />
        ))}
      </g>
      {kind === 'interference' && <Tag x={450} y={60} anchor="middle" fill={C.sky} size={9.5}>sparse, non-coherent</Tag>}

      <rect x={24} y={322} width={672} height={76} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={346} fill={C.accentInk} size={10}>
        {info.label.toUpperCase()}
      </Tag>
      <Tag x={42} y={370} fill={C.text} size={10.5} mono={false}>
        {info.detail}
      </Tag>
      <Tag x={42} y={388} fill={C.faint} size={8.8}>
        First question: what path or overload could produce this return?
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   10 · Single short bounce
   -------------------------------------------------------------------------- */
function SingleBounce() {
  const [excess, setExcess] = useState(60); // cm of excess one-way path
  const offsetCm = excess / 2;
  const offsetPx = offsetCm * 1.8;
  return (
    <SceneShell
      label="A short road-to-sign bounce adds only centimetres to decimetres of apparent range"
      controls={
        <Slider
          label="Excess path L_ind − L_dir"
          value={excess}
          min={20}
          max={100}
          step={5}
          display={`${excess} cm`}
          onChange={setExcess}
        />
      }
    >
      <rect x={24} y={24} width={672} height={80} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={48} fill={C.faint} size={9}>
        EXCESS PATH
      </Tag>
      <text x={44} y={76} fill={C.text} fontSize={20} fontFamily={MONO} fontWeight={600}>
        {`${excess} cm`}
      </text>
      <Tag x={280} y={48} fill={C.faint} size={9}>
        APPARENT RANGE OFFSET
      </Tag>
      <text x={280} y={76} fill={C.accentInk} fontSize={20} fontFamily={MONO} fontWeight={600}>
        {`${offsetCm.toFixed(1)} cm behind sign`}
      </text>
      <Tag x={592} y={76} fill={C.amber} size={11}>
        ΔR = excess / 2
      </Tag>

      {/* road */}
      <line x1={24} y1={278} x2={696} y2={278} stroke={C.borderStrong} strokeWidth={2} />
      <Tag x={672} y={298} anchor="end" fill={C.faint} size={9}>
        wet road (specular)
      </Tag>

      {/* sensor */}
      <rect x={34} y={110} width={52} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={60} y={131} anchor="middle" size={8.8} fill={C.text}>
        LiDAR
      </Tag>

      {/* sign */}
      <line x1={520} y1={96} x2={520} y2={278} stroke={C.borderStrong} strokeWidth={2} />
      <rect x={508} y={104} width={24} height={80} rx={3} fill={C.green} opacity={0.85} />
      <Tag x={520} y={88} anchor="middle" fill={C.green} size={9.5}>
        sign
      </Tag>

      {/* direct path */}
      <line x1={86} y1={122} x2={508} y2={144} stroke={C.green} strokeWidth={1.6} strokeDasharray="6 4" markerEnd="url(#vl-arw-g)" />
      <Tag x={290} y={118} fill={C.green} size={9}>
        direct path
      </Tag>

      {/* indirect path via road */}
      <polyline
        points="86,136 305,278 508,176"
        fill="none"
        stroke={C.amber}
        strokeWidth={1.8}
        markerEnd="url(#vl-arw-a)"
      />
      <circle cx={305} cy={278} r={4.5} fill={C.amber} />
      <Tag x={305} y={262} anchor="middle" fill={C.amber} size={9}>
        bounce
      </Tag>
      <Tag x={350} y={248} fill={C.amber} size={9}>
        longer indirect route
      </Tag>

      {/* range strip */}
      <rect x={24} y={324} width={672} height={76} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={346} fill={C.faint} size={9}>
        RANGE AT THE SIGN (OFFSET EXAGGERATED)
      </Tag>
      <line x1={80} y1={374} x2={620} y2={374} stroke={C.borderStrong} />
      <line x1={360} y1={356} x2={360} y2={386} stroke={C.green} strokeWidth={3} />
      <Tag x={360} y={404} anchor="middle" fill={C.green} size={9}>
        true sign
      </Tag>
      <line x1={360 + offsetPx} y1={356} x2={360 + offsetPx} y2={386} stroke={C.accent} strokeWidth={3} />
      <Tag x={360 + offsetPx} y={404} anchor="middle" fill={C.accentInk} size={9}>
        ghost
      </Tag>
      <Tag x={640} y={362} anchor="end" fill={C.faint} size={8.8}>
        cm–dm, not metres
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   11 · Multipath ghost with a longer detour
   -------------------------------------------------------------------------- */
function MultiBounce() {
  const [offset, setOffset] = useState(3);
  const extra = offset * 2;
  const signPx = 420;
  const ghostPx = signPx + offset * 30;
  return (
    <SceneShell
      label="A metre-scale multipath ghost requires a much longer indirect path"
      controls={
        <Slider
          label="Ghost offset behind sign ΔR"
          value={offset}
          min={0.5}
          max={4}
          step={0.1}
          display={`${offset.toFixed(1)} m`}
          onChange={setOffset}
        />
      }
    >
      <rect x={24} y={24} width={672} height={82} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={48} fill={C.faint} size={9}>
        GHOST OFFSET ΔR
      </Tag>
      <text x={44} y={78} fill={C.text} fontSize={21} fontFamily={MONO} fontWeight={600}>
        {`${offset.toFixed(1)} m`}
      </text>
      <Tag x={320} y={48} fill={C.faint} size={9}>
        REQUIRED EXTRA PATH = 2 · ΔR
      </Tag>
      <text x={320} y={78} fill={C.accentInk} fontSize={21} fontFamily={MONO} fontWeight={600}>
        {`${extra.toFixed(1)} m`}
      </text>
      <Tag x={594} y={78} fill={C.amber} size={9.5}>
        multiple bounces
      </Tag>

      <line x1={24} y1={284} x2={696} y2={284} stroke={C.borderStrong} strokeWidth={2} />
      <Tag x={676} y={304} anchor="end" fill={C.faint} size={9}>
        wet, mirror-like road
      </Tag>

      <rect x={34} y={120} width={52} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={60} y={141} anchor="middle" size={8.8} fill={C.text}>
        LiDAR
      </Tag>

      {/* longer indirect route via road and a secondary reflector */}
      <polyline points="86,146 190,284 340,142 420,156" fill="none" stroke={C.amber} strokeWidth={1.8} markerEnd="url(#vl-arw-a)" />
      <polyline points="420,170 340,142 190,284" fill="none" stroke={C.accent} strokeWidth={1.4} opacity={0.55} strokeDasharray="4 4" />
      <circle cx={190} cy={284} r={4} fill={C.amber} />
      <rect x={328} y={112} width={24} height={60} rx={3} fill={C.violet} opacity={0.55} />
      <Tag x={340} y={104} anchor="middle" fill={C.violet} size={8.8}>
        secondary reflector
      </Tag>

      {/* real sign */}
      <line x1={signPx} y1={104} x2={signPx} y2={284} stroke={C.borderStrong} strokeWidth={1.5} />
      <rect x={signPx - 11} y={114} width={22} height={74} rx={3} fill={C.green} />
      <Tag x={signPx} y={96} anchor="middle" fill={C.green} size={9.5}>
        sign at 40 m
      </Tag>

      {/* ghost */}
      <rect x={ghostPx - 12} y={124} width={24} height={66} rx={4} fill="none" stroke={C.red} strokeDasharray="4 4" />
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx={ghostPx + Math.sin(i * 2.4) * 6} cy={132 + i * 7.5} r={2.2} fill={C.red} />
      ))}
      <Tag x={ghostPx} y={112} anchor="middle" fill={C.red} size={9.5}>
        ghost
      </Tag>

      {/* range axis */}
      <rect x={24} y={326} width={672} height={74} rx={12} fill={C.surface2} stroke={C.border} />
      <line x1={360} y1={374} x2={650} y2={374} stroke={C.borderStrong} />
      <line x1={signPx + 20} y1={364} x2={signPx + 20} y2={384} stroke={C.green} strokeWidth={3} />
      <Tag x={signPx + 20} y={398} anchor="middle" fill={C.green} size={9}>
        40 m
      </Tag>
      <line x1={signPx + 20 + offset * 30} y1={364} x2={signPx + 20 + offset * 30} y2={384} stroke={C.red} strokeWidth={3} />
      <Tag x={signPx + 20 + offset * 30} y={398} anchor="middle" fill={C.red} size={9}>
        {`${(40 + offset).toFixed(1)} m`}
      </Tag>
      <Tag x={44} y={350} fill={C.faint} size={8.8} mono={false}>
        A 2–4 m ghost needs 4–8 m of extra path—more than one short road–sign bounce.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   12 · Artifact triage
   -------------------------------------------------------------------------- */
type TriageKind = 'bloom' | 'ghost' | 'mixed' | 'crosstalk';

const TRIAGE: Record<TriageKind, { label: string; signature: string; mechanism: string; fix: string }> = {
  bloom: {
    label: 'Blooming',
    signature: 'High-intensity seed + halo at adjacent angles, range ≈ seed range.',
    mechanism: 'Receiver overload spills energy into neighbouring channels.',
    fix: 'HDR / attenuation / anti-blooming, then neighbour-aware filtering.',
  },
  ghost: {
    label: 'Multipath ghost',
    signature: 'Detached duplicate at greater range, coupled to a strong reflector.',
    mechanism: 'Indirect optical path (road, glass, metal) reports longer time of flight.',
    fix: 'Multi-echo cues, ray consistency, temporal geometry—not intensity cuts.',
  },
  mixed: {
    label: 'Mixed pixel',
    signature: 'Flying points between two depths at an object edge.',
    mechanism: 'One footprint straddles near and far surfaces and blends their ranges.',
    fix: 'Edge-aware filtering, smaller footprint, or multi-return waveform processing.',
  },
  crosstalk: {
    label: 'Interference',
    signature: 'Sparse, non-coherent points, not forming a surface around the seed.',
    mechanism: 'Another emitter or electrical/optical channel coupling corrupts returns.',
    fix: 'Pulse coding / PRF randomisation, shielding, spatio-temporal filtering.',
  },
};

function ArtifactTriage() {
  const [kind, setKind] = useState<TriageKind>('bloom');
  const info = TRIAGE[kind];
  return (
    <SceneShell
      label="Four artifact patterns shown as distinct point-cloud geometries"
      controls={
        <div className="vl-segmented" role="group" aria-label="Artifact pattern">
          {(Object.keys(TRIAGE) as TriageKind[]).map((key) => (
            <button
              key={key}
              type="button"
              className={kind === key ? 'is-active' : ''}
              aria-pressed={kind === key}
              onClick={() => setKind(key)}
            >
              {TRIAGE[key].label}
            </button>
          ))}
        </div>
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        Classify by the geometry of the extra return relative to the real target
      </Tag>
      <rect x={24} y={44} width={672} height={214} rx={14} fill={C.surface} stroke={C.border} />

      {kind === 'bloom' && (
        <>
          <rect x={340} y={92} width={34} height={118} rx={4} fill={C.amber} />
          {Array.from({ length: 26 }, (_, i) => {
            const angle = i * 1.7;
            const x = 357 + Math.cos(angle) * (28 + (i % 4) * 9);
            const y = 150 + Math.sin(angle) * (46 + (i % 3) * 8);
            return <circle key={i} cx={x} cy={y} r={2.3} fill={C.amber} opacity={0.7} />;
          })}
          <line x1={140} y1={150} x2={340} y2={150} stroke={C.borderStrong} strokeDasharray="4 4" />
          <Tag x={140} y={136} fill={C.faint} size={9}>from LiDAR</Tag>
          <Tag x={357} y={80} anchor="middle" fill={C.amber} size={9.5}>saturated seed</Tag>
          <Tag x={470} y={150} fill={C.amber} size={9.5}>halo at ≈ same range</Tag>
        </>
      )}
      {kind === 'ghost' && (
        <>
          <rect x={250} y={100} width={28} height={100} rx={4} fill={C.green} />
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={414 + Math.sin(i * 2.3) * 8} cy={106 + i * 8.4} r={2.4} fill={C.red} />
          ))}
          <line x1={278} y1={150} x2={414} y2={150} stroke={C.red} strokeDasharray="5 4" />
          <Tag x={264} y={88} anchor="middle" fill={C.green} size={9.5}>real sign</Tag>
          <Tag x={414} y={88} anchor="middle" fill={C.red} size={9.5}>detached ghost</Tag>
          <Tag x={346} y={140} anchor="middle" fill={C.red} size={8.8}>greater range</Tag>
        </>
      )}
      {kind === 'mixed' && (
        <>
          <rect x={250} y={92} width={28} height={104} rx={4} fill={C.green} />
          <line x1={500} y1={84} x2={500} y2={214} stroke={C.green} strokeWidth={3} />
          {Array.from({ length: 18 }, (_, i) => (
            <circle
              key={i}
              cx={292 + i * 11.5}
              cy={126 + Math.sin(i * 1.1) * 34 + (i % 3) * 6}
              r={2.2}
              fill={C.violet}
            />
          ))}
          <Tag x={264} y={214} anchor="middle" fill={C.green} size={9}>near edge</Tag>
          <Tag x={500} y={230} anchor="middle" fill={C.green} size={9}>background</Tag>
          <Tag x={392} y={90} anchor="middle" fill={C.violet} size={9.5}>blended flying points</Tag>
        </>
      )}
      {kind === 'crosstalk' && (
        <>
          <rect x={330} y={104} width={24} height={90} rx={4} fill={C.amber} />
          {Array.from({ length: 18 }, (_, i) => (
            <circle
              key={i}
              cx={180 + ((i * 97) % 430)}
              cy={72 + ((i * 61) % 150)}
              r={2.2}
              fill={C.sky}
            />
          ))}
          <Tag x={342} y={92} anchor="middle" fill={C.amber} size={9.5}>strong return</Tag>
          <Tag x={400} y={214} anchor="middle" fill={C.sky} size={9.5}>sparse points, no surface</Tag>
        </>
      )}

      <rect x={24} y={276} width={672} height={122} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={302} fill={C.accentInk} size={10}>
        {info.label.toUpperCase()}
      </Tag>
      <Tag x={44} y={326} fill={C.faint} size={8.8}>SIGNATURE</Tag>
      <Tag x={44} y={344} fill={C.text} size={10} mono={false}>
        {info.signature}
      </Tag>
      <Tag x={44} y={368} fill={C.faint} size={8.8}>MECHANISM</Tag>
      <Tag x={44} y={386} fill={C.muted} size={10} mono={false}>
        {info.mechanism}
      </Tag>
      <Tag x={392} y={368} fill={C.faint} size={8.8}>FIRST MITIGATION</Tag>
      <Tag x={392} y={386} fill={C.muted} size={9.5} mono={false}>
        {info.fix}
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   13 · Glass layers
   -------------------------------------------------------------------------- */
function GlassLayers() {
  const [panes, setPanes] = useState(1);
  const pxPerM = 75;
  const rangeX = (m: number) => 60 + (m - 10) * pxPerM;
  return (
    <SceneShell
      label="Glass returns surface, interior, and inter-pane ghost layers"
      controls={
        <div className="vl-segmented" role="group" aria-label="Glass panes">
          {[1, 2, 3].map((count) => (
            <button
              key={count}
              type="button"
              className={panes === count ? 'is-active' : ''}
              aria-pressed={panes === count}
              onClick={() => setPanes(count)}
            >
              {count} {count === 1 ? 'pane' : 'panes'}
            </button>
          ))}
        </div>
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        Each air–glass interface reflects a few percent and transmits the rest
      </Tag>

      <rect x={34} y={168} width={52} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={60} y={189} anchor="middle" size={8.8} fill={C.text}>
        LiDAR
      </Tag>

      {/* glass panes */}
      {Array.from({ length: panes }, (_, i) => {
        const x = 200 + i * 22;
        return (
          <g key={i}>
            <rect x={x} y={84} width={10} height={196} rx={2} fill={C.sky} opacity={0.28} stroke={C.sky} strokeWidth={1} />
            <Tag x={x + 5} y={74} anchor="middle" fill={C.sky} size={8.5}>
              {`pane ${i + 1}`}
            </Tag>
          </g>
        );
      })}
      {/* interior object */}
      <rect x={470} y={130} width={46} height={104} rx={6} fill={C.amber} opacity={0.55} />
      <Tag x={493} y={120} anchor="middle" fill={C.amber} size={9}>
        interior object
      </Tag>

      {/* rays: surface reflection, transmitted, and internal bounce */}
      <line x1={86} y1={182} x2={200} y2={160} stroke={C.accent} strokeWidth={1.4} markerEnd="url(#vl-arw-a)" />
      <line x1={200 + (panes - 1) * 22} y1={172} x2={470} y2={184} stroke={C.amber} strokeWidth={1.4} strokeDasharray="5 4" />
      <line x1={200} y1={154} x2={80} y2={172} stroke={C.green} strokeWidth={1.4} markerEnd="url(#vl-arw-g)" />
      {panes > 1 && (
        <polyline
          points={`${200 + (panes - 1) * 22},150 214,148 ${200 + (panes - 1) * 22},140`}
          fill="none"
          stroke={C.red}
          strokeWidth={1.4}
          strokeDasharray="3 3"
        />
      )}
      <Tag x={270} y={112} fill={C.accentInk} size={9}>
        surface reflection
      </Tag>
      <Tag x={420} y={216} fill={C.amber} size={9}>
        transmitted light
      </Tag>

      {/* range return strip */}
      <rect x={24} y={300} width={672} height={100} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={322} fill={C.faint} size={9}>
        RETURNS BY APPARENT RANGE (SCHEMATIC)
      </Tag>
      <line x1={60} y1={362} x2={660} y2={362} stroke={C.borderStrong} />
      {[10, 12, 14, 16, 18].map((m) => (
        <g key={m}>
          <line x1={rangeX(m)} y1={356} x2={rangeX(m)} y2={368} stroke={C.borderStrong} />
          <Tag x={rangeX(m)} y={382} anchor="middle" size={8.5} fill={C.faint}>
            {`${m} m`}
          </Tag>
        </g>
      ))}
      {/* surface return */}
      <line x1={rangeX(12)} y1={338} x2={rangeX(12)} y2={362} stroke={C.green} strokeWidth={3} />
      <circle cx={rangeX(12)} cy={342} r={3.5} fill={C.green} />
      {/* interior object */}
      <line x1={rangeX(15.5)} y1={338} x2={rangeX(15.5)} y2={362} stroke={C.amber} strokeWidth={3} />
      <circle cx={rangeX(15.5)} cy={342} r={3.5} fill={C.amber} />
      {/* inter-pane ghosts */}
      {Array.from({ length: panes - 1 }, (_, i) => {
        const m = 12.35 + i * 0.45;
        return (
          <g key={i}>
            <line x1={rangeX(m)} y1={346} x2={rangeX(m)} y2={362} stroke={C.red} strokeWidth={2.5} strokeDasharray="3 3" />
            <circle cx={rangeX(m)} cy={350} r={3} fill={C.red} />
          </g>
        );
      })}
      <Tag x={640} y={322} anchor="end" fill={C.faint} size={8.8}>
        {panes === 1
          ? 'surface + interior'
          : panes === 2
            ? '+ 1 ghost layer'
            : '+ 2 ghost layers'}
      </Tag>
      <Tag x={42} y={396} fill={C.red} size={8.8} mono={false}>
        A void behind glass is not proof of free space.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   14 · Diagnose ghost behind sign
   -------------------------------------------------------------------------- */
function GhostDiagnose() {
  const [weather, setWeather] = useState<'dry' | 'wet'>('wet');
  const wet = weather === 'wet';
  return (
    <SceneShell
      label="Wet-road ghost behind a retroreflective sign, separated into blooming halo and multipath cluster"
      controls={
        <div className="vl-segmented" role="group" aria-label="Road condition">
          <button type="button" className={!wet ? 'is-active' : ''} aria-pressed={!wet} onClick={() => setWeather('dry')}>
            Dry road
          </button>
          <button type="button" className={wet ? 'is-active' : ''} aria-pressed={wet} onClick={() => setWeather('wet')}>
            Wet road
          </button>
        </div>
      }
    >
      <Tag x={24} y={30} fill={C.faint}>
        Two artifacts are superimposed: a near halo and a detached far cluster
      </Tag>
      <line x1={24} y1={300} x2={696} y2={300} stroke={wet ? C.sky : C.borderStrong} strokeWidth={wet ? 3 : 2} />
      <Tag x={672} y={322} anchor="end" fill={wet ? C.sky : C.faint} size={9}>
        {wet ? 'wet road → specular reflections' : 'dry road → diffuse reflection'}
      </Tag>

      <rect x={34} y={174} width={52} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={60} y={195} anchor="middle" size={8.8} fill={C.text}>
        LiDAR
      </Tag>

      {/* sign */}
      <rect x={320} y={104} width={22} height={92} rx={3} fill={C.amber} />
      <line x1={331} y1={96} x2={331} y2={300} stroke={C.borderStrong} strokeWidth={1.5} />
      <Tag x={331} y={86} anchor="middle" fill={C.amber} size={9.5}>
        sign (40–60 m)
      </Tag>

      {/* halo around sign */}
      {Array.from({ length: 22 }, (_, i) => (
        <circle
          key={i}
          cx={331 + Math.cos(i * 1.8) * (22 + (i % 4) * 7)}
          cy={150 + Math.sin(i * 2.6) * (38 + (i % 3) * 7)}
          r={2.2}
          fill={C.amber}
          opacity={0.78}
        />
      ))}
      <Tag x={230} y={66} anchor="middle" fill={C.amber} size={9}>
        halo: shares range → bloom
      </Tag>
      <line x1={270} y1={72} x2={312} y2={126} stroke={C.amber} strokeDasharray="3 4" opacity={0.6} />

      {/* ghost behind sign only when wet */}
      {wet ? (
        <>
          {Array.from({ length: 18 }, (_, i) => (
            <circle
              key={i}
              cx={492 + Math.sin(i * 2.4) * 10}
              cy={116 + i * 5.4}
              r={2.4}
              fill={C.red}
            />
          ))}
          <line x1={342} y1={166} x2={480} y2={166} stroke={C.red} strokeDasharray="5 4" opacity={0.6} />
          <Tag x={492} y={86} anchor="middle" fill={C.red} size={9.5}>
            ghost: 2–4 m behind, wet only
          </Tag>
          <Tag x={416} y={154} anchor="middle" fill={C.red} size={8.8}>
            longer indirect path
          </Tag>
          {/* wet-road reflection path hint */}
          <polyline points="86,206 230,300 492,196" fill="none" stroke={C.red} strokeWidth={1.4} opacity={0.45} strokeDasharray="4 4" />
        </>
      ) : (
        <>
          <Tag x={492} y={140} anchor="middle" fill={C.green} size={9.5}>
            no ghost on dry road
          </Tag>
          <Tag x={492} y={160} anchor="middle" fill={C.faint} size={8.8}>
            halo still present
          </Tag>
        </>
      )}

      <rect x={24} y={338} width={320} height={62} rx={11} fill={C.surface2} stroke={C.border} />
      <Tag x={40} y={358} fill={C.amber} size={8.8}>
        NEAR ARTIFACT — BLOOM
      </Tag>
      <Tag x={40} y={378} fill={C.text} size={9.5} mono={false}>
        High-intensity seed + adjacent-angle halo; shares the sign’s range.
      </Tag>
      <Tag x={40} y={392} fill={C.faint} size={8.5}>
        Wet or dry, it follows receiver overload.
      </Tag>

      <rect x={360} y={338} width={336} height={62} rx={11} fill={C.surface2} stroke={C.border} />
      <Tag x={376} y={358} fill={C.red} size={8.8}>
        FAR ARTIFACT — MULTIPATH GHOST
      </Tag>
      <Tag x={376} y={378} fill={C.text} size={9.5} mono={false}>
        {wet
          ? 'Detached cluster 2–4 m behind; needs a longer indirect path.'
          : 'Absent when the road is dry: the geometry needed specular wet asphalt.'}
      </Tag>
      <Tag x={376} y={392} fill={C.faint} size={8.5}>
        A 2–4 m offset requires 4–8 m of excess path.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   15 · Mitigations
   -------------------------------------------------------------------------- */
function GhostMitigate() {
  const [hdr, setHdr] = useState(false);
  const [multiEcho, setMultiEcho] = useState(false);
  const [geometry, setGeometry] = useState(false);
  const halo = !hdr;
  const ghost = !multiEcho;
  const ghostRejected = ghost && geometry;
  return (
    <SceneShell
      label="Toggling anti-blooming, multi-echo, and geometric consistency mitigations"
      controls={
        <>
          <Chip active={hdr} onClick={() => setHdr((value) => !value)}>
            HDR / anti-blooming
          </Chip>
          <Chip active={multiEcho} onClick={() => setMultiEcho((value) => !value)}>
            Multi-echo / waveform
          </Chip>
          <Chip active={geometry} onClick={() => setGeometry((value) => !value)}>
            Ray / geometry consistency
          </Chip>
        </>
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        Toggle mitigations — each attacks a different part of the problem
      </Tag>

      <rect x={34} y={164} width={52} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={60} y={185} anchor="middle" size={8.8} fill={C.text}>
        LiDAR
      </Tag>
      <rect x={330} y={98} width={22} height={102} rx={3} fill={C.amber} />
      <Tag x={341} y={86} anchor="middle" fill={C.amber} size={9.5}>
        real sign
      </Tag>

      {/* halo */}
      {halo &&
        Array.from({ length: 22 }, (_, i) => (
          <circle
            key={i}
            cx={341 + Math.cos(i * 1.8) * (22 + (i % 4) * 7)}
            cy={148 + Math.sin(i * 2.6) * (40 + (i % 3) * 7)}
            r={2.2}
            fill={C.amber}
            opacity={0.78}
          />
        ))}
      <Tag x={250} y={62} anchor="middle" fill={halo ? C.amber : C.green} size={9}>
        {halo ? 'halo present' : 'halo removed by HDR / anti-blooming'}
      </Tag>

      {/* ghost */}
      {ghost && (
        <g opacity={ghostRejected ? 0.28 : 1}>
          {Array.from({ length: 18 }, (_, i) => (
            <circle
              key={i}
              cx={524 + Math.sin(i * 2.4) * 10}
              cy={112 + i * 5.6}
              r={2.4}
              fill={C.red}
            />
          ))}
          <line x1={516} y1={84} x2={532} y2={210} stroke={C.red} strokeDasharray="3 3" opacity={0.6} />
        </g>
      )}
      {ghost && ghostRejected && (
        <Tag x={524} y={230} anchor="middle" fill={C.red} size={9}>
          rejected by ray / geometry test
        </Tag>
      )}
      {!ghost && (
        <Tag x={524} y={150} anchor="middle" fill={C.green} size={9.5}>
          ghost path separated
        </Tag>
      )}
      <Tag x={524} y={62} anchor="middle" fill={ghost && !ghostRejected ? C.red : C.green} size={9}>
        {!ghost
          ? 'multi-echo separates the longer path'
          : ghostRejected
            ? 'geometry suppresses the detached cluster'
            : 'ghost remains'}
      </Tag>

      <rect x={24} y={262} width={672} height={136} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={44} y={286} fill={C.faint} size={9}>
        WHAT EACH MITIGATION TARGETS
      </Tag>
      <Tag x={44} y={312} fill={hdr ? C.green : C.text} size={10}>
        {`${hdr ? '✓' : '○'} HDR / anti-blooming → removes the near halo from receiver saturation.`}
      </Tag>
      <Tag x={44} y={336} fill={multiEcho ? C.green : C.text} size={10}>
        {`${multiEcho ? '✓' : '○'} Multi-echo / waveform → separates direct and indirect echo arrival times.`}
      </Tag>
      <Tag x={44} y={360} fill={geometry ? C.green : C.text} size={10}>
        {`${geometry ? '✓' : '○'} Ray / geometry consistency → rejects detached components behind a reflector.`}
      </Tag>
      <Tag x={44} y={384} fill={C.faint} size={8.8} mono={false}>
        Intensity-only thresholds are brittle: real signs are bright too.
      </Tag>
    </SceneShell>
  );
}

export const artifactScenes = {
  'artifact-direct': ArtifactDirect,
  'single-bounce': SingleBounce,
  'multi-bounce': MultiBounce,
  'artifact-triage': ArtifactTriage,
  'glass-layers': GlassLayers,
  'ghost-diagnose': GhostDiagnose,
  'ghost-mitigate': GhostMitigate,
};
