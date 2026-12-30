import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const interviewVisuals: Record<string, CardVisualConfig> = {
  'int-structured-answer': {
    kind: 'flow',
    title: 'A reusable five-step structure for open-ended LiDAR answers',
    stages: [
      {
        label: 'Clarify',
        sub: 'objective · constraints · assumptions',
        detail: 'Fix the function (L2 warning vs L3 fail-operational stop), ODD/weather/reflectivity, range, speed/latency, cost/power/compute and what “work” means. State assumptions explicitly.',
      },
      {
        label: 'Model physics',
        sub: 'mechanism · quick estimate',
        detail: 'Explain the physical mechanism (e.g. attenuation/backscatter/window droplets) and use a quantitative bound such as a link-budget or attenuation estimate.',
      },
      {
        label: 'Trace the chain',
        sub: 'where the effect appears',
        detail: 'Follow optics/window → detector/dynamic range → point cloud → preprocessing/representation → detector/health and name the evidence that identifies the stage.',
      },
      {
        label: 'Options & trade-offs',
        sub: 'sensor · algorithm · system',
        detail: 'Compare hardware (wavelength, aperture, HDR, multi-echo, cleaning), data/algorithm (adaptive filters, robust training, uncertainty) and system/safety (ODD, redundancy, degraded mode) on cost, maturity, latency and residual risk.',
      },
      {
        label: 'Validate & decide',
        sub: 'acceptance tests · kill criteria',
        detail: 'Recommend a path for the constraints with measurable tests (per-range/weather recall, ghost rate, health false-alarm rate), kill criteria and what you would monitor in the field.',
      },
    ],
  },
  'int-lidar-vs-camera-radar': {
    kind: 'compare',
    title: 'Why use LiDAR when cameras and radar are cheaper?',
    options: [
      {
        label: 'Camera',
        headline: 'Rich semantics, no direct depth, illumination-dependent',
        points: [
          'Passive, high-resolution, semantically rich: signs, lights, lane paint, texture and colour.',
          'No direct depth; degrades with glare/bloom at low sun, rain/dirt and distance uncertainty.',
          'Cheap and essential, but cannot guarantee metric 3D/free-space.',
        ],
        meter: { label: 'Semantic richness', value: 'High', pct: 90, color: 'sky' },
      },
      {
        label: 'Radar',
        headline: 'Robust range and Doppler in weather, coarse geometry',
        points: [
          'Active, low-cost, works in rain/fog/dust/dark; direct range and radial velocity at long range.',
          'Coarse angular/height resolution, multipath/ghosts from guardrails/tunnels, struggles with small/low stationary objects.',
          'Excellent diverse redundancy, not a precise 3D shape sensor.',
        ],
        meter: { label: 'Weather robustness', value: 'High', pct: 86, color: 'green' },
      },
      {
        label: 'LiDAR',
        headline: 'Active metric 3D geometry, independent of ambient light',
        points: [
          'Centimetre-level range precision, high angular resolution, true height/shape, works in darkness/tunnels/low sun.',
          'Detects small objects, VRUs and curbs at range and supplies reliable free space.',
          'Weaknesses: cost, power/size, moving parts, weather attenuation/backscatter, window contamination, retroreflector artifacts and limited semantics.',
        ],
        meter: { label: 'Metric 3D reliability', value: 'High', pct: 92, color: 'accent' },
      },
    ],
    note: 'LiDAR is worth its cost when safety depends on reliable metric 3D/free-space at night, low sun and for small/irregular objects.',
  },
  'int-spec-lidar-highway-l3': {
    kind: 'slider',
    title: 'Specifying a forward LiDAR for L3 highway at up to 130 km/h',
    slider: { label: 'ODD speed', min: 60, max: 140, step: 10, initial: 130, unit: ' km/h' },
    readouts: (kmh) => {
      const v = kmh / 3.6;
      const brake = (v * v) / (2 * 5);
      const total = v * 0.4 + brake;
      return [
        { label: 'Travel in 0.4 s', value: `${(v * 0.4).toFixed(1)} m`, color: 'sky' },
        { label: 'Braking at 5 m/s²', value: `${brake.toFixed(0)} m`, color: 'amber' },
        { label: 'Range + 1.4× margin', value: `${(total * 1.4).toFixed(0)} m`, color: 'red' },
      ];
    },
    gauge: {
      label: 'Derived detection range requirement (m)',
      min: 0,
      max: 300,
      unit: ' m',
      zones: [
        { from: 0, to: 150, label: 'too short at 130', color: 'red' },
        { from: 150, to: 200, label: 'tight', color: 'amber' },
        { from: 200, to: 300, label: '200–250 m target', color: 'green' },
      ],
      value: (kmh) => {
        const v = kmh / 3.6;
        return (v * 0.4 + (v * v) / (2 * 5)) * 1.4;
      },
    },
    points: [
      'Derive range from stopping distance plus margin, not a datasheet: 130 km/h needs roughly 120–180 m before margin, ~160–270 m with 1.3–1.5× margin.',
      'Specify both a 10% reflectivity vehicle at ~200 m and a dark 0.5×1.2 m pedestrian/debris at that range in rain—or lower the ODD speed and state the trade.',
      'Choose wavelength (905 vs 1550 nm), aperture, FoV/ROI, point rate, latency and multi-echo from the link budget and eye-safety limits.',
      'Make sensing fail-operational: health monitoring, redundancy/diversity, cleaning, calibration integrity, DSSAD and validation across ODD weather/light/faults.',
    ],
    note: 'State the assumed regime: UN R157 originally limited ALKS to 60 km/h; the 2022 amendment allows up to 130 km/h.',
  },
  'int-debug-symptom-scenario': {
    kind: 'triage',
    title: '“Our LiDAR range dropped and the point cloud looks weird”',
    symptom: 'Vague symptom with too little information: range loss plus “weird” cloud.',
    causes: [
      {
        label: 'Scene / measurement conditions',
        status: 'partial',
        evidence: 'Weather attenuation/spray, dirty/wet window, low sun, oblique/low-reflectivity target, or a different target than before can look like a fault but are expected physics.',
        test: 'Clarify target/reflectivity/weather and compare with a known target at fixed distance.',
      },
      {
        label: 'Emitter / optics',
        status: 'partial',
        evidence: 'Laser power/wavelength drift, pulse broadening, misalignment, cover transmission or connector/coupling degradation.',
        test: 'Measure average power, pulse shape, spectrum and temperature; check window transmission.',
      },
      {
        label: 'Detector / receiver',
        status: 'partial',
        evidence: 'Bias/gain drift, dark-count/afterpulsing rise, TDC/readout faults, saturation/pile-up from strong reflectors or a raised noise floor.',
        test: 'Inspect per-channel histograms, noise floor and saturation flags.',
      },
      {
        label: 'Scanning / mechanics / firmware',
        status: 'partial',
        evidence: 'Encoder/mirror drift or jitter, missing ring/sector, motor speed anomaly, or a firmware/software filter change.',
        test: 'Check ring/sector patterns, motor telemetry, version diff and event correlation (washer, OTA, repair, temperature).',
      },
    ],
    firstTest: 'Make the symptom concrete: which target/range, which sector/rings, since when, all units or one, and correlate with events plus a reference sensor/target.',
  },
  'int-paper-critique': {
    kind: 'flow',
    title: 'Critique a SOTA LiDAR detection paper in five minutes',
    stages: [
      {
        label: 'Claim',
        sub: 'problem · novelty · causality',
        detail: 'What exact limitation does it address (far range, small objects, robustness, latency, fusion, multi-task)? Is the claim causal or just “mAP up”? What is genuinely new vs borrowed?',
      },
      {
        label: 'Method & assumptions',
        sub: 'automotive LiDAR reality',
        detail: 'Check assumptions: calibration availability, time sync, limited FoV, moving sensors, variable density, point count and range/noise. What is the cost (params, FLOPs, memory, tokens, epochs)? Are robustness mechanisms tested (camera dropout/noise/misalignment, sensor failure)?',
      },
      {
        label: 'Data & generalisation',
        sub: 'datasets · sensors · leakage',
        detail: 'Which datasets/sensors/geography/weather/time? Any train/val/test overlap? Ablations on data/augmentation/schedule? Evaluated on a held-out sensor/vehicle or only the same benchmark distribution?',
      },
      {
        label: 'Baselines & metrics',
        sub: 'equal compute · stratified metrics',
        detail: 'Are baselines re-run/tuned with equal compute and training? Are gains beyond seed variance? Does mAP/NDS hide per-range/per-class/per-weather differences? What about false positives/frame, latency p99, power and memory on automotive hardware?',
      },
      {
        label: 'Deployment verdict',
        sub: 'failure modes · next experiment',
        detail: 'State what would break in production, what evidence is missing and the cheapest experiment to falsify the claim before adopting it.',
      },
    ],
  },
  'int-incident-postmortem': {
    kind: 'flow',
    title: 'Postmortem: hard brake for a “ghost car” at a sunlit tunnel exit',
    stages: [
      {
        label: 'Response & facts',
        sub: 'preserve data · contain · timeline',
        detail: 'Ensure safety, preserve raw LiDAR/camera/radar, health, calibration versions, OTA history and environment logs; reconstruct timeline from DSSAD-like records; contain by limiting operation at similar tunnel exits/morning sun.',
        check: 'Separate known facts from hypotheses; no blame before analysis.',
      },
      {
        label: 'Mechanism hypotheses',
        sub: 'sun glare · ghosts · fusion · tracker',
        detail: 'Low sun at tunnel exit may glare/bloom the camera or add LiDAR veiling/ghost points; wet road/reflective walls can create multipath; fusion may over-trust camera; tracker may persist the false object; planner may hard-brake on one uncertain track.',
        check: 'Use logs/visualisation and replay to decide which hypothesis matches the timeline.',
      },
      {
        label: 'Contributing factors',
        sub: 'physics · data · perception · system',
        detail: 'Check sun angle vs sensor alignment, HDR/exposure/filter, LiDAR veiling; training/validation coverage of tunnel-exit sun and reflective geometry; tracker persistence/uncertainty handling; planner policy for unconfirmed ghosts; ODD monitoring and release gates.',
      },
      {
        label: 'Corrective actions',
        sub: 'fix physics · model · system',
        detail: 'Address sensor exposure/HDR/FoV, add tunnel-exit/glare/reflection scenarios to validation, improve ghost/uncertainty handling and planner confirmation, tighten ODD or shadow-mode rollout.',
      },
      {
        label: 'Verify & close',
        sub: 'regression · field monitor · safety case',
        detail: 'Prove fixes with targeted replay/track tests, fault injection and fleet shadow monitoring; update safety case/SOTIF analysis, release notes and monitoring dashboards; track residual risk.',
      },
    ],
  },
};
