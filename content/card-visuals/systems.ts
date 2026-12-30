import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const systemsVisuals: Record<string, CardVisualConfig> = {
  'sys-architecture-data-rate': {
    kind: 'slider',
    title: 'LiDAR data rate from sensor to compute',
    slider: { label: 'Point rate per LiDAR', min: 0.5, max: 2.5, step: 0.1, initial: 1.3, unit: ' M pts/s' },
    readouts: (rate) => {
      const mbps = rate * 32;
      return [
        { label: 'Raw bandwidth', value: `${mbps.toFixed(0)} MB/s`, color: 'accent' },
        { label: 'In Mbit/s', value: `${(mbps * 8).toFixed(0)} Mbit/s`, color: 'sky' },
        { label: '20 s raw clip', value: `${(mbps * 20 / 1000).toFixed(2)} GB`, color: 'amber' },
      ];
    },
    gauge: {
      label: 'Raw bandwidth per sensor (MB/s)',
      min: 0,
      max: 80,
      unit: ' MB/s',
      zones: [
        { from: 0, to: 20, label: 'CAN/LVDS range', color: 'green' },
        { from: 20, to: 50, label: '1GbE', color: 'amber' },
        { from: 50, to: 80, label: 'multi-GbE', color: 'red' },
      ],
      value: (rate) => rate * 32,
    },
    points: [
      '1.3 M pts/s × 32 B = 41.6 MB/s ≈ 333 Mbit/s for one sensor; four LiDARs plus overhead need multi-Gbit/s Ethernet.',
      'Per-point layout (xyz, intensity, ring, timestamp, return, flags) and compression/processed streams change bandwidth by 10–25× but lose raw information.',
      'Time-synchronised architecture: Ethernet backbone with PTP/802.1AS hardware timestamps, TSN/QoS and deterministic latency.',
      'Size ring buffers and upload quotas for cameras/radar too; reconcile raw vs processed logging estimates explicitly.',
    ],
  },
  'sys-data-loop': {
    kind: 'flow',
    title: 'How a field event becomes a safer perception model',
    stages: [
      {
        label: 'Trigger & capture',
        sub: 'hard braking · disengagement · health fault',
        detail: 'Automatic triggers on safety-relevant events plus field reports; ring-buffer raw LiDAR/camera/radar/vehicle state/health/timestamps/calibration/software versions with privacy controls.',
      },
      {
        label: 'Ingest & mine',
        sub: 'upload · search · active learning',
        detail: 'Upload over fleet connectivity, deduplicate, search by scenario/trigger/ODD/semantic index and prioritise rare or uncertain samples.',
      },
      {
        label: 'Label & QA',
        sub: 'boxes · segmentation · tracks · provenance',
        detail: '3D boxes, segmentation, lanes, tracks and health labels with QA, multi-annotator agreement and provenance; label errors are a silent risk.',
      },
      {
        label: 'Dataset management',
        sub: 'ODD coverage · hard negatives · no leakage',
        detail: 'Curated scenario/ODD coverage, validated synthetic data, hard-negative/corner sets, versioned datasets and no leakage between train/val/test and fleet holdout sites.',
      },
      {
        label: 'Train & evaluate',
        sub: 'safety metrics · golden sets',
        detail: 'Evaluate per-range, per-class, per-weather and per-ODD safety metrics plus regression tests on golden/corner sets, ablations and uncertainty analysis—not only overall mAP/NDS.',
      },
      {
        label: 'Shadow → OTA → monitor',
        sub: 'canary · rollback · field feedback',
        detail: 'Run in shadow mode, compare against production, staged/canary rollout with rollback, then monitor field performance and feed new events back into the loop.',
      },
    ],
  },
  'sys-mlops-ota': {
    kind: 'layers',
    title: 'Controls required before an OTA perception or calibration update',
    layers: [
      {
        label: 'Versioning & traceability',
        sub: 'immutable IDs · field logs record versions',
        detail: 'Every model, preprocessing config, calibration table, sensor firmware and safety-case component has an immutable ID and bill-of-materials mapping.',
      },
      {
        label: 'Compatibility',
        sub: 'beam pattern · calibration · vehicle variants',
        detail: 'Validate across all vehicle variants (sensor placement, LiDAR model, lens, compute SoC) and point formats; no silent assumptions on coordinate frames or intensity normalisation.',
      },
      {
        label: 'Validation gates',
        sub: 'regression · latency p99 · fault tests',
        detail: 'Unit/integration tests, golden-log and corner-case regression, per-range/weather metrics, latency p99 on target SoC, thermal/power limits and robustness/fault tests with safety sign-off.',
      },
      {
        label: 'Governance',
        sub: 'reproducible training · model card',
        detail: 'Dataset version, label audit, no leakage, model card/limitations and licence/provenance checks.',
      },
      {
        label: 'Deployment strategy',
        sub: 'shadow · canary · rollback',
        detail: 'Staged/canary rollout by fleet fraction or ODD, A/B or shadow first, geo/time gates, automatic rollback, health telemetry and kill switch; install only in safe parked states with power checks.',
      },
      {
        label: 'Security',
        sub: 'signed packages · secure boot · anti-rollback',
        detail: 'Signed packages, secure boot, anti-rollback, encrypted transport and access control (ISO/SAE 21434) plus configuration management.',
      },
    ],
  },
  'sys-benchmarks-limits': {
    kind: 'compare',
    title: 'KITTI, nuScenes, Waymo Open, Argoverse 2: what they measure and miss',
    options: [
      {
        label: 'KITTI',
        headline: 'Historic front-facing baseline; small and mostly clear weather',
        points: [
          '2013: stereo cameras, 64-beam Velodyne HDL-64E, GPS/IMU, front-facing.',
          '3D boxes for cars, pedestrians, cyclists with occlusion/truncation; AP with IoU thresholds.',
          'Small (~7.5k images), narrow long-range FoV, Karlsruhe daytime/clear; easy to saturate.',
        ],
        meter: { label: '360° / rare-scene coverage', value: 'Low', pct: 25, color: 'red' },
      },
      {
        label: 'nuScenes',
        headline: 'Rich 360° multi-modal urban benchmark with NDS error metrics',
        points: [
          'Boston/Singapore; 6 cameras, 5 radars, 32-beam 360° LiDAR; 1000 scenes × 20 s.',
          '23 classes, attributes, tracking/segmentation/prediction; mAP with centre-distance thresholds and mATE/mASE/mAOE/mAVE/mAAE.',
          'NDS combines 5·mAP with (1 − min(1, mTP)) for five errors, capped and weighted; 32-beam LiDAR is sparse by modern standards.',
        ],
        meter: { label: 'Scenario richness', value: 'High', pct: 78, color: 'sky' },
      },
      {
        label: 'Waymo Open',
        headline: 'Large-scale 360° high-quality labels, still a benchmark distribution',
        points: [
          'Multiple 360° LiDARs plus cameras; very large scene count and high-quality 3D labels.',
          'Strong for scale and tracking/segmentation, but sensor setup, geography and weather differ from your vehicle.',
          'Leaderboard gains may not transfer to your beam pattern, mounting and ODD.',
        ],
        meter: { label: 'Scale / label quality', value: 'High', pct: 90, color: 'green' },
      },
      {
        label: 'Argoverse 2',
        headline: 'Multi-modal sensor suite for forecasting, tracking and detection',
        points: [
          'Two 32-beam LiDARs, ring cameras and radars across several cities.',
          'Emphasises forecasting/tracking and multi-modal scenes; sensor placement and density differ from production robo-taxi stacks.',
          'Useful for robustness checks, not a substitute for ODD-specific safety validation.',
        ],
        meter: { label: 'Multi-task scope', value: 'High', pct: 76, color: 'violet' },
      },
    ],
    note: 'Benchmarks measure leaderboard performance on their sensors/scenes; safety validation needs ODD-stratified and field evidence.',
  },
  'sys-field-regression-ota': {
    kind: 'triage',
    title: 'After OTA: more ghost brake events at night in light rain',
    symptom: 'Field logs show phantom obstacle tracks and hard braking at night in light rain after a perception OTA.',
    causes: [
      {
        label: 'Droplets + multi-scan aggregation',
        status: 'likely',
        evidence: 'In light rain/washer use, water droplets/film on the window create near/mid clutter. Multi-scan aggregation composes them across 2–5 scans into dense stable clusters that look like persistent objects.',
        test: 'Replay fleet logs with washer/rain state and ablate temporal aggregation and per-scan normalisation.',
      },
      {
        label: 'Learned shortcut / distribution gap',
        status: 'likely',
        evidence: 'Model learned temporal persistence as a real-object cue from clean data; not trained on droplet+aggregation+night combinations. Night reduces far returns and adds headlights/glare/wet-road ghosts.',
        test: 'Check model attribution and evaluate night+light-rain+washer hard negatives.',
      },
      {
        label: 'Release-process escape',
        status: 'partial',
        evidence: 'Validation lacked night+light rain+washer/contamination+fleet logs; no shadow mode or limited canary before broad rollout.',
        test: 'Audit validation suite coverage and rollout gates for the release.',
      },
      {
        label: 'Calibration / time drift',
        status: 'partial',
        evidence: 'Washer dynamics or thermal change could shift calibration/time sync, but correlation with rain and washer activation points to window clutter + aggregation.',
        test: 'Inspect calibration residuals and time sync around events.',
      },
    ],
    firstTest: 'Replay the fleet logs with aggregation disabled and window-clutter normalisation restored; check night/rain/washer hard-negative coverage.',
  },
  'sys-design-robotaxi-stack': {
    kind: 'layers',
    title: 'Sensing and perception stack for a driverless urban robotaxi',
    layers: [
      {
        label: 'Sensing suite',
        sub: '360° overlapping LiDARs · cameras · radar · IMU',
        detail: 'Forward long-range LiDAR(s) ≥150–200 m plus side/rear solid-state or spinning LiDARs for perimeter coverage; surround cameras for semantics/lights/VRUs; surround radar for weather robustness; GNSS/IMU/wheel odometry and cleaning.',
        check: 'Place for overlap and cleaning; avoid roof-only occlusion and blind zones; no reliance on one LiDAR.',
      },
      {
        label: 'Architecture & compute',
        sub: 'PTP Ethernet · redundant compute · FDIIR',
        detail: 'Time-synchronised Ethernet/PTP backbone, redundant diverse compute with independent power, redundant actuation/fallback for L4, vehicle health/FDIIR, ODD monitor, remote assistance connectivity and logging/cybersecurity.',
        check: 'No single compute or power failure may remove safe-stop capability.',
      },
      {
        label: 'Perception stack',
        sub: 'BEV/voxel fusion → detection/tracking → occupancy',
        detail: 'Common BEV/voxel backbone fusing LiDAR + camera + radar (BEVFusion-style), 3D detection/tracking with long occlusion coasting, lane/free-space/occupancy heads and class-agnostic debris/unknown detection.',
        check: 'Expose calibrated uncertainty and sensor health with every object.',
      },
      {
        label: 'Health & safety mechanisms',
        sub: 'monitors · degraded modes · MRM',
        detail: 'Online blockage/calibration/time-sync/internal-fault monitors, sensor-fixed and cross-sensor checks, cleaning feedback, explicit degraded modes and minimal-risk stop; DSSAD-like event recording.',
      },
      {
        label: 'Validation & monitoring',
        sub: 'ODD coverage · fault injection · fleet loop',
        detail: 'Scenario-based track/road tests, simulation validated against sensor data, fault injection, per-range/weather recall, shadow mode/canary and a fleet data loop feeding hard negatives back into training.',
      },
    ],
  },
};
