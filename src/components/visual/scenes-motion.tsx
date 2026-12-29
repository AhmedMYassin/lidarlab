import { useState } from 'react';
import { C, MONO, SceneShell, Segmented, Slider, Tag } from './kit';

/* --------------------------------------------------------------------------
   16 · A scan lasts 100 ms
   -------------------------------------------------------------------------- */
function ScanTimeline() {
  const [speed, setSpeed] = useState(90);
  const v = speed / 3.6;
  const travel = v * 0.1;
  const pxPerM = 88;
  const startX = 170;
  const endX = startX + travel * pxPerM;
  const rays = 11;
  return (
    <SceneShell
      label="A 100 millisecond scan sweeps across azimuths while the vehicle travels"
      controls={
        <Slider label="Vehicle speed" value={speed} min={20} max={130} step={5} display={`${speed} km/h`} onChange={setSpeed} />
      }
    >
      <rect x={24} y={22} width={672} height={86} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={46} fill={C.faint} size={9}>
        SPEED
      </Tag>
      <text x={42} y={76} fill={C.text} fontSize={20} fontFamily={MONO} fontWeight={600}>
        {`${v.toFixed(1)} m/s`}
      </text>
      <Tag x={250} y={46} fill={C.faint} size={9}>
        TRAVEL DURING ONE 100 ms SCAN
      </Tag>
      <text x={250} y={76} fill={C.accentInk} fontSize={20} fontFamily={MONO} fontWeight={600}>
        {`${travel.toFixed(2)} m`}
      </text>
      <Tag x={520} y={46} fill={C.faint} size={9}>
        POSE RATE
      </Tag>
      <Tag x={520} y={76} fill={C.amber} size={11}>
        100 Hz = every 10 ms
      </Tag>

      {/* vehicle trajectory */}
      <line x1={100} y1={168} x2={640} y2={168} stroke={C.border} />
      <line x1={startX} y1={150} x2={endX} y2={150} stroke={C.accent} strokeWidth={2} markerEnd="url(#vl-arw-a)" />
      <rect x={startX - 18} y={140} width={36} height={18} rx={4} fill={C.surface3} stroke={C.green} />
      <rect x={endX - 18} y={140} width={36} height={18} rx={4} fill="none" stroke={C.accent} strokeDasharray="3 3" />
      <Tag x={startX - 18} y={132} anchor="middle" fill={C.green} size={9}>
        t = 0
      </Tag>
      <Tag x={endX} y={132} anchor="middle" fill={C.accentInk} size={9}>
        t = 100 ms
      </Tag>
      <Tag x={(startX + endX) / 2} y={190} anchor="middle" fill={C.muted} size={9.5}>
        {`${travel.toFixed(2)} m travelled while the scan is still being collected`}
      </Tag>

      {/* sweep rays from sensor */}
      {Array.from({ length: rays }, (_, i) => {
        const t = i / (rays - 1);
        const angle = (-62 + t * 124) * (Math.PI / 180);
        const sx = startX;
        const sy = 270;
        const radius = 150;
        const ex = sx + Math.cos(angle) * radius;
        const ey = sy + Math.sin(angle) * radius;
        return (
          <g key={i}>
            <line
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              stroke={t < 0.5 ? C.accent : C.amber}
              strokeWidth={1.1}
              opacity={0.35 + t * 0.55}
            />
            <circle cx={ex} cy={ey} r={2.6} fill={t < 0.5 ? C.accent : C.amber} />
          </g>
        );
      })}
      <circle cx={startX} cy={270} r={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={startX} y={294} anchor="middle" fill={C.text} size={8.8}>
        LiDAR
      </Tag>
      <Tag x={580} y={292} anchor="end" fill={C.faint} size={8.8}>
        Sweep fans across azimuth: early rays → late rays
      </Tag>

      {/* timeline */}
      <rect x={24} y={318} width={672} height={82} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={338} fill={C.faint} size={8.8}>
        ONE 10 Hz SCAN = 100 ms · orange ticks = 10 ms pose samples
      </Tag>
      <line x1={70} y1={370} x2={650} y2={370} stroke={C.borderStrong} />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 70 + i * 58;
        const major = i === 0 || i === 5 || i === 10;
        return (
          <g key={i}>
            <line x1={x} y1={major ? 358 : 363} x2={x} y2={major ? 382 : 377} stroke={major ? C.borderStrong : C.amber} strokeWidth={major ? 1.5 : 1.1} />
            {major && (
              <Tag x={x} y={396} anchor="middle" fill={C.faint} size={8.8}>
                {i * 10} ms
              </Tag>
            )}
          </g>
        );
      })}
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   17 · Translation shear
   -------------------------------------------------------------------------- */
