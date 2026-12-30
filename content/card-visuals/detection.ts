import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const detectionVisuals: Record<string, CardVisualConfig> = {
  'det-anchor-free-query': {
    kind: 'compare',
    title: 'Detection heads: anchors, centre heatmaps, or object queries',
    options: [
      {
        label: 'Anchor-based',
        headline: 'Classify predefined boxes and regress deltas',
        points: [
          'PointPillars, SECOND, PV-RCNN place rotated anchors at grid locations with sizes/yaws.',
          'Many anchors share a positive; IoU-based target assignment, rotation, anchor design and NMS matter.',
          'Mature and robust, but sensitive to anchor hyperparameters and positive imbalance.',
        ],
        meter: { label: 'Maturity', value: 'High', pct: 88, color: 'sky' },
      },
      {
        label: 'Centre heatmap',
        headline: 'Object = BEV centre peak, then regress attributes',
        points: [
          'CenterPoint, VoxelNeXt use a Gaussian heatmap for the centre.',
          'At the peak regress size, height/offset, yaw and velocity.',
          'No anchors, simpler assignment, naturally handles rotated boxes and gives centre-based tracking.',
        ],
        meter: { label: 'Simplicity', value: 'High', pct: 84, color: 'green' },
      },
      {
        label: 'Object queries',
        headline: 'DETR-style queries with one-to-one matching',
        points: [
          'Fixed or proposal queries refine boxes through layers/attention with Hungarian matching.',
          'Avoids anchors and often NMS; can fuse camera context via cross-attention.',
          'Needs good queries, careful matching/L1 losses, more epochs or proposals; may miss small/thin objects.',
        ],
        meter: { label: 'Multi-modal fusion', value: 'High', pct: 82, color: 'violet' },
      },
    ],
  },
  'det-pointpillars-pipeline': {
    kind: 'flow',
    title: 'PointPillars: from raw points to 3D boxes through BEV pillars',
    stages: [
      {
        label: 'ROI + pillars',
        sub: 'BEV grid ~0.16–0.25 m',
        detail: 'Crop to fixed ROI and grid the BEV plane into pillars, grouping all points in each occupied pillar with no z grid.',
      },
      {
        label: 'Pillar encoder',
        sub: 'PointNet + offsets',
        detail: 'Shared linear layers + ReLU + max-pool over points, augmented with pillar xyz and centre offsets, produce one feature per pillar.',
      },
      {
        label: 'Scatter BEV',
        sub: '2D pseudo-image',
        detail: 'Scatter pillar features onto a 2D BEV pseudo-image across the full grid.',
      },
      {
        label: '2D CNN backbone',
        sub: 'multi-scale features',
        detail: 'Convolutional backbone/neck with downsampling and upsampling produces multi-scale BEV features.',
      },
      {
        label: 'Anchor head',
        sub: 'class + box deltas',
        detail: 'SSD-style head predicts class scores and 3D box deltas for anchors at yaw 0° and 90°.',
      },
      {
        label: 'Decode + NMS',
        sub: 'rotated boxes',
        detail: 'Decode boxes and apply rotated NMS. Fast and BEV-friendly, but collapsing z loses vertical detail for pedestrians, poles and overhangs; fixed pillar size under-samples far objects.',
      },
    ],
  },
  'det-voxelnet-second': {
    kind: 'compare',
    title: 'VoxelNet started voxel detection; SECOND made it practical',
    options: [
      {
        label: 'VoxelNet',
        headline: 'End-to-end voxel detection with dense 3D convolutions',
        points: [
          'Groups points into 3D voxels; a Voxel Feature Encoder (small PointNet + offsets) produces a 4D sparse feature tensor.',
          'A 3D convolutional middle block produces a dense BEV map for an RPN.',
          'Proved end-to-end voxel detection works, but dense 3D conv over mostly empty grid was slow and memory-hungry.',
        ],
        meter: { label: 'Compute efficiency', value: 'Low', pct: 28, color: 'red' },
      },
      {
        label: 'SECOND',
        headline: 'Sparse convolution plus better loss and augmentation',
        points: [
          'Replaces dense 3D conv with sparse convolution over occupied voxels via a rulebook: ~3–7× speedup and much less memory.',
          'Focal-style classification loss, sine-error yaw regression and a direction classifier.',
          'Ground-truth sampling augmentation (copy objects with rotation/translation).',
        ],
        meter: { label: 'Practicality', value: 'High', pct: 88, color: 'green' },
      },
    ],
    note: 'Anchor IoU assignment was already standard; SECOND’s key change was sparse convolution plus loss/augmentation.',
  },
  'det-pvrcnn': {
    kind: 'flow',
    title: 'PV-RCNN: efficient voxel proposals plus point-level refinement',
    stages: [
      {
        label: 'Voxel stage 1',
        sub: 'sparse 3D CNN proposals',
        detail: 'A sparse 3D voxel CNN produces BEV features and anchor-based 3D proposals efficiently over the full scene.',
      },
      {
        label: 'Scene keypoints',
        sub: 'FPS + voxel set abstraction',
        detail: 'Furthest-point sampling on raw points selects 2,048 keypoints (KITTI) or 4,096 (Waymo); multi-scale voxel features are gathered at each keypoint.',
      },
      {
        label: 'RoI-grid pooling',
        sub: 'point-set abstraction',
        detail: 'For each proposal, a RoI grid samples points inside the 3D box and pools features from the proposal grid and global keypoints via cheap radius search over keypoints.',
      },
      {
        label: 'Refine box',
        sub: 'centre · size · yaw · score',
        detail: 'Refines boxes with fine-grained exact-position features and long-range scene context. Costs two stages, extra point ops and larger latency than single-stage detectors.',
      },
    ],
  },
  'det-voxelnext-fully-sparse': {
    kind: 'compare',
    title: 'CenterPoint dense BEV vs VoxelNeXt fully sparse',
    options: [
      {
        label: 'CenterPoint-style',
        headline: 'Scatter voxels to dense BEV, then dense 2D head',
        points: [
          'Sparse 3D backbone scatters features into a dense BEV pseudo-image.',
          'Dense 2D detection head predicts centre heatmap and box attributes.',
          'Mature and well supported, but materialises empty space and limits ROI/resolution.',
        ],
        meter: { label: 'Deployment maturity', value: 'High', pct: 86, color: 'sky' },
      },
      {
        label: 'VoxelNeXt',
        headline: 'Predict boxes directly from sparse voxel features',
        points: [
          'Sparse head predicts class and box attributes at each occupied voxel using a sparse pillar abstraction.',
          'Removes dense BEV feature map, dense 2D conv head and hand-crafted anchors/proposals.',
          'Object centres sit near occupied voxels, so empty space need not be materialised; supports tracking.',
          'Trade-offs: sparse ops less universal on automotive hardware, kernel/grid sensitivity and deployment tooling.',
        ],
        meter: { label: 'Memory efficiency', value: 'High', pct: 84, color: 'green' },
      },
    ],
  },
  'det-transfusion': {
    kind: 'flow',
    title: 'TransFusion: LiDAR proposals refined by camera cross-attention',
    stages: [
      {
        label: 'LiDAR + camera backbones',
        sub: 'conv features',
        detail: 'Convolutional LiDAR and camera backbones produce image features and sparse LiDAR features; image-guided query initialisation seeds queries with image features.',
      },
      {
        label: 'Layer 1: LiDAR boxes',
        sub: 'sparse object queries',
        detail: 'First decoder layer predicts initial 3D boxes from LiDAR using a sparse set of object queries.',
      },
      {
        label: 'Layer 2: soft cross-attention',
        sub: 'spatially modulated',
        detail: 'Queries fuse image features through spatially modulated cross-attention, adaptively deciding where to look and discounting occluded or misaligned regions.',
      },
      {
        label: 'Graceful camera failure',
        sub: 'soft, not guaranteed',
        detail: 'Boxes start from LiDAR and attention is learned, so occlusion/dropout degrades gracefully. Still needs accurate calibration/time sync, and attention is heavier than early concatenation.',
      },
    ],
  },
  'det-bevfusion': {
    kind: 'flow',
    title: 'BEVFusion: fuse LiDAR and camera in a shared bird’s-eye view',
    stages: [
      {
        label: 'Modality encoders',
        sub: 'voxel/pillar + image',
        detail: 'LiDAR voxel/pillar backbone produces 3D features; camera backbones produce multi-view image features.',
      },
      {
        label: 'Lift camera to BEV',
        sub: 'depth splatting + efficient pooling',
        detail: 'Camera features are lifted to BEV using depth distribution and camera-to-BEV transforms; precomputed transforms and optimised BEV pooling address the naive speed bottleneck.',
      },
      {
        label: 'Shared BEV fusion',
        sub: 'conv encoder',
        detail: 'LiDAR BEV features and camera BEV features are fused by a convolutional BEV encoder in one common geometry—no perspective ambiguity and 360° multi-camera alignment.',
      },
      {
        label: 'Multi-task heads',
        sub: 'detection + map segmentation',
        detail: 'CenterPoint-style detection head plus BEV map segmentation. Camera semantics fill sparse/dark/occluded LiDAR; costs include depth/calibration sensitivity, quantisation and early-fusion error coupling.',
      },
    ],
  },
  'det-dsvt-window-attention': {
    kind: 'flow',
    title: 'DSVT: dynamic sparse window attention with rotated set partitions',
    stages: [
      {
        label: 'Sparse voxel tokens',
        sub: 'occupied voxels only',
        detail: 'Partition sparse voxels into local windows (sets) and apply self-attention only inside each set, making cost roughly linear in token count.',
      },
      {
        label: 'Rotated set partition',
        sub: 'swap x/y ordering + shift',
        detail: 'Alternate between two partitions across layers: swap x/y voxel ordering and shift windows (not a yaw rotation of the scene), so voxels split by one partition group together in the other.',
      },
      {
        label: 'Dynamic set pooling',
        sub: 'varying voxel counts',
        detail: 'Dynamic set pooling / attention-style 3D pooling handles varying counts and supports downsampling while encoding geometry.',
      },
      {
        label: 'Detection & costs',
        sub: 'deployment complexity',
        detail: 'Reduces boundary artifacts and reports strong gains with real-time-capable inference, but needs custom sparse attention/set-building ops, dynamic shapes and careful hyperparameters.',
      },
    ],
  },
  'det-nms-rotated': {
    kind: 'triage',
    title: 'Two boxes survive on one car, or one car disappears from two parked cars',
    symptom: 'Rotated 3D NMS behaves inconsistently on long vehicles and diagonal neighbours.',
    causes: [
      {
        label: 'Yaw/length error on long object',
        status: 'likely',
        evidence: 'A 5–10° yaw difference or wrong length can drop rotated IoU below a strict threshold so duplicate boxes survive. For a 12 m truck, 0.5 m length offset still has IoU > 0.9 and suppresses duplicates.',
        test: 'Inspect rotated IoU, yaw and length errors for surviving duplicate pairs.',
      },
      {
        label: 'Axis-aligned IoU surrogate',
        status: 'likely',
        evidence: 'Axis-aligned IoU overestimates overlap for rotated boxes, over-suppressing diagonal neighbours and deleting parked cars.',
        test: 'Recompute NMS with true rotated BEV IoU and compare lost-object rate.',
      },
      {
        label: 'One global threshold',
        status: 'partial',
        evidence: 'IoU sensitivity depends on object size and yaw; one threshold cannot serve cars, trucks, pedestrians and poles. BEV IoU also ignores height unless 3D IoU is used.',
        test: 'Sweep class/size-aware thresholds and check duplicates vs losses per class.',
      },
      {
        label: 'Score ranking issue',
        status: 'partial',
        evidence: 'Highest-scoring box may be the worse-localised one, leaving a poor survivor.',
        test: 'Compare soft-NMS/weighted box fusion or NMS-free query heads.',
      },
    ],
    firstTest: 'Visualise rotated IoU, yaw/length error and axis-aligned surrogate overlap for failing pairs.',
  },
  'det-range-recall-gap': {
    kind: 'slider',
    title: 'Overall mAP rose while far pedestrian recall fell',
    slider: { label: 'Pedestrian range', min: 20, max: 150, step: 10, initial: 120, unit: ' m' },
    readouts: (r) => {
      const pts = Math.max(1, Math.round((0.5 / (r * 0.00349)) * (1.7 / (r * 0.00698))));
      const recall = Math.max(8, Math.min(92, 92 - Math.max(0, r - 30) * 0.62));
      return [
        { label: 'Points on pedestrian', value: `${pts}`, color: 'sky' },
        { label: 'Recall proxy', value: `${recall.toFixed(0)}%`, color: recall < 45 ? 'red' : recall < 70 ? 'amber' : 'green' },
        { label: 'Range band', value: r < 60 ? 'near' : r < 100 ? 'mid' : 'far 100–150 m', color: 'accent' },
      ];
    },
    gauge: {
      label: 'Pedestrian recall proxy vs range',
      min: 0,
      max: 1,
      unit: '',
      zones: [
        { from: 0, to: 0.4, label: 'critical', color: 'red' },
        { from: 0.4, to: 0.7, label: 'degraded', color: 'amber' },
        { from: 0.7, to: 1, label: 'nominal', color: 'green' },
      ],
      value: (r) => Math.max(0.08, Math.min(0.92, (92 - Math.max(0, r - 30) * 0.62) / 100)),
    },
    points: [
      'Likely mechanisms: larger voxels/ROI and downsampling dilute a handful of far points; dataset prior hides rare far pedestrians; temporal aggregation adds smear.',
      'Collect per-range recall/precision for pedestrians, cyclists, debris and cars, plus point-count histograms and latency p99.',
      'Ablate one change at a time (voxel size, backbone, aggregation, augmentation) with range-stratified evaluation.',
      'Fix with a far-field ROI/high-resolution branch, multi-resolution BEV, point-level refinement and range-weighted loss.',
    ],
  },
};
