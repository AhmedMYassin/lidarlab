import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const segmentationVisuals: Record<string, CardVisualConfig> = {
  'seg-backbones-compare': {
    kind: 'compare',
    title: 'RangeNet++, SalsaNext, Cylinder3D, SPVNAS: the real trade-off',
    options: [
      {
        label: 'Range image',
        headline: 'RangeNet++ / SalsaNext: fast 2D CNNs on spherical projection',
        points: [
          'Project points to a spherical range image, segment per pixel, reproject/kNN post-process to points.',
          'Fast and simple, benefits from large 2D datasets; SalsaNext adds uncertainty and better context.',
          'Weaknesses: range-dependent pixel scale, mixed pixels at boundaries, azimuth seam, pole duplication.',
        ],
        meter: { label: 'Speed / simplicity', value: 'High', pct: 88, color: 'green' },
      },
      {
        label: 'Cylindrical / voxel 3D',
        headline: 'Cylinder3D: preserve 3D structure with sparse 3D conv',
        points: [
          'Cylindrical or Cartesian voxel grids with sparse/asymmetric 3D convolutions.',
          'Better ground/vertical separation and handles 360° wrap in cylindrical grids.',
          'Heavier memory/compute and quantisation.',
        ],
        meter: { label: '3D accuracy', value: 'High', pct: 82, color: 'sky' },
      },
      {
        label: 'Point-voxel sparse',
        headline: 'SPVNAS: mixed sparse point-voxel ops via architecture search',
        points: [
          'Combines sparse point-voxel convolutions and point operations for efficiency.',
          'Strong accuracy/efficiency trade-offs but complex training and deployment.',
        ],
        meter: { label: 'Efficiency frontier', value: 'High', pct: 76, color: 'violet' },
      },
      {
        label: 'What matters',
        headline: 'Validate on your sensor and scene distribution, not leaderboard rank',
        points: [
          '2025 study: accuracy differences are often smaller than expected; robustness depends on training/testing distance, density and dataset bias.',
          'Measure latency/memory on the target SoC and evaluate per-class/per-range.',
        ],
        meter: { label: 'Leaderboard reliability', value: 'Low', pct: 30, color: 'amber' },
      },
    ],
  },
  'seg-free-space': {
    kind: 'flow',
    title: 'From segmented cloud to trustworthy free space',
    stages: [
      {
        label: 'Ground / drivable',
        sub: 'semantic + geometric',
        detail: 'Label ground, road and sidewalk by class or geometry; ground segmentation identifies a surface class but can miss negative obstacles like potholes or curbs.',
      },
      {
        label: 'Ray casting',
        sub: 'visibility along each beam',
        detail: 'Space between sensor and first return is observed free; the first return is occupied; everything behind is occluded/unknown until another ray or frame sees it.',
      },
      {
        label: 'Occupancy grid',
        sub: 'accumulate free/occupied/unknown',
        detail: 'Accumulate evidence over time in a fixed frame using ego pose; carve free space from obstacle/non-ground points.',
        check: 'Unknown regions stay unknown — absence of points is not free space.',
      },
      {
        label: 'Semantics & pitfalls',
        sub: 'road vs sidewalk · thin objects',
        detail: 'Separate road from sidewalk/terrain. Over-aggressive weather/outlier filters can erase thin obstacles and create false free space; moving objects must not smear occupied space.',
      },
      {
        label: 'Safety validation',
        sub: 'inflation · fusion · adversarial scenes',
        detail: 'Inflate unknown conservatively, check temporal visibility, fuse camera/radar for coverage, monitor sensor health and validate on pedestrian-behind-bus, stopped truck and wet-night scenes.',
      },
    ],
  },
  'seg-lane-intensity-pipeline': {
    kind: 'flow',
    title: 'How LiDAR sees lane markings — and where the pipeline fails',
    stages: [
      {
        label: 'Isolate road points',
        sub: 'ground segmentation',
        detail: 'Keep ground/road points using geometry or ground segmentation relative to the local road plane.',
      },
      {
        label: 'Normalise reflectivity',
        sub: 'range · angle · saturation',
        detail: 'Raw intensity varies with range and incidence; use reflectance calibration or local/statistical normalisation plus multi-return and saturation/weather flags.',
      },
      {
        label: 'BEV intensity image',
        sub: '~5 cm/pixel raster',
        detail: 'Rasterise normalised intensity into BEV or keep per-point features for a 2D CNN/point network.',
      },
      {
        label: 'Detect lane pixels',
        sub: 'threshold or learned',
        detail: 'Detect candidate lane points/pixels while rejecting curbs, arrows, crosswalks, shadows, retroreflective debris and ego noise.',
      },
      {
        label: 'Fit + track lanes',
        sub: 'clothoid / polynomial',
        detail: 'Cluster into marking segments and fit polynomial/spline/clothoid lane curves; track temporally to bridge sparse or missing markings.',
        check: 'LiDAR lanes complement cameras: active illumination, independent of shadows/glare, directly in vehicle coordinates.',
      },
      {
        label: 'Failure modes',
        sub: 'worn paint · wet road · range',
        detail: 'Worn/missing paint, bright aggregate, wet-road specular, retroreflector saturation, intensity decay and sparse far markings can all drop or fake lanes. Fuse with camera and map.',
      },
    ],
  },
  'track-occlusion-id-switch': {
    kind: 'triage',
    title: 'Car vanishes behind a truck and returns with a new ID and wrong velocity',
    symptom: 'After ~0.4 s occlusion the car reappears with a new track ID, zero/unknown velocity and high covariance.',
    causes: [
      {
        label: 'Short coasting memory',
        status: 'likely',
        evidence: 'Tracker deletes tracks after only 2 missed frames; at 10 Hz a 0.4 s occlusion is ~4 misses, so the old track dies before re-association.',
        test: 'Replay log with coasting extended to 0.5–1.0 s and uncertainty growth.',
      },
      {
        label: 'Association gate too narrow',
        status: 'likely',
        evidence: 'Pure IoU against the last box is too small after a 10 m shift; matching needs predicted position with Mahalanobis + IoU and motion-aware gating.',
        test: 'Check predicted vs measured position at reappearance and ID switch rate.',
      },
      {
        label: 'No appearance/motion re-ID',
        status: 'partial',
        evidence: 'Without appearance/geometry re-ID or velocity-projected matching, the shifted box cannot recover the original identity.',
        test: 'Evaluate re-association by predicted position, CTRV/learned motion and re-ID cues.',
      },
      {
        label: 'Planner treats tentative track as stationary',
        status: 'partial',
        evidence: 'A new tentative track with high covariance delays velocity and can trigger hard braking; planner must not hard-brake on a single new track.',
        test: 'Inspect planner inputs and add temporal confirmation/blending.',
      },
    ],
    firstTest: 'Replay the occlusion log with extended coasting, uncertainty growth and predicted-position association; measure ID switches.',
  },
  'track-design-highway': {
    kind: 'layers',
    title: 'Segmentation, lane and tracking layer for an L3 highway system',
    layers: [
      {
        label: 'Scene & free-space layer',
        sub: 'semantic + geometric · free/occupied/unknown',
        detail: 'Coarse semantic/panoptic segmentation on BEV/voxel at 0.2–0.4 m near/mid field plus Patchwork++ ground and ray-based free-space occupancy in a fixed frame.',
        check: 'Unknown is inflated conservatively and never labelled free.',
      },
      {
        label: 'Lane layer',
        sub: 'intensity BEV · clothoid fit · camera/map fusion',
        detail: 'Normalised BEV intensity lane detection plus learned segmentation and clothoid/polynomial fit with range-weighted uncertainty; fused with camera lanes and map priors.',
        check: 'Output lane geometry, curvature, confidence and which part is extrapolated.',
      },
      {
        label: 'Object layer',
        sub: 'detection → 3D MOT · long coasting',
        detail: 'CenterPoint-style heatmap head with sparse voxel/BEV backbone; 3D MOT with CTRV/learned motion, Hungarian/learned association, ≥1 s occlusion coasting, confirmation and ID re-association.',
        check: 'Pass track-level class and velocity covariance to planning.',
      },
      {
        label: 'Debris / unknown channel',
        sub: 'class-agnostic residual occupancy',
        detail: 'Flag occupied voxels unsupported by boxes or negative obstacles (potholes/curbs) as unknown/unknown-obstacle hazards, with temporal consistency.',
        check: 'Covers debris the closed-set detector was never trained to name.',
      },
      {
        label: 'Consistency & degraded mode',
        sub: 'cross-layer checks · uncertainty · MRM',
        detail: 'Cross-check free space, lanes, boxes and occupancy; expose confidence/coverage and trigger degraded mode or MRM when layers disagree or sensing degrades.',
        check: 'Validate with occlusion-stratified ID switches, far-debris recall and fault injection.',
      },
    ],
  },
};