function TranslationShear() {
  const [speed, setSpeed] = useState(90);
  const [mode, setMode] = useState<'start' | 'deskew'>('start');
  const travel = (speed / 3.6) * 0.1;
  const pxPerM = 80;
  const wallX = 470;
  const deskewed = mode === 'deskew';
  return (
    <SceneShell
      label="Using one scan-start pose turns a flat wall into a range ramp"
      controls={
        <>
          <Slider label="Vehicle speed" value={speed} min={20} max={130} step={5} display={`${speed} km/h`} onChange={setSpeed} />
          <Segmented<'start' | 'deskew'>
            label="Pose used per point"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'start', label: 'Single scan-start pose' },
              { value: 'deskew', label: 'Deskew per point' },
            ]}
          />
        </>
      }
    >
      <rect x={24} y={22} width={672} height={82} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={46} fill={C.faint} size={9}>
        MAX PLACEMENT ERROR
      </Tag>
      <text x={42} y={76} fill={deskewed ? C.green : C.accentInk} fontSize={20} fontFamily={MONO} fontWeight={600}>
        {deskewed ? '0.00 m (flat wall)' : `${travel.toFixed(2)} m end-to-end shear`}
      </text>
      <Tag x={360} y={46} fill={C.faint} size={9}>
        SCAN DURATION
      </Tag>
      <Tag x={360} y={74} fill={C.text} size={11}>
        100 ms
      </Tag>
      <Tag x={510} y={46} fill={C.faint} size={9}>
        MODE
      </Tag>
      <Tag x={510} y={74} fill={deskewed ? C.green : C.amber} size={10}>
        {deskewed ? 'per-point timestamp' : 'one global pose'}
      </Tag>

      {/* wall */}
      <line x1={wallX} y1={112} x2={wallX} y2={348} stroke={C.green} strokeDasharray="6 5" strokeWidth={1.6} />
      <Tag x={wallX} y={102} anchor="middle" fill={C.green} size={9}>
        true flat wall
      </Tag>

      {/* measured points across the scan */}
      {Array.from({ length: 27 }, (_, i) => {
        const t = i / 26;
        const y = 120 + t * 220;
        const x = deskewed ? wallX : wallX - travel * t * pxPerM;
        return <circle key={i} cx={x} cy={y} r={3} fill={deskewed ? C.green : C.accent} opacity={0.9} />;
      })}
      {!deskewed && <line x1={wallX} y1={120} x2={wallX - travel * pxPerM} y2={340} stroke={C.accent} strokeWidth={1.2} opacity={0.5} />}

      {/* sensor */}
      <rect x={54} y={184} width={54} height={34} rx={7} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={81} y={205} anchor="middle" size={8.8} fill={C.text}>
        LiDAR
      </Tag>
      <line x1={112} y1={196} x2={wallX - travel * pxPerM} y2={196} stroke={C.borderStrong} strokeDasharray="3 5" />
      <Tag x={696} y={332} anchor="end" fill={C.faint} size={8.8}>
        schematic · lateral axis not to scale
      </Tag>

      <rect x={24} y={366} width={672} height={36} rx={10} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={389} fill={C.muted} size={9.5} mono={false}>
        {deskewed
          ? 'Each point uses the pose at its own timestamp → the wall returns to a flat plane.'
          : 'Points collected late in the scan are placed using the scan-start pose → the wall becomes a ramp.'}
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   18 · Yaw shear
   -------------------------------------------------------------------------- */
