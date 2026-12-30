import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const representationVisuals: Record<string, CardVisualConfig> = {
  'repr-inductive-bias': {
    kind: 'compare',
    title: 'Each point-cloud representation builds in a structural assumption',
    options: [
      {
        label: 'Point sets',
        headline: 'Exact xyz and permutation invariance, costly long-range context',
        points: [
          'PointNet/PointNet++/point transformers keep exact coordinates.',
          'Need neighbour search or attention to relate distant points.',
          'Good for segmentation and proposals; scale poorly to full-scene 150k-point detection.',
        ],
        meter: { label: 'Exact geometry', value: 'High', pct: 88, color: 'sky' },
      },
      {
        label: 'Range image',
        headline: 'Sensor topology for fast 2D CNNs, non-uniform geometry',
        points: [
          'Rows = beam/elevation, columns = azimuth; stores range, xyz, intensity and validity.',
          'Fast and memory-efficient with explicit invalid/sky cells.',
          'Non-uniform spatial scale, 360° seam, pole duplication and interpolation across depth edges.',
        ],
        meter: { label: '2D efficiency', value: 'High', pct: 82, color: 'green' },
      },
      {
        label: 'Voxels / pillars',
        headline: 'Regularised 3D or BEV space for sparse conv and BEV CNNs',
        points: [
          'Voxels quantise positions and scale with surface area; sparse 3D conv avoids empty space.',
          'Pillars collapse z for fast 2D BEV CNNs but lose vertical detail inside a column.',
          'Amplifies cars; weakens thin poles, debris and pedestrians.',
        ],
        meter: { label: 'Detection maturity', value: 'High', pct: 84, color: 'amber' },
      },
      {
        label: 'BEV / tokens',
        headline: 'Driving-friendly fusion space or learned superpoints',
        points: [
          'BEV is natural for boxes and multi-modal fusion, but discards vertical structure unless height slices are kept.',
          'Point tokens/superpoints let transformers attend over clusters but need careful tokeniser design and compute.',
        ],
        meter: { label: 'Multi-modal fusion', value: 'High', pct: 86, color: 'violet' },
      },
    ],
    note: 'Representation decides which relationships are cheap and which are lost.',
  },
  'repr-range-image': {
    kind: 'compare',
    title: 'When a range image is the right representation — and when it misleads',
    options: [
      {
        label: 'Right when',
        headline: 'Fast dense segmentation and camera-style fusion',
        points: [
          'Preserves natural sensor adjacency (ring × azimuth) for 2D convolutions.',
          'Fast, memory-efficient; explicit validity masks for sky and holes.',
          'Good for range-image segmenters, fast 3D detection front ends and dense per-pixel camera fusion.',
        ],
        meter: { label: 'Speed / simplicity', value: 'High', pct: 88, color: 'green' },
      },
      {
        label: 'Misleads when',
        headline: 'Geometry is non-uniform and discontinuous',
        points: [
          'A fixed pixel covers more area at longer range and grazing incidence, so kernels mix scales.',
          'Spherical projection duplicates points near poles and can leave holes.',
          'The 360° azimuth seam breaks zero-padded continuity; naive interpolation creates mixed/flying pixels.',
          'Range values are strongly non-Gaussian (sky/invalid), needing masked losses.',
        ],
        meter: { label: 'Geometric fidelity', value: 'Medium', pct: 48, color: 'amber' },
      },
    ],
    note: 'Use circular/cylindrical padding, discontinuity-aware filtering, and point/voxel branches for exact small geometry.',
  },
  'repr-point-token-vs-grid': {
    kind: 'flow',
    title: 'Why detectors moved from point sets and grids to sparse transformers',
    stages: [
      {
        label: 'Point-set networks',
        sub: 'PointNet · PointNet++',
        detail: 'Shared MLPs per point plus max-pooling or local set abstraction. Permutation-invariant and exact, good for segmentation and proposals.',
        check: 'Weak at long-range context; scale poorly to full-scene detection.',
      },
      {
        label: 'Voxel CNNs',
        sub: 'VoxelNet → SECOND → Pillars → PV-RCNN',
        detail: 'Regularise space so sparse convolutions model local 3D/2D geometry efficiently; pillars make it cheap.',
        check: 'Hand-designed grids/anchors, quantisation, layer-by-layer receptive fields and sparse far points.',
      },
      {
        label: 'Sparse voxel transformers',
        sub: 'Voxel Transformer · DSVT',
        detail: 'Keep sparse voxel sets and model global/long-range relations via attention; fully sparse conv detectors like VoxelNeXt operate only on occupied voxels without attention.',
        check: 'Query heads can remove anchors/NMS; attention costs grow with tokens.',
      },
      {
        label: 'Choose by constraint',
        sub: 'latency · maturity · context',
        detail: 'Sparse transformers add long-range context with less hand-tuning; sparse conv gives simple fast occupancy-only compute. Attention latency/memory and tokenisation sensitivity are real costs.',
        check: 'Pillars/voxel CNNs remain strong when latency and maturity dominate.',
      },
    ],
  },
  'repr-intensity-features': {
    kind: 'compare',
    title: 'Intensity features: what they add, how raw thresholds fail, how to fix',
    options: [
      {
        label: 'How it helps',
        headline: 'Material and geometry cues beyond xyz',
        points: [
          'Retroreflective lane paint and signs are brighter than asphalt; metal guardrails/poles have distinctive returns.',
          'Used for lane-marking detection, ground/drivable segmentation, object features and calibration/registration.',
        ],
        meter: { label: 'Perception value', value: 'High', pct: 82, color: 'green' },
      },
      {
        label: 'Why it misleads',
        headline: 'Raw intensity is not a stable material label',
        points: [
          'Falls with range (roughly 1/R² power) and incidence angle, so far paint drops below near-asphalt thresholds.',
          'Wet roads go specular (dark or mirror-bright); retroreflectors saturate and bloom.',
          'Auto-gain, temperature and different sensors shift the scale.',
        ],
        meter: { label: 'Threshold brittleness', value: 'High', pct: 86, color: 'red' },
      },
      {
        label: 'Fixes',
        headline: 'Normalise and carry saturation/weather context',
        points: [
          'Use range/angle-aware calibrated reflectivity or per-ring/local normalisation (quantile or road-baseline).',
          'Use multi-return/saturation flags and sensor-specific augmentation.',
          'Train with realistic intensity variation rather than fixed absolute thresholds.',
        ],
        meter: { label: 'Transferability after fix', value: 'Higher', pct: 74, color: 'sky' },
      },
    ],
  },
  'repr-density-bias': {
    kind: 'slider',
    title: 'Density falls with range and becomes a shortcut for learned features',
    slider: { label: 'Range R', min: 10, max: 100, step: 5, initial: 20, unit: ' m' },
    readouts: (r) => {
      const rel = Math.min(1, (20 / r) ** 2);
      const pts = Math.max(0.2, 40 * rel);
      return [
        { label: 'Relative density vs 20 m', value: `${(rel * 100).toFixed(0)}%`, color: 'accent' },
        { label: 'Points per 0.2 m cell', value: pts < 1 ? `${pts.toFixed(1)}` : `${Math.round(pts)}`, color: 'sky' },
        { label: 'Shortcut risk', value: rel > 0.5 ? 'Low' : rel > 0.2 ? 'Medium' : 'High', color: rel > 0.5 ? 'green' : rel > 0.2 ? 'amber' : 'red' },
      ];
    },
    gauge: {
      label: 'Relative point density (20 m = 100%)',
      min: 0,
      max: 1,
      unit: '',
      zones: [
        { from: 0, to: 0.15, label: 'very sparse', color: 'red' },
        { from: 0.15, to: 0.5, label: 'sparse', color: 'amber' },
        { from: 0.5, to: 1, label: 'dense', color: 'green' },
      ],
      value: (r) => Math.min(1, (20 / r) ** 2),
    },
    points: [
      'Fixed voxels/pillars hold many points near the sensor and one or zero far away.',
      'Networks can latch onto point count/occupancy as a shortcut for “near and big”.',
      'Normalise counts, use range-aware grids, multi-scan aggregation or point-centric refinement.',
      'Augment with range-dependent sparsity and evaluate per-range, not overall mAP.',
    ],
  },
  'repr-design-occupancy': {
    kind: 'layers',
    title: 'Representation strategy for an L3 highway system: boxes + occupancy',
    layers: [
      {
        label: 'Shared BEV / voxel backbone',
        sub: 'multi-scale features, optional camera fusion',
        detail: 'Sparse 3D conv or pillar/range front end producing multi-scale features; camera can fuse in BEV via BEVFusion-style lifting.',
        check: 'One backbone feeds both box and occupancy heads to share compute.',
      },
      {
        label: '3D detection head',
        sub: 'CenterPoint-style boxes + velocity',
        detail: 'Heatmap head gives boxes and velocity for vehicles, trucks and pedestrians needed by tracking and planning; query decoder is an alternative.',
        check: 'Boxes are primary for tracked dynamic objects.',
      },
      {
        label: 'Dense occupancy head',
        sub: 'coarse 0.2–0.4 m BEV, near/mid range',
        detail: 'Predicts occupied/free/unknown and coarse classes to catch irregular debris, overhangs and loads outside closed-set classes.',
        check: 'Acts as a safety monitor/fallback channel; labels often come from boxes plus unknown-object injection.',
      },
      {
        label: 'Range-aware features + confidence',
        sub: 'far-field branch · multi-echo · health',
        detail: 'Adapt voxel/pillar sizes or feature normalisation with range; keep a far-field ROI branch. Per-point confidence from multi-echo, intensity and sensor health down-weights rain or ghosts.',
        check: 'Why not boxes only? Open-set debris violates the closed-set assumption required by SOTIF.',
      },
      {
        label: 'Compute & validation',
        sub: 'p99 latency · per-range recall',
        detail: 'Keep occupancy coarse and limited to ≤80–100 m; validate p99 latency on the target SoC and per-range/per-class recall including unknown-object injection.',
        check: 'Track disagreement between box and occupancy heads and flag it.',
      },
    ],
  },
};
