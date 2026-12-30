import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const calibrationVisuals: Record<string, CardVisualConfig> = {
  'calib-why-continuous': {
    kind: 'flow',
    title: 'Why calibration is a monitored quantity, not a one-time garage job',
    stages: [
      {
        label: 'What calibration fixes',
        sub: 'intrinsics · extrinsics · time',
        detail: 'Beam/elevation angles, per-channel range offsets, camera intrinsics, LiDAR-to-camera/IMU/vehicle rotation and translation, and time offsets.',
      },
      {
        label: 'Why it drifts',
        sub: 'thermal · vibration · repair',
        detail: 'Mounts flex with temperature, vibration and load; minor collisions or repairs (bumper, windscreen, roof rack, sensor swap) shift brackets; thermal expansion changes delays; lenses/sensors change intrinsics; clocks drift.',
        check: 'Tenths of a degree and a few cm are enough to move projections several pixels at range.',
      },
      {
        label: 'Drift evidence',
        sub: 'offset grows with range',
        detail: 'Fused boxes consistently offset in one direction, depth discontinuities misalign in projection, camera–LiDAR depth residuals grow with range, reprojection residuals rise, online MI score drops.',
      },
      {
        label: 'Production response',
        sub: 'monitor · detect · recalibrate · flag',
        detail: 'Track calibration as a monitored quantity, detect misalignment online, recalibrate in service or in-field targetless/continuous, and raise fault flags when it cannot be trusted.',
      },
    ],
  },
  'calib-intrinsics': {
    kind: 'layers',
    title: 'What a LiDAR intrinsic model contains',
    layers: [
      {
        label: 'Beam pointing',
        sub: 'azimuth · elevation per channel · divergence',
        detail: 'Azimuth offset and horizontal scale/encoder non-linearity; elevation angle per channel and vertical offsets; beam divergence/ellipticity.',
        check: 'Elevation error tilts rings and warps the ground plane; azimuth error skews/stretches points along scan direction.',
      },
      {
        label: 'Range model',
        sub: 'per-channel offset · scale · walk',
        detail: 'Per-channel distance offset (optical path and electronics delay), scale factor, and timing walk vs intensity.',
        check: 'Per-channel offset gives concentric rings or striped ground; scale error gives range-proportional bias.',
      },
      {
        label: 'Beam origin & parallax',
        sub: 'transverse emitter/receiver offsets',
        detail: 'Small transverse offsets of each emitter/receiver from the nominal optical centre and receiver–emitter parallax.',
        check: 'Beam-origin error shows as close-range parallax and misregistration between scans.',
      },
      {
        label: 'Time model',
        sub: 'per-point timestamps · trigger/encoder',
        detail: 'Per-point timestamps relative to encoder/trigger and intra-scan timing conventions.',
        check: 'Timing convention error looks like shear from uncorrected motion.',
      },
      {
        label: 'Intensity model',
        sub: 'gain/offset vs channel and range',
        detail: 'Gain/offset vs channel and range used for reflectivity calibration, plus optional motion/measurement noise model.',
        check: 'Calibrate factory/depot with targets or reference surfaces and check as part of sensor health.',
      },
    ],
  },
  'calib-target-based': {
    kind: 'flow',
    title: 'Target-based LiDAR–camera calibration and its error budget',
    stages: [
      {
        label: 'Targets & poses',
        sub: 'boards across the FoV',
        detail: 'Planar checkerboards, circular hole patterns or 3D/retroreflective boards with known dimensions at several distances and orientations across the overlap FoV.',
      },
      {
        label: 'Detect & fit',
        sub: 'camera corners · LiDAR plane',
        detail: 'Detect sub-pixel camera features and target pose; segment high-intensity board returns, fit the board plane/centre/corners in LiDAR frame.',
      },
      {
        label: 'Solve extrinsics',
        sub: 'plane + 3D–2D residuals',
        detail: 'Minimise plane-to-plane and/or 3D–2D PnP-style residuals with camera intrinsics known or jointly optimised.',
        check: 'Validate on held-out poses by reprojection residual and projected plane/edge alignment.',
      },
      {
        label: 'Error sources',
        sub: 'mixed pixels · saturation · geometry',
        detail: 'Beam divergence mixes board edge with background; flatness/mounting errors; retroreflection saturation shifts centroids; camera intrinsics/rolling shutter/motion; poor pose diversity causes rotation–translation ambiguity.',
        check: 'Accurate and verifiable but slow and cannot catch in-service drift until the next depot visit.',
      },
    ],
  },
  'calib-targetless': {
    kind: 'flow',
    title: 'Targetless calibration: natural-scene alignment without boards',
    stages: [
      {
        label: 'Objective cues',
        sub: 'edges · MI · motion · semantics',
        detail: 'Align LiDAR depth discontinuities with image edges, mutual information between projected LiDAR attributes and image gradients, hand-eye motion, shared lane/road features or learned embeddings.',
      },
      {
        label: 'Strengths',
        sub: 'in-service · fleet-scale',
        detail: 'No targets, can run online or continuously, suited to fleets and continuous verification, and can calibrate multiple LiDARs.',
      },
      {
        label: 'Why it is unreliable',
        sub: 'non-convex · scene-dependent',
        detail: 'Textureless tunnels/fog/night/blank walls make rotation/translation unobservable; dynamic objects bias alignment; wrong initial guess hits local minima; timing offset looks like extrinsic error; repetitive scenes can maximise the wrong pose.',
      },
      {
        label: 'Guardrails',
        sub: 'confidence · degeneracy detection',
        detail: 'Require confidence estimation, degeneracy/observability detection, temporal consistency and bounded corrections; fall back to flagging when evidence is weak.',
      },
    ],
  },
  'calib-learned': {
    kind: 'flow',
    title: 'Learned LiDAR–camera calibration: fast inference, guardrails required',
    stages: [
      {
        label: 'CalibNet',
        sub: 'self-supervised 6-DoF regression',
        detail: 'Dual RGB and depth/projected-LiDAR branches with a differentiable 3D spatial transformer regress a 6-DoF correction around an initial guess; photometric plus point-metric losses train from geometry.',
      },
      {
        label: 'LCCNet',
        sub: 'cost volume + iterative refinement',
        detail: 'Builds a cost volume from image and projected depth features and regresses 6-DoF deviation; adds point-cloud loss, iterative refinement and temporal filtering at inference.',
      },
      {
        label: 'What it needs',
        sub: 'realistic paired data · overlap',
        detail: 'Paired, time-synchronised data across sensor beam patterns, camera FoV/intrinsics, weather and day/night; sufficient overlap and scene texture. Generalisation to new vehicles/sensors is weak without fine-tuning.',
      },
      {
        label: 'Guardrails',
        sub: 'scene confidence · temporal checks',
        detail: 'Output is only as trustworthy as the scene: textureless or dynamic scenes can give confident wrong corrections. Use confidence gating, temporal consistency, bounded updates and flag/degrade when uncertain.',
      },
    ],
  },
  'calib-reprojection-metric': {
    kind: 'slider',
    title: 'A small angular calibration error grows with range',
    slider: { label: 'Extrinsic angular error', min: 0, max: 0.5, step: 0.02, initial: 0.2, unit: '°' },
    readouts: (deg) => {
      const rad = deg * Math.PI / 180;
      return [
        { label: 'Lateral error at 50 m', value: `${(50 * rad).toFixed(2)} m`, color: 'amber' },
        { label: 'Lateral error at 80 m', value: `${(80 * rad).toFixed(2)} m`, color: 'red' },
        { label: 'Pixel shift (f = 1000 px)', value: `${(1000 * rad).toFixed(1)} px`, color: 'accent' },
      ];
    },
    gauge: {
      label: 'Pixel shift at f = 1000 px',
      min: 0,
      max: 9,
      unit: ' px',
      zones: [
        { from: 0, to: 1, label: 'sub-pixel', color: 'green' },
        { from: 1, to: 4, label: 'box offset', color: 'amber' },
        { from: 4, to: 9, label: 'broken fusion', color: 'red' },
      ],
      value: (deg) => 1000 * deg * Math.PI / 180,
    },
    points: [
      'Transverse displacement Δy ≈ R Δθ: 0.2° is 17.5 cm at 50 m, 28 cm at 80 m and 52 cm at 150 m.',
      'Pixel shift Δp ≈ f Δθ: 0.2° at f = 1000 px is about 3.5 pixels.',
      'Pitch error looks like vertical/height bias; roll rotates the whole projection; translation matters mostly at close range.',
      'Report calibration health in metres at range or normalised by depth uncertainty, not raw pixels only.',
    ],
  },
  'calib-observability': {
    kind: 'matrix',
    title: 'Observability: which drives excite roll, pitch and translation?',
    xLabel: 'Scene depth / range diversity →',
    yLabel: 'Motion & rotation excitation →',
    cells: [
      { label: 'Straight flat highway', x: 0.12, y: 0.14, detail: 'Almost pure forward translation and yaw. Roll/pitch barely change and are nearly degenerate with vertical/horizontal translation.', color: 'red' },
      { label: 'Flat symmetric wall', x: 0.28, y: 0.12, detail: 'Sliding along the wall leaves yaw/translation unobservable; no depth diversity to separate rotation from translation.', color: 'red' },
      { label: 'Targets at one range', x: 0.24, y: 0.28, detail: 'Single range/orientation gives rotation–translation ambiguity and poor FoV coverage.', color: 'amber' },
      { label: 'Multi-range targets', x: 0.82, y: 0.22, detail: 'Targets from ~2–3 m to 20–50 m separate translation from rotation and cover image corners.', color: 'amber' },
      { label: 'Turns & ramps', x: 0.34, y: 0.84, detail: 'Rotational excitation around non-parallel axes observes roll/pitch and hand-eye; varying speed excites time offset.', color: 'sky' },
      { label: 'Full calibration drive', x: 0.88, y: 0.88, detail: 'Multiple ranges, full FoV corners, varied depth/texture, turns/ramps and varying speed: well-conditioned Hessian.', color: 'green' },
    ],
    note: 'Assess Hessian/Fisher conditioning; hold weak parameters bounded and flag uncertainty rather than overclaiming.',
  },
  'calib-online-misalignment-loop': {
    kind: 'flow',
    title: 'Online calibration loop: monitor, detect, isolate, correct or flag',
    stages: [
      {
        label: 'Collect evidence',
        sub: 'natural scenes continuously',
        detail: 'Extract edge/depth alignment, mutual information, reprojection residuals, semantic/box association, motion and temporal consistency from nominal extrinsics.',
      },
      {
        label: 'Estimate residual',
        sub: 'correction + uncertainty',
        detail: 'Estimate a calibration residual/correction with geometric optimisation, temporal filtering or a learned regressor, plus uncertainty/observability.',
      },
      {
        label: 'Detect & isolate',
        sub: 'which transform or sensor',
        detail: 'Detect significant residual relative to noise/degeneracy; isolate parameter using cues (roll rotates image, yaw shifts horizontally, time offset scales with velocity).',
      },
      {
        label: 'Correct only when safe',
        sub: 'small · slow · informative scene',
        detail: 'Update extrinsics/time offset within bounded limits using robust long-window evidence; safe for thermal drift or gentle settling.',
      },
      {
        label: 'Flag / degrade otherwise',
        sub: 'sudden · large · unobservable',
        detail: 'Raise DTC, increase uncertainty, disable affected fusion and request service for sudden/large shifts (impact/repair) or ambiguous frames. Never silently correct from one ambiguous frame.',
      },
    ],
  },
  'calib-diagnose-repair-shift': {
    kind: 'triage',
    title: 'Fused boxes offset after windscreen replacement and bumper repair',
    symptom: 'Consistent projection/fusion offset that grows with range; LiDAR-only geometry looks normal.',
    causes: [
      {
        label: 'Extrinsic yaw/pitch rotation',
        status: 'likely',
        evidence: 'Offset growing with range is angular, not a constant translation. Present on parked cars and lane markings, so not a time offset. Re-mounted LiDAR/camera bracket changed yaw/pitch.',
        test: 'Known target/board at 5, 10, 20 m across the FoV: compute reprojection and plane residuals against current calibration.',
      },
      {
        label: 'Camera intrinsics shifted',
        status: 'partial',
        evidence: 'Windscreen/camera removal can disturb the camera optical path or mount; check distortion/focal residuals separately.',
        test: 'Verify camera intrinsics on a calibration pattern.',
      },
      {
        label: 'Time offset',
        status: 'ruled',
        evidence: 'Time offset scales with velocity and vanishes for static objects; the offset is present on parked cars.',
        test: 'Check moving vs static residuals and timestamp alignment.',
      },
      {
        label: 'LiDAR internal geometry / odometry',
        status: 'ruled',
        evidence: 'LiDAR-only boxes and ground fit are internally consistent, so LiDAR intrinsics and odometry are not the primary fault.',
        test: 'Inspect LiDAR-only map and ground plane residuals.',
      },
    ],
    firstTest: 'Run a multi-range board check across the FoV plus targetless residual/MI monitoring to estimate yaw/pitch/roll.',
  },
};