function YawShear() {
  const [yawRate, setYawRate] = useState(15);
  const [mode, setMode] = useState<'start' | 'deskew'>('start');
  const accumulated = yawRate * 0.1;
  const deskewed = mode === 'deskew';
  const sx = 140;
  const sy = 210;
  const wallX = 540;
  const maxRad = (accumulated * Math.PI) / 180;
  // Schematic: rotation is exaggerated so a 1–3° accumulation is legible.
  const visualGain = 4;
  return (
    <SceneShell
      label="Yaw during a scan fans a flat wall when one pose is used"
      controls={
        <>
          <Slider label="Yaw rate during scan" value={yawRate} min={0} max={30} step={1} display={`${yawRate} °/s`} onChange={setYawRate} />
          <Segmented<'start' | 'deskew'>
            label="Pose used per point"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'start', label: 'Single scan-start pose' },
              { value: 'deskew', label: 'Deskew per point' },
            ]}
          />
        </>
      }
    >
      <rect x={24} y={22} width={672} height={82} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={46} fill={C.faint} size={9}>
        ACCUMULATED YAW OVER 100 ms
      </Tag>
      <text x={42} y={76} fill={deskewed ? C.green : C.accentInk} fontSize={20} fontFamily={MONO} fontWeight={600}>
        {`${accumulated.toFixed(2)}°`}
      </text>
      <Tag x={340} y={46} fill={C.faint} size={9}>
        WALL BEHAVIOUR
      </Tag>
      <Tag x={340} y={73} fill={deskewed ? C.green : C.amber} size={10}>
        {deskewed ? 'straight wall restored' : yawRate === 0 ? 'no yaw → no fan' : 'wall rotated/fanned'}
      </Tag>
      <Tag x={612} y={46} fill={C.faint} size={9}>
        POSE
      </Tag>
      <Tag x={612} y={73} fill={C.text} size={9.5}>
        {deskewed ? 'per point' : 'scan start'}
      </Tag>

      {/* sensor */}
      <circle cx={sx} cy={sy} r={8} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={sx} y={sy + 26} anchor="middle" fill={C.text} size={8.8}>
        LiDAR
      </Tag>
      <line x1={sx} y1={sy} x2={sx + 46} y2={sy} stroke={C.faint} strokeDasharray="3 3" />
      <Tag x={sx + 50} y={sy - 7} fill={C.faint} size={8.5}>
        start heading
      </Tag>

      {/* true wall */}
      <line x1={wallX} y1={118} x2={wallX} y2={342} stroke={C.green} strokeDasharray="6 5" strokeWidth={1.6} />
      <Tag x={wallX - 9} y={132} anchor="end" fill={C.green} size={8.8}>
        true wall at 30 m
      </Tag>

      {/* measured wall */}
      {Array.from({ length: 23 }, (_, i) => {
        const t = i / 22;
        const yTrue = 86 + t * 248;
        const dx = wallX - sx;
        const dy = yTrue - sy;
        const angle = deskewed ? 0 : -maxRad * t * visualGain;
        const rx = dx * Math.cos(angle) - dy * Math.sin(angle);
        const ry = dx * Math.sin(angle) + dy * Math.cos(angle);
        return <circle key={i} cx={sx + rx} cy={sy + ry} r={3} fill={deskewed ? C.green : C.accent} opacity={0.9} />;
      })}
      {!deskewed && yawRate > 0 && (
        <polyline
          points={Array.from({ length: 23 }, (_, i) => {
            const t = i / 22;
            const yTrue = 86 + t * 248;
            const dx = wallX - sx;
            const dy = yTrue - sy;
            const angle = -maxRad * t * visualGain;
            const rx = dx * Math.cos(angle) - dy * Math.sin(angle);
            const ry = dx * Math.sin(angle) + dy * Math.cos(angle);
            return `${sx + rx},${sy + ry}`;
          }).join(' ')}
          fill="none"
          stroke={C.accent}
          strokeWidth={1.2}
          opacity={0.5}
        />
      )}

      <Tag x={696} y={360} anchor="end" fill={C.faint} size={8.5}>
        schematic · rotation exaggerated ×{visualGain}
      </Tag>
      <rect x={24} y={368} width={672} height={34} rx={10} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={389} fill={C.muted} size={9.5} mono={false}>
        {deskewed
          ? 'Each azimuth uses the heading at its capture time → geometry stays square.'
          : 'Late points come from a rotated vehicle: the wall fans and a fitted ground plane tilts.'}
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   19 · Deskew transform
   -------------------------------------------------------------------------- */
