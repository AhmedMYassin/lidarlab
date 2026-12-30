import { useState } from 'react';
import { C, MONO, SceneShell, Segmented, Slider, Tag } from './kit';

/* --------------------------------------------------------------------------
   Voxel size trade-off: retained detail vs cost vs small-object survival
   -------------------------------------------------------------------------- */
function VoxelScale() {
  const [voxel, setVoxel] = useState(0.2);
  // Deterministic synthetic scene: ground + car + pedestrian at 60 m.
  const points: { x: number; y: number; kind: 'ground' | 'car' | 'ped' }[] = [];
  for (let i = 0; i < 18; i += 1) {
    for (let j = 0; j < 10; j += 1) {
      points.push({ x: 120 + i * 13 + ((i * 7 + j * 3) % 5), y: 210 + j * 8 + ((i * 3 + j) % 4), kind: 'ground' });
    }
  }
  for (let i = 0; i < 8; i += 1) {
    for (let j = 0; j < 5; j += 1) {
      points.push({ x: 235 + i * 7, y: 168 + j * 7, kind: 'car' });
    }
  }
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      points.push({ x: 510 + i * 4 + (j % 2) * 2, y: 145 + j * 4, kind: 'ped' });
    }
  }
  const cellPx = Math.max(2, voxel * 34);
  const quantise = (p: { x: number; y: number }) => ({
    x: Math.floor(p.x / cellPx) * cellPx,
    y: Math.floor(p.y / cellPx) * cellPx,
  });
  const retained = new Set(points.map((p) => `${quantise(p).x}:${quantise(p).y}`));
  const retention = Math.round((retained.size / points.length) * 100);
  const pedPoints = points.filter((p) => p.kind === 'ped');
  const pedCells = new Set(pedPoints.map((p) => `${quantise(p).x}:${quantise(p).y}`)).size;
  const latency = Math.max(2, Math.round(18 - voxel * 34));
  return (
    <SceneShell
      label="Voxel size changes retained point count, detail, cost, and small pedestrian survival"
      controls={
        <Slider
          label="Voxel edge length"
          value={voxel}
          min={0.05}
          max={0.5}
          step={0.05}
          display={`${voxel.toFixed(2)} m`}
          onChange={setVoxel}
        />
      }
    >
      <Tag x={24} y={28} fill={C.faint} size={9.5}>
        SYNTHETIC SCENE · GROUND + CAR + PEDESTRIAN AT 60 m
      </Tag>
      <rect x={24} y={42} width={672} height={222} rx={12} fill={C.surface2} stroke={C.border} />
      {points.map((p, index) => {
        const color = p.kind === 'ground' ? C.borderStrong : p.kind === 'car' ? C.accent : C.amber;
        return <circle key={index} cx={p.x} cy={p.y} r={p.kind === 'ped' ? 2.3 : 1.7} fill={color} opacity={0.75} />;
      })}
      {voxel >= 0.15 &&
        [...retained].map((key) => {
          const [x, y] = key.split(':').map(Number);
          return (
            <rect
              key={key}
              x={x}
              y={y}
              width={cellPx}
              height={cellPx}
              fill="none"
              stroke={C.sky}
              strokeWidth={0.8}
              opacity={0.7}
            />
          );
        })}
      <Tag x={510} y={194} fill={C.amber} size={9}>
        pedestrian
      </Tag>
      <Tag x={246} y={158} fill={C.accentInk} size={9}>
        vehicle
      </Tag>

      <rect x={24} y={280} width={212} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={304} fill={C.faint} size={9}>
        RETAINED POINTS / CELLS
      </Tag>
      <text x={42} y={340} fill={C.text} fontSize={24} fontFamily={MONO} fontWeight={600}>
        {`${retained.size} / ${points.length}`}
      </text>
      <Tag x={42} y={366} fill={C.muted} size={9.5}>
        {`${retention}% of raw points represented`}
      </Tag>

      <rect x={250} y={280} width={212} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={268} y={304} fill={C.faint} size={9}>
        PEDESTRIAN SURVIVAL
      </Tag>
      <text x={268} y={340} fill={pedCells <= 2 ? C.red : pedCells <= 5 ? C.amber : C.green} fontSize={24} fontFamily={MONO} fontWeight={600}>
        {`${pedCells} cells`}
      </text>
      <Tag x={268} y={366} fill={pedCells <= 2 ? C.red : C.muted} size={9.5}>
        {pedCells <= 2 ? 'risk: object may collapse to a few voxels' : pedCells <= 5 ? 'marginal for far detection' : 'preserves shape cues'}
      </Tag>

      <rect x={476} y={280} width={220} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={494} y={304} fill={C.faint} size={9}>
        RELATIVE COST
      </Tag>
      <text x={494} y={340} fill={voxel > 0.3 ? C.green : voxel < 0.1 ? C.red : C.amber} fontSize={24} fontFamily={MONO} fontWeight={600}>
        {`${latency} ms`}
      </text>
      <Tag x={494} y={366} fill={C.muted} size={9.5}>
        {`${(Math.pow(0.2 / voxel, 3)).toFixed(1)}× cells vs 0.2 m`}
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   100 ms frame / variable processing time and overload policy
   -------------------------------------------------------------------------- */
function FrameBudget() {
  const [processMs, setProcessMs] = useState(130);
  const [policy, setPolicy] = useState<'drop-oldest' | 'drop-newest' | 'queue'>('drop-oldest');
  const frameMs = 100;
  const backlogFrames = policy === 'queue' ? Math.max(0, Math.floor(processMs / frameMs)) : 0;
  const staleMs = policy === 'queue' ? Math.max(0, (processMs - frameMs) + backlogFrames * frameMs) : Math.max(0, processMs - frameMs);
  const miss = processMs > frameMs;
  const shown = policy === 'drop-newest' && miss ? 0 : 1;
  const age = 40 + processMs;
  return (
    <SceneShell
      label="Frame interval versus processing time and overload policies"
      controls={
        <>
          <Slider
            label="Processing time for a frame"
            value={processMs}
            min={50}
            max={180}
            step={5}
            display={`${processMs} ms`}
            onChange={setProcessMs}
          />
          <Segmented
            label="Overload policy"
            value={policy}
            options={[
              { value: 'drop-oldest', label: 'Drop oldest' },
              { value: 'drop-newest', label: 'Drop newest' },
              { value: 'queue', label: 'Unbounded queue' },
            ]}
            onChange={setPolicy}
          />
        </>
      }
    >
      <Tag x={24} y={28} fill={C.faint} size={9.5}>
        SENSOR FRAME INTERVAL = 100 ms · LATENCY BUDGET INCLUDES FRAME AGE
      </Tag>
      <rect x={24} y={42} width={672} height={92} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={66} fill={C.faint} size={9}>
        FRAME PERIOD
      </Tag>
      <text x={42} y={104} fill={C.text} fontSize={24} fontFamily={MONO} fontWeight={600}>
        100 ms
      </text>
      <Tag x={242} y={66} fill={C.faint} size={9}>
        PROCESSING
      </Tag>
      <text x={242} y={104} fill={miss ? C.red : C.green} fontSize={24} fontFamily={MONO} fontWeight={600}>
        {`${processMs} ms`}
      </text>
      <Tag x={432} y={66} fill={C.faint} size={9}>
        DEADLINE
      </Tag>
      <text x={432} y={104} fill={miss ? C.amber : C.green} fontSize={19} fontFamily={MONO} fontWeight={600}>
        {miss ? `${processMs - frameMs} ms over` : `${frameMs - processMs} ms spare`}
      </text>

      {/* timeline frames */}
      {Array.from({ length: 7 }, (_, i) => {
        const x = 60 + i * 88;
        return (
          <g key={i}>
            <rect x={x} y={162} width={54} height={44} rx={7} fill={C.surface3} stroke={C.borderStrong} />
            <Tag x={x + 27} y={190} anchor="middle" fill={C.text} size={9}>
              {`f${i}`}
            </Tag>
            <Tag x={x + 27} y={222} anchor="middle" fill={C.faint} size={8.5}>
              t = {i * 100} ms
            </Tag>
          </g>
        );
      })}
      <rect x={60} y={244} width={594} height={12} rx={6} fill={C.surface3} />
      <rect x={60} y={244} width={processMs * 3.3} height={12} rx={6} fill={miss ? C.amber : C.green} />

      <rect x={24} y={280} width={212} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={304} fill={C.faint} size={9}>
        {policy === 'queue' ? 'BACKLOG / STALE AGE' : 'OUTPUT FRESHNESS'}
      </Tag>
      <text x={42} y={340} fill={staleMs > 0 ? C.red : C.green} fontSize={22} fontFamily={MONO} fontWeight={600}>
        {policy === 'queue' ? `${staleMs} ms age` : shown ? `${age} ms age` : 'dropped'}
      </text>
      <Tag x={42} y={366} fill={C.muted} size={9}>
        {policy === 'queue'
          ? `≈${backlogFrames + 1} frame(s) queued behind`
          : policy === 'drop-oldest'
            ? 'oldest queued frame replaced; latest kept'
            : 'incoming frame skipped while busy'}
      </Tag>

      <rect x={250} y={280} width={212} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={268} y={304} fill={C.faint} size={9}>
        SYSTEM WORKLOAD
      </Tag>
      <text x={268} y={340} fill={processMs > frameMs ? C.amber : C.green} fontSize={22} fontFamily={MONO} fontWeight={600}>
        {`${((processMs / frameMs) * 100).toFixed(0)}%`}
      </text>
      <Tag x={268} y={366} fill={C.muted} size={9}>
        {'>'}100% means overload without parallel/WCET fix
      </Tag>

      <rect x={476} y={280} width={220} height={104} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={494} y={304} fill={C.faint} size={9}>
        SENIOR QUESTION
      </Tag>
      <Tag x={494} y={326} fill={C.text} size={9.2}>
        Measure p99 and WCET first.
      </Tag>
      <Tag x={494} y={346} fill={C.muted} size={9}>
        Define max frame age downstream.
      </Tag>
      <Tag x={494} y={366} fill={C.muted} size={9}>
        Bound queue, then optimise bottleneck.
      </Tag>
    </SceneShell>
  );
}

/* --------------------------------------------------------------------------
   From detections/tracks to an ADAS output with uncertainty & degradation
   -------------------------------------------------------------------------- */
function AdasOutput() {
  const [mode, setMode] = useState<'clear' | 'rain' | 'blocked'>('clear');
  const config = {
    clear: { lidar: true, radar: true, camera: true, output: 'AEB + ACC available', confidence: 'high', tone: C.green, box: C.green },
    rain: { lidar: true, radar: true, camera: true, output: 'Degraded: corroboration required', confidence: 'medium', tone: C.amber, box: C.amber },
    blocked: { lidar: false, radar: true, camera: true, output: 'Forward function limited / takeover', confidence: 'low', tone: C.red, box: C.red },
  }[mode];
  return (
    <SceneShell
      label="Perception output feeds ADAS with calibrated uncertainty and degraded modes"
      controls={
        <Segmented
          label="Scene condition"
          value={mode}
          options={[
            { value: 'clear', label: 'Clear' },
            { value: 'rain', label: 'Heavy rain' },
            { value: 'blocked', label: 'LiDAR blocked' },
          ]}
          onChange={setMode}
        />
      }
    >
      <Tag x={24} y={28} fill={C.faint} size={9.5}>
        SENSOR FUSION → TRACKS → UNCERTAINTY → ADAS FUNCTION AVAILABILITY
      </Tag>
      <rect x={24} y={42} width={672} height={210} rx={12} fill={C.surface2} stroke={C.border} />
      {[0, 1, 2].map((lane) => (
        <line key={lane} x1={40} y1={100 + lane * 58} x2={680} y2={100 + lane * 58} stroke={C.borderStrong} strokeDasharray="8 9" />
      ))}
      <rect x={64} y={170} width={64} height={32} rx={8} fill={C.surface3} stroke={C.borderStrong} />
      <Tag x={96} y={190} anchor="middle" fill={C.text} size={9}>
        ego
      </Tag>
      {/* lead vehicle + weak VRU */}
      <rect x={360} y={150} width={58} height={32} rx={5} fill={config.box} opacity={0.22} stroke={config.box} strokeWidth={1.5} />
      <Tag x={389} y={142} anchor="middle" fill={config.box} size={8.8}>
        {mode === 'blocked' ? 'radar track' : 'vehicle track'}
      </Tag>
      <circle cx={540} cy={204} r={7} fill={config.box} opacity={0.28} stroke={config.box} />
      <Tag x={540} y={224} anchor="middle" fill={config.box} size={8.5}>
        VRU 0.6
      </Tag>
      {mode === 'rain' && (
        <>
          <circle cx={170} cy={90} r={18} fill={C.amber} opacity={0.18} />
          <circle cx={206} cy={80} r={13} fill={C.amber} opacity={0.14} />
          <Tag x={170} y={68} anchor="middle" fill={C.amber} size={8.5}>
            spray clutter
          </Tag>
        </>
      )}
      {mode === 'blocked' && (
        <rect x={110} y={84} width={240} height={128} rx={8} fill={C.red} opacity={0.08} stroke={C.red} strokeDasharray="5 5" />
      )}

      <rect x={24} y={268} width={672} height={116} rx={12} fill={C.surface2} stroke={C.border} />
      <Tag x={42} y={294} fill={C.faint} size={9}>
        SENSOR HEALTH
      </Tag>
      {[
        ['LiDAR', config.lidar],
        ['Radar', config.radar],
        ['Camera', config.camera],
      ].map(([name, ok], i) => (
        <g key={String(name)}>
          <rect x={42 + i * 108} y={308} width={96} height={30} rx={7} fill={C.surface3} stroke={ok ? C.green : C.red} />
          <Tag x={90 + i * 108} y={327} anchor="middle" fill={ok ? C.green : C.red} size={9}>
            {`${name}: ${ok ? 'OK' : 'DEGRADED'}`}
          </Tag>
        </g>
      ))}
      <Tag x={404} y={294} fill={C.faint} size={9}>
        OUTPUT TO ADAS
      </Tag>
      <Tag x={404} y={324} fill={config.tone} size={11} weight={650}>
        {config.output}
      </Tag>
      <Tag x={404} y={350} fill={C.muted} size={9}>
        {`Track confidence: ${config.confidence} · publish age + health with every box`}
      </Tag>
    </SceneShell>
  );
}

export const pipelineScenes = {
  'voxel-scale': VoxelScale,
  'frame-budget': FrameBudget,
  'adas-output': AdasOutput,
};
