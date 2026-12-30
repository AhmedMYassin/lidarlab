import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const preprocessingVisuals: Record<string, CardVisualConfig> = {
  'preprocess-pipeline': {
    kind: 'flow',
    title: 'What a LiDAR preprocessing pipeline actually does',
    stages: [
      {
        label: 'Decode & validate',
        sub: 'counts · timestamps · NaNs',
        detail: 'Check point count, timestamps, rings, NaN/zero ranges, and stale or corrupt packets before anything downstream trusts the scan.',
      },
      {
        label: 'Deskew',
        sub: 'per-point ego pose',
        detail: 'Transform each point with the ego pose at its own timestamp into one reference frame. Ordering matters: geometry stages before deskew fit the wrong shape.',
      },
      {
        label: 'ROI & ego hood',
        sub: 'perception volume',
        detail: 'Remove points outside the perception volume and calibrated ego-vehicle returns, without deleting close real objects.',
      },
      {
        label: 'Outlier removal',
        sub: 'rain · ghosts · crosstalk',
        detail: 'Suppress weather, ghost and stray points with range-adaptive and temporal cues while preserving thin/far objects.',
        check: 'Validate per-range recall on cyclists, wheels and poles, not only global precision.',
      },
      {
        label: 'Ground segmentation',
        sub: 'drivable surface',
        detail: 'Separate drivable surface from obstacles and provide normals/height context in the motion-compensated frame.',
      },
      {
        label: 'Downsample & represent',
        sub: 'voxels · BEV · range image',
        detail: 'Control point count, equalise density and convert to the detector representation (range image, voxels, pillars, BEV, tokens). Avoid double voxelisation.',
      },
    ],
  },
  'preprocess-downsample': {
    kind: 'slider',
    title: 'Voxel downsampling trades point count against small-object survival',
    slider: { label: 'Voxel edge length', min: 0.05, max: 0.3, step: 0.01, initial: 0.1, unit: ' m' },
    readouts: (v) => {
      const frac = Math.min(1, 0.12 + 0.8 * Math.exp(-v * 10));
      const kept = Math.round(120 * frac);
      return [
        { label: 'Points kept (of 120k)', value: `${kept}k`, color: 'accent' },
        { label: 'Reduction', value: `${(120 / Math.max(kept, 1)).toFixed(1)}×`, color: 'sky' },
        { label: 'Far-object risk', value: v <= 0.08 ? 'Low' : v <= 0.16 ? 'Medium' : 'High', color: v <= 0.08 ? 'green' : v <= 0.16 ? 'amber' : 'red' },
      ];
    },
    gauge: {
      label: 'Voxel size vs thin-object preservation',
      min: 0.05,
      max: 0.3,
      unit: ' m',
      zones: [
        { from: 0.05, to: 0.1, label: 'preserve detail', color: 'green' },
        { from: 0.1, to: 0.2, label: 'balanced', color: 'amber' },
        { from: 0.2, to: 0.3, label: 'coarse', color: 'red' },
      ],
      value: (v) => v,
    },
    points: [
      'Voxel hashing keeps one centroid per occupied cell; occupied cells scale with surface area, not volume.',
      'At 20 m points are ~7 cm apart so 0.1 m voxels merge some; at 60 m spacing is 21 cm so most points stay alone.',
      'A 120k urban scan at 0.1 m typically leaves ~30–60k points, about 2–4× fewer.',
      'Large voxels cut compute but can collapse a pedestrian to one point; small voxels preserve poles and debris.',
    ],
    note: 'Choose centroid representatives and do not voxelise twice if the detector voxelises internally.',
  },
  'preprocess-outlier': {
    kind: 'compare',
    title: 'Outlier removal that does not delete a cyclist’s wheel',
    options: [
      {
        label: 'SOR / radius filter',
        headline: 'Assumes uniform density — wrong for LiDAR',
        points: [
          'Statistical outlier removal deletes points far from the k-NN mean; radius removal deletes sparse neighbourhoods.',
          'Fixed thresholds either keep near clutter or delete naturally sparse far surfaces.',
          'Thin objects (poles, wheels, limbs) have few neighbours and look like outliers.',
        ],
        meter: { label: 'False-deletion risk at range', value: 'High', pct: 84, color: 'red' },
      },
      {
        label: 'Geometry + temporal',
        headline: 'Range-adaptive consistency with sensor geometry',
        points: [
          'Scale radius/neighbour thresholds with range and ring spacing.',
          'Use local planarity/linearity and temporal consistency after deskew; raindrops are isolated and temporally inconsistent.',
          'Use dual/multi-echo cues, learned denoisers and weather context; validate per-range recall on thin/dark objects.',
        ],
        meter: { label: 'Thin-object recall', value: 'Higher', pct: 78, color: 'green' },
      },
    ],
    note: 'Validate per-range recall on thin objects and dark targets, not only global precision.',
  },
  'preprocess-ground': {
    kind: 'compare',
    title: 'RANSAC, Patchwork++, or learned ground segmentation?',
    options: [
      {
        label: 'RANSAC plane',
        headline: 'Fast and explainable, assumes one dominant plane',
        points: [
          'Samples three points, fits a plane and counts inliers.',
          'Fails on slopes, crests, speed bumps, curbs and multi-level structures; can tilt onto walls.',
          'Gives no per-region adaptation.',
        ],
        meter: { label: 'Complex terrain', value: 'Weak', pct: 30, color: 'red' },
      },
      {
        label: 'Patchwork++',
        headline: 'Fast CPU region-based ground removal',
        points: [
          'Divides a polar grid into concentric regions with adaptive elevation thresholds and local ground planes.',
          'Handles slopes, uneven terrain and multi-plane ground without training data.',
          'Still tuning-sensitive on extreme surfaces/vegetation; does not separate road from sidewalk semantics.',
        ],
        meter: { label: 'Speed / robustness balance', value: 'Strong', pct: 82, color: 'green' },
      },
      {
        label: 'Learned segmenter',
        headline: 'Semantic drivable surface, data-hungry and bias-prone',
        points: [
          'Predicts ground/drivable classes such as road, sidewalk and terrain.',
          'Handles complex geometry and semantics given labels, but is dataset-biased and costly.',
          'Can fail on unseen surfaces/weather and lacks guarantees.',
        ],
        meter: { label: 'Semantic coverage', value: 'High', pct: 76, color: 'sky' },
      },
    ],
    note: 'Practical stack: Patchwork++ for fast geometry plus learned drivable segmentation, cross-checking disagreement.',
  },
  'preprocess-order-bug': {
    kind: 'triage',
    title: 'Ground plane wrong on turns and far walls lean: stage out of order',
    symptom: 'Geometry defects appear only during turns; straight segments look correct.',
    causes: [
      {
        label: 'Deskew after geometry stages',
        status: 'likely',
        evidence: 'If deskew runs after cropping, voxelisation and ground fitting, those stages see points from different true poses as if stationary. During a turn the cloud fan-shears and the ground twists.',
        test: 'A/B replay on the same log: current order vs deskew-first; compare wall residual, ground normal and box yaw error.',
      },
      {
        label: 'Stale extrinsics',
        status: 'partial',
        evidence: 'Extrinsic error usually produces a constant offset independent of turning; it would not selectively appear only in turns.',
        test: 'Check static wall and ground residual on straight segments.',
      },
      {
        label: 'Wrong pose timestamp association',
        status: 'partial',
        evidence: 'A single global pose or wrong pose-time association also creates turn-dependent shear; check per-point timestamp and pose logs.',
        test: 'Log timestamp/pose used per point and compare against interpolated ego pose.',
      },
      {
        label: 'Ground thresholds too tight',
        status: 'ruled',
        evidence: 'Threshold tuning changes which points are labelled ground, not a systematic turn-dependent lean of far walls.',
        test: 'Inspect raw pre-ground cloud during a turn.',
      },
    ],
    firstTest: 'Replay the same rosbag with deskew-first and compare flat-wall residual, ground normal and box yaw vs pose.',
  },
  'preprocess-design-small-objects': {
    kind: 'flow',
    title: 'Preprocessing for far pedestrians and debris at 100 km/h',
    stages: [
      {
        label: 'Start from constraints',
        sub: '180 m · 5–6 samples · 2.8 m/scan',
        detail: 'At 180 m, 0.1° lateral spacing is 31 cm and 0.2° vertical is 63 cm: a pedestrian or debris gets only ~5–6 samples. In 100 ms the car moves 2.8 m, so deskew is mandatory.',
      },
      {
        label: 'Decode + deskew',
        sub: 'health flags · tight sync',
        detail: 'Validate with per-point health flags; deskew with tightly synchronised IMU (≥100 Hz, PTP/hardware trigger, <1 ms latency compensation).',
      },
      {
        label: 'Protect far points',
        sub: 'ROI · range-adaptive outlier filter',
        detail: 'Cover 0–200 m forward with wider near field; remove ego hood with a calibrated static mask. Apply weather/outlier removal mainly to near dense clutter and keep suspicious far points with confidence flags.',
      },
      {
        label: 'Ground + budget',
        sub: 'Patchwork++ · ROI resolution',
        detail: 'Run ground segmentation in the motion-compensated frame. Preserve a full-resolution far-field forward rail; downsample denser near/side regions. Voxelise inside the detector so point precision survives.',
      },
      {
        label: 'Validate the trade',
        sub: 'recall · p99 · weather',
        detail: 'Validate per-range recall at 60/100/150/180 m, frame latency p99, and failure cases in rain, dusk and reflective signs. Bound temporal aggregation to ≤2 scans.',
      },
    ],
  },
};