function DeskewTransform() {
  const [tMs, setTMs] = useState(50);
  const speed = 25; // m/s, the 90 km/h example
  const pxPerM = 80;
  const startX = 110;
  const endX = startX + speed * 0.1 * pxPerM;
  const markerX = startX + speed * (tMs / 1000) * pxPerM;
  const poseIndex = Math.floor(tMs / 10);
  const lower = Math.min(poseIndex * 10, 90);
  const upper = lower + 10;
  const xPos = speed * (tMs / 1000);
  return (
    <SceneShell
      label="Per-point ego pose interpolation and transform chain into a common reference frame"
      controls={
        <Slider label="Point capture time t_i" value={tMs} min={0} max={100} step={1} display={`${tMs} ms`} onChange={setTMs} />
      }
    >
      <rect x={24} y={22} width={672} height={80} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={46} fill={C.faint} size={9}>
        POINT TIMESTAMP
      </Tag>
      <text x={42} y={74} fill={C.text} fontSize={19} fontFamily={MONO} fontWeight={600}>
        {`t_i = ${tMs} ms`}
      </text>
      <Tag x={230} y={46} fill={C.faint} size={9}>
        EGO POSITION AT t_i (25 m/s)
      </Tag>
      <text x={230} y={74} fill={C.accentInk} fontSize={19} fontFamily={MONO} fontWeight={600}>
        {`x = ${xPos.toFixed(1)} m`}
      </text>
      <Tag x={500} y={46} fill={C.faint} size={9}>
        POSE INTERPOLATION BRACKET
      </Tag>
      <Tag x={500} y={74} fill={C.amber} size={12}>
        {`${lower}–${upper} ms (100 Hz grid)`}
      </Tag>

      {/* trajectory */}
      <line x1={startX} y1={186} x2={endX} y2={186} stroke={C.borderStrong} />
      {Array.from({ length: 11 }, (_, i) => {
        const x = startX + i * 20;
        const bracketed = i * 10 >= lower && i * 10 <= upper;
        return (
          <g key={i}>
            <line x1={x} y1={bracketed ? 168 : 178} x2={x} y2={bracketed ? 204 : 194} stroke={bracketed ? C.amber : C.borderStrong} strokeWidth={bracketed ? 1.5 : 1.1} />
            {(i === 0 || i === 5 || i === 10) && (
              <Tag x={x} y={216} anchor="middle" fill={C.faint} size={8.5}>
                {`${i * 10} ms`}
              </Tag>
            )}
          </g>
        );
      })}
      <circle cx={markerX} cy={186} r={6.5} fill={C.accent} />
      <Tag x={markerX} y={152} anchor="middle" fill={C.accentInk} size={9}>
        point at t_i
      </Tag>
      <rect x={startX - 18} y={176} width={36} height={18} rx={4} fill="none" stroke={C.green} strokeDasharray="3 3" />
      <Tag x={startX} y={232} anchor="middle" fill={C.faint} size={8.5}>
        t = 0
      </Tag>

      {/* transform chain */}
      {[
        { x: 24, title: 'p_sensor', sub: 'raw return' },
        { x: 196, title: 'T_veh←sensor', sub: 'extrinsic' },
        { x: 368, title: 'T_world←veh(t_i)', sub: 'interpolated pose' },
        { x: 540, title: 'p_common(t_ref)', sub: 'common frame' },
      ].map((box, index) => (
        <g key={box.title}>
          <rect
            x={box.x}
            y={262}
            width={156}
            height={64}
            rx={10}
            fill={index === 2 ? 'var(--accent-soft)' : C.surface2}
            stroke={index === 2 ? C.accent : C.border}
          />
          <text x={box.x + 12} y={288} fill={C.text} fontSize={11.5} fontFamily={MONO} fontWeight={600}>
            {box.title}
          </text>
          <text x={box.x + 12} y={308} fill={C.muted} fontSize={9} fontFamily={MONO}>
            {box.sub}
          </text>
          {index < 3 && (
            <line
              x1={box.x + 158}
              y1={294}
              x2={box.x + 170}
              y2={294}
              stroke={C.accent}
              strokeWidth={1.5}
              markerEnd="url(#vl-arw-a)"
            />
          )}
        </g>
      ))}

      <rect x={24} y={344} width={672} height={56} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={366} fill={C.muted} size={9.5} mono={false}>
        Linear interpolation between the 10 ms poses: residual error grows with acceleration and yaw rate.
      </Tag>
      <Tag x={42} y={386} fill={C.red} size={9}>
        A constant LiDAR–pose clock offset looks exactly like systematic skew or misalignment.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   20 · Pipeline ordering
   -------------------------------------------------------------------------- */
type PipelineMode = 'current' | 'deskewFirst';

const PIPELINE_STEPS: Record<PipelineMode, { name: string; note: string }[]> = {
  current: [
    { name: 'Decode / validate', note: 'packets → points, basic checks' },
    { name: 'ROI + ego mask', note: 'crops using mixed poses' },
    { name: 'Voxelise / downsample', note: 'merges points from different poses' },
    { name: 'Ground segmentation', note: 'plane fitted to twisted ground' },
    { name: 'Outlier / weather removal', note: 'statistics polluted by skew' },
    { name: 'Deskew', note: 'too late: baked decisions cannot be undone' },
    { name: 'Aggregate / detect', note: 'model receives distorted geometry' },
  ],
  deskewFirst: [
    { name: 'Decode / validate', note: 'packets → points, basic checks' },
    { name: 'Deskew', note: 'one common frame using per-point timestamps' },
    { name: 'ROI + ego mask', note: 'consistent geometry' },
    { name: 'Outlier / weather removal', note: 'neighbour statistics are valid' },
    { name: 'Ground segmentation', note: 'flat plane fits flat ground' },
    { name: 'Voxelise / downsample', note: 'centroids computed after motion' },
    { name: 'Aggregate / detect', note: 'detector receives coherent scenes' },
  ],
};

function PipelineOrder() {
  const [mode, setMode] = useState<PipelineMode>('current');
  const steps = PIPELINE_STEPS[mode];
  const deskewIndex = steps.findIndex((step) => step.name === 'Deskew');
  return (
    <SceneShell
      label="Two preprocessing orderings comparing deskew late versus deskew first"
      controls={
        <Segmented<PipelineMode>
          label="Pipeline order"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'current', label: 'A · Deskew late (current)' },
            { value: 'deskewFirst', label: 'B · Deskew first' },
          ]}
        />
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        {mode === 'current'
          ? 'Geometry stages run before motion is removed'
          : 'Every geometry stage sees one coherent frame'}
      </Tag>
      {steps.map((step, index) => {
        const y = 44 + index * 42;
        const beforeDeskew = index < deskewIndex;
        const isDeskew = index === deskewIndex;
        const warn = mode === 'current' && beforeDeskew;
        const good = mode === 'deskewFirst' ? index >= deskewIndex : index > deskewIndex;
        const color = warn ? C.red : good ? C.green : isDeskew ? C.amber : C.muted;
        return (
          <g key={step.name}>
            <rect
              x={24}
              y={y}
              width={672}
              height={34}
              rx={9}
              fill={isDeskew ? 'var(--accent-soft)' : C.surface2}
              stroke={warn ? C.red : isDeskew ? C.accent : C.border}
              strokeOpacity={warn ? 0.5 : 1}
            />
            <circle cx={44} cy={y + 17} r={8} fill={C.surface} stroke={color} strokeWidth={1.4} />
            <text x={44} y={y + 21} textAnchor="middle" fill={color} fontSize={9} fontFamily={MONO} fontWeight={600}>
              {index + 1}
            </text>
            <text x={64} y={y + 21} fill={C.text} fontSize={12.5} fontFamily={MONO} fontWeight={600}>
              {step.name}
            </text>
            <text x={330} y={y + 21} fill={warn ? C.red : good ? C.green : C.muted} fontSize={10} fontFamily="var(--sans)">
              {step.note}
            </text>
          </g>
        );
      })}
      <rect x={24} y={346} width={672} height={56} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={368} fill={mode === 'current' ? C.red : C.green} size={9.5} mono={false}>
        {mode === 'current'
          ? 'Skew makes ground fitting tilt and voxel centroids smear; later deskew cannot recover that.'
          : 'Order protects geometry: deskew happens before any stage that fits or merges geometry.'}
      </Tag>
      <Tag x={42} y={388} fill={C.faint} size={8.8}>
        Defensible order: decode → deskew → ROI/ego → outlier/weather → ground → downsample → aggregate.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   21 · Motion symptoms
   -------------------------------------------------------------------------- */
function MotionSymptoms() {
  const [segment, setSegment] = useState<'straight' | 'turn'>('turn');
  const [deskew, setDeskew] = useState<'early' | 'late'>('late');
  const distorted = segment === 'turn' && deskew === 'late';
  const angle = distorted ? (6 * Math.PI) / 180 : 0;

  const sensor = { x: 500, y: 230 };
  const wallX = 640;
  const wallPoints = Array.from({ length: 17 }, (_, i) => {
    const yTrue = 92 + i * 16;
    const dx = wallX - sensor.x;
    const dy = yTrue - sensor.y;
    const a = -angle * (i / 16);
    return {
      x: sensor.x + dx * Math.cos(a) - dy * Math.sin(a),
      y: sensor.y + dx * Math.sin(a) + dy * Math.cos(a),
    };
  });

  return (
    <SceneShell
      label="Symptom comparison of early versus late deskew on straight and turning segments"
      controls={
        <>
          <Segmented<'straight' | 'turn'>
            label="Driving segment"
            value={segment}
            onChange={setSegment}
            options={[
              { value: 'straight', label: 'Straight' },
              { value: 'turn', label: 'Turn' },
            ]}
          />
          <Segmented<'early' | 'late'>
            label="Deskew timing"
            value={deskew}
            onChange={setDeskew}
            options={[
              { value: 'early', label: 'Deskew early' },
              { value: 'late', label: 'Deskew late' },
            ]}
          />
        </>
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        {deskew === 'late' ? 'LATE DESKEW' : 'DESKEW FIRST'} · {segment === 'turn' ? 'TURN' : 'STRAIGHT'}
      </Tag>

      {/* Ground panel */}
      <rect x={24} y={46} width={320} height={250} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={68} fill={C.faint} size={8.8}>
        GROUND PLANE CROSS-SECTION
      </Tag>
      <line x1={58} y1={210} x2={310} y2={210} stroke={C.green} strokeDasharray="5 5" strokeWidth={1.5} />
      <Tag x={310} y={228} anchor="end" fill={C.green} size={8.5}>
        true ground
      </Tag>
      {Array.from({ length: 13 }, (_, i) => (
        <circle key={i} cx={66 + i * 20} cy={210} r={2.2} fill={C.green} opacity={0.85} />
      ))}
      {distorted ? (
        <>
          <line
            x1={58}
            y1={210 - Math.tan(angle) * (58 - 184)}
            x2={310}
            y2={210 + Math.tan(angle) * (310 - 184)}
            stroke={C.amber}
            strokeWidth={2}
          />
          <line x1={184} y1={210} x2={184 + Math.sin(angle) * 80} y2={210 - Math.cos(angle) * 80} stroke={C.amber} strokeWidth={1.6} markerEnd="url(#vl-arw-a)" />
          <Tag x={270} y={278} anchor="end" fill={C.amber} size={9}>
            fitted plane tilts
          </Tag>
        </>
      ) : (
        <>
          <line x1={184} y1={210} x2={184} y2={126} stroke={C.green} strokeWidth={1.6} markerEnd="url(#vl-arw-g)" />
          <Tag x={270} y={278} anchor="end" fill={distorted ? C.amber : C.green} size={9}>
            plane normal upright
          </Tag>
        </>
      )}
      {/* Wall panel */}
      <rect x={360} y={46} width={336} height={250} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={378} y={68} fill={C.faint} size={8.8}>
        WALL TOP VIEW
      </Tag>
      <line x1={wallX} y1={92} x2={wallX} y2={260} stroke={C.green} strokeDasharray="5 5" strokeWidth={1.5} />
      <Tag x={wallX} y={278} anchor="middle" fill={C.green} size={8.5}>
        true wall
      </Tag>
      <circle cx={sensor.x} cy={sensor.y} r={6} fill={C.surface3} stroke={C.borderStrong} />
      {wallPoints.map((point, i) => (
        <circle key={i} cx={point.x} cy={point.y} r={2.6} fill={distorted ? C.amber : C.green} />
      ))}
      <Tag x={378} y={286} fill={distorted ? C.amber : C.green} size={9}>
        {distorted ? 'far wall fans out of square' : 'wall geometry square'}
      </Tag>

      <rect x={24} y={314} width={672} height={88} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={338} fill={distorted ? C.red : C.green} size={9.5}>
        READOUT
      </Tag>
      <Tag x={42} y={362} fill={C.text} size={10.5} mono={false}>
        {distorted
          ? 'Ground tilts and walls shear only in turns → suspect pose timestamping before thresholds.'
          : segment === 'turn'
            ? 'Deskew first removes the turn-dependent tilt and fan.'
            : 'Straight segments look acceptable even with late deskew—the bug hides until a turn.'}
      </Tag>
      <Tag x={42} y={386} fill={C.faint} size={8.8}>
        Smoking gun: defect present in turns and absent or weak on straight segments.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   22 · A/B replay test
   -------------------------------------------------------------------------- */
function MotionTest() {
  const [segment, setSegment] = useState<'straight' | 'turn'>('turn');
  const turn = segment === 'turn';
  const metricsA = turn ? [0.85, 0.72, 0.8] : [0.18, 0.12, 0.15];
  const metricsB = turn ? [0.12, 0.1, 0.1] : [0.1, 0.08, 0.1];
  const labels = ['Flat-wall residual', 'Ground-normal error', 'Box yaw error'];
  const renderPanel = (
    x: number,
    title: string,
    variant: string,
    values: number[],
    tone: string,
    border: string,
  ) => (
    <g>
      <rect x={x} y={46} width={320} height={236} rx={12} fill={C.surface2} stroke={border} />
      <Tag x={x + 18} y={70} fill={tone} size={9.5}>
        {title}
      </Tag>
      <Tag x={x + 18} y={92} fill={C.muted} size={9}>
        {variant}
      </Tag>
      {labels.map((label, index) => {
        const y = 122 + index * 48;
        return (
          <g key={label}>
            <Tag x={x + 18} y={y} fill={C.text} size={9.5}>
              {label}
            </Tag>
            <rect x={x + 18} y={y + 10} width={284} height={10} rx={5} fill={C.surface} stroke={C.border} />
            <rect x={x + 18} y={y + 10} width={284 * values[index]} height={10} rx={5} fill={tone} />
          </g>
        );
      })}
    </g>
  );
  return (
    <SceneShell
      label="Controlled A/B replay comparing current order against deskew-first order"
      controls={
        <Segmented<'straight' | 'turn'>
          label="Replay segment"
          value={segment}
          onChange={setSegment}
          options={[
            { value: 'straight', label: 'Straight segment' },
            { value: 'turn', label: 'Turn segment' },
          ]}
        />
      }
    >
      <Tag x={24} y={28} fill={C.faint}>
        Same log · same frames · only the preprocessing order changes
      </Tag>
      {renderPanel(24, 'VARIANT A', 'Current order (deskew late)', metricsA, turn ? C.red : C.amber, C.border)}
      {renderPanel(376, 'VARIANT B', 'Deskew first', metricsB, C.green, C.green)}
      <Tag x={184} y={270} anchor="middle" fill={C.faint} size={8.5}>
        {turn ? 'turn-dependent error present' : 'error small even in A'}
      </Tag>
      <Tag x={536} y={270} anchor="middle" fill={C.green} size={8.5}>
        error stays low
      </Tag>

      <rect x={24} y={298} width={672} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={322} fill={C.accentInk} size={9.5}>
        VERDICT
      </Tag>
      <Tag x={42} y={346} fill={C.text} size={10.5} mono={false}>
        {turn
          ? 'B removes the turn-dependent error on the same data → ordering is the mechanism.'
          : 'Straight segments hide the bug; the A/B replay must include turns to expose it.'}
      </Tag>
      <Tag x={42} y={370} fill={C.faint} size={8.8} mono={false}>
        Also log the pose timestamp association used for each point—a single global pose or wrong time link confirms it.
      </Tag>
      <Tag x={42} y={390} fill={C.faint} size={8.5}>
        Bars are schematic readouts; replace them with measurements from your own log.
      </Tag>
    </SceneShell>
  );
}

export const motionScenes = {
  'scan-timeline': ScanTimeline,
  'translation-shear': TranslationShear,
  'yaw-shear': YawShear,
  'deskew-transform': DeskewTransform,
  'pipeline-order': PipelineOrder,
  'motion-symptoms': MotionSymptoms,
  'motion-test': MotionTest,
};
