import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const hardwareVisuals: Record<string, CardVisualConfig> = {
  'ranging-walk-error': {
    kind: 'slider',
    title: 'Amplitude-dependent timing bias on a retroreflector',
    slider: { label: 'Return amplitude (strong reflector → weak)', min: 10, max: 100, step: 5, initial: 100, unit: '%' },
    readouts: (v) => [
      { label: 'Range bias', value: `${(1.5 * v / 100).toFixed(2)} m`, color: 'amber' },
      { label: 'Measured range', value: `${(30 - 1.5 * v / 100).toFixed(1)} m`, color: 'accent' },
      { label: 'Threshold crossing', value: `${(1.5 * v / 100).toFixed(2)} m early`, color: 'red' },
    ],
    gauge: {
      label: 'Walk error vs return amplitude',
      min: 0,
      max: 1.5,
      unit: ' m',
      zones: [
        { from: 0, to: 0.2, label: 'small', color: 'green' },
        { from: 0.2, to: 1.0, label: 'cm–dm', color: 'amber' },
        { from: 1.0, to: 1.5, label: 'strong sign', color: 'red' },
      ],
      value: (v) => 1.5 * v / 100,
    },
    points: [
      'Leading-edge detection timestamps the crossing of a fixed comparator threshold.',
      'A strong return rises steeper and crosses earlier, so it reads closer: walk error.',
      'Mitigate with constant-fraction discrimination, multi-threshold/centroiding, waveform sampling, gain control, or intensity calibration.',
      'Characterise walk error across intensity and temperature on retroreflectors.',
    ],
    note: 'Pulse stretching from saturation can add further range bias.',
  },
  'ranging-choose-architecture': {
    kind: 'compare',
    title: 'Ranging principle for 250 m highway detection with per-point velocity',
    options: [
      {
        label: 'AMCW',
        headline: 'Ruled out at 250 m by unambiguous range and precision',
        points: [
          'Rmax = c / (2 fm) ≤ 250 m forces fm ≤ 600 kHz.',
          'Low modulation frequency gives poor phase-based range precision.',
          'Harder ambient-light and multipath rejection: a short-range camera-style tool.',
        ],
        meter: { label: 'Fit for 250 m', value: 'Poor', pct: 15, color: 'red' },
      },
      {
        label: 'Pulsed dToF',
        headline: 'Mature 1550 nm path, but velocity comes from tracking',
        points: [
          'High pulse energy, large aperture, SPAD/ADC histogramming and multi-echo reach 250 m.',
          'Mature supply chain and manufacturability.',
          'No native per-point velocity: derive it from temporal tracking or spatial consistency.',
          'Mutual interference still needs waveform/PRF mitigation.',
        ],
        meter: { label: 'Maturity', value: 'High', pct: 82, color: 'green' },
      },
      {
        label: 'FMCW',
        headline: 'Native Doppler and coherent rejection, higher cost and risk',
        points: [
          'Per-point Doppler velocity and coherent ambient-light/interference rejection.',
          'Needs low-phase-noise linear chirps, narrow-linewidth 1550 nm laser, polarisation optics, high-speed ADC/FFT and thermal control.',
          'Cost and maturity are the main risks.',
        ],
        meter: { label: 'Capability', value: 'High', pct: 88, color: 'sky' },
      },
    ],
    note: 'Defensible plan: baseline 1550 nm pulsed dToF for schedule, run FMCW as a gated research track.',
  },
  'scanning-design-robotaxi': {
    kind: 'compare',
    title: 'Scanning architecture for a cost-sensitive urban robotaxi',
    options: [
      {
        label: 'Multiple solid-state units',
        headline: 'Recommended: 360° safety cage with overlapping near/mid-field coverage',
        points: [
          'Front, side and rear mid-range solid-state/hybrid units give angular diversity without 1550 nm long-range optics.',
          'Fewer moving parts, lower cost, redundancy against single-unit blockage.',
          'Trade-offs: more extrinsics calibration, compute/IO and thermal/assembly complexity.',
        ],
        meter: { label: 'Fit for urban robotaxi', value: 'Strong', pct: 85, color: 'green' },
      },
      {
        label: 'Spinning 360°',
        headline: 'Simple coverage and mature, but moving parts and a blind disc',
        points: [
          'One unit simplifies 360° coverage and calibration.',
          'Moving parts reduce reliability; roof mounting leaves a blind disc and occlusion.',
          'Still needs short-range fill-in around the body.',
        ],
        meter: { label: 'Simplicity', value: 'High', pct: 72, color: 'sky' },
      },
      {
        label: 'OPA / unproven',
        headline: 'Avoid betting production cost and schedule on immature OPA',
        points: [
          'No moving parts is attractive in principle.',
          'Production cost, efficiency and maturity are unproven.',
          'Validate with fault injection, FoV studies and cost modelling before committing.',
        ],
        meter: { label: 'Production readiness', value: 'Low', pct: 25, color: 'red' },
      },
    ],
    note: 'Validate the chosen suite by blocking one sensor and checking coverage, redundancy and cost.',
  },
  'emit-diagnosis': {
    kind: 'triage',
    title: 'Range drops on all channels while detector noise is normal',
    symptom: 'Uniform range loss across channels, detector noise normal — request emitter-side evidence first.',
    causes: [
      {
        label: 'Thermal rollover / wavelength drift',
        status: 'likely',
        evidence: 'Efficiency drops or wavelength shifts out of the filter passband when hot; loss correlates with temperature and duty cycle.',
        test: 'Log pulse energy and spectrum versus temperature and PRF.',
      },
      {
        label: 'Driver or fibre coupling',
        status: 'likely',
        evidence: 'Driver degradation reduces current or slows edges; vibration/thermal expansion misaligns fibre or optical coupling.',
        test: 'Measure driver current/voltage, pulse shape and beam profile.',
      },
      {
        label: 'Window contamination',
        status: 'partial',
        evidence: 'Cover contamination attenuates all channels too, but should be checked separately with a transmission measurement.',
        test: 'Clean-window comparison and transmission check.',
      },
      {
        label: 'Laser ageing / COD',
        status: 'partial',
        evidence: 'Lifetime counters, production lot and operating conditions distinguish ageing from a thermal/driver fault.',
        test: 'Compare lots, lifetime counters and multi-unit failures.',
      },
    ],
    firstTest: 'Request laser pulse energy/shape vs temperature and PRF, driver current, spectrum, beam profile and thermal telemetry.',
  },
  'det-dark-afterpulse': {
    kind: 'compare',
    title: 'Dark counts vs afterpulsing in weak-signal detection',
    options: [
      {
        label: 'Dark counts',
        headline: 'Photon-free avalanches raise the noise floor',
        points: [
          'Thermal generation, tunnelling or trapping triggers counts without photons.',
          'Rate rises with temperature and bias; fills the histogram with a uniform or decaying baseline.',
          'Raises detection threshold and reduces SNR for weak far returns.',
          'Mitigate with cooling, bias optimisation, guard rings and multi-pixel coincidence.',
        ],
        meter: { label: 'Temperature dependence', value: 'Strong', pct: 85, color: 'amber' },
      },
      {
        label: 'Afterpulsing',
        headline: 'Delayed correlated cluster after a strong avalanche',
        points: [
          'Carriers trapped during an avalanche release nanoseconds to microseconds later.',
          'Appears as a cluster after strong returns and can be misread as a multi-echo or close object.',
          'Mitigate with longer hold-off/dead time, lower temperature, process improvements and histogram tail modelling.',
        ],
        meter: { label: 'Correlation with strong returns', value: 'High', pct: 90, color: 'red' },
      },
    ],
    note: 'Dead time trades afterpulsing against pile-up; model both when setting hold-off.',
  },
  'det-readout-triage': {
    kind: 'triage',
    title: 'Extra returns about 1 µs after strong detections',
    symptom: 'Fixed ~1 µs delayed cluster follows strong detections, independent of scene geometry.',
    causes: [
      {
        label: 'Afterpulsing',
        status: 'likely',
        evidence: 'Trapped carriers released with a characteristic lifetime create a correlated delayed cluster after strong avalanches.',
        test: 'Vary attenuation/rate, hold-off and temperature: afterpulsing scales with prior rate and drops with longer hold-off/cooling.',
      },
      {
        label: 'Digital / readout artifact',
        status: 'likely',
        evidence: 'Histogram bin wrap, TDC re-arm or multiplexed channel bleed produces a fixed-delay copy not tied to scene geometry.',
        test: 'Change histogram binning/clock and check whether delay matches a fixed TDC/readout slot.',
      },
      {
        label: 'Crosstalk',
        status: 'partial',
        evidence: 'Optical or electrical bleed into neighbouring channels is usually simultaneous, not fixed 1 µs delayed.',
        test: 'Mask neighbouring pixels and compare optical vs electrical coupling.',
      },
      {
        label: 'Pile-up / multipath',
        status: 'ruled',
        evidence: 'Pile-up distorts occupancy at high flux; multipath tracks scene geometry and disappears when the scene changes. Neither creates a fixed 1 µs copy after each detection.',
        test: 'Vary flux/reflection and change the target scene.',
      },
    ],
    firstTest: 'Sweep ND attenuation, dead time/hold-off and temperature; then check binning/clock and TDC offset.',
  },
  'pca-rings': {
    kind: 'slider',
    title: 'Ground ring spacing grows rapidly with range and low elevation',
    slider: { label: 'Ground range R', min: 10, max: 100, step: 5, initial: 50, unit: ' m' },
    readouts: (r) => [
      { label: 'Lateral spacing', value: `${(r * 0.00349 * 100).toFixed(0)} cm`, color: 'sky' },
      { label: 'Vertical spacing', value: `${(r * 0.00698 * 100).toFixed(0)} cm`, color: 'amber' },
      { label: 'Pedestrian samples', value: `${Math.max(1, Math.round((0.5 / (r * 0.00349)) * (1.8 / (r * 0.00698))))}`, color: 'accent' },
    ],
    gauge: {
      label: 'Spatial sample spacing (cm)',
      min: 0,
      max: 100,
      unit: ' cm',
      zones: [
        { from: 0, to: 15, label: 'dense', color: 'green' },
        { from: 15, to: 45, label: 'moderate', color: 'amber' },
        { from: 45, to: 100, label: 'sparse', color: 'red' },
      ],
      value: (r) => r * 0.698,
    },
    points: [
      'A channel at elevation φ hits flat ground at R = h / tan φ.',
      'Adjacent channels land at ΔR ≈ h Δφ / sin²φ: ring spacing grows with range.',
      'At 100 m, 0.2° is 35 cm between rays; a 1.8 m pedestrian gets only ~5 vertical samples.',
      'Non-uniform ground sampling drives small-object recall loss at distance.',
    ],
  },
  'pca-density-range': {
    kind: 'slider',
    title: 'Point count on a pedestrian falls quadratically with range',
    slider: { label: 'Range R', min: 10, max: 100, step: 5, initial: 20, unit: ' m' },
    readouts: (r) => [
      { label: 'Horizontal spacing', value: `${(r * 0.00349).toFixed(2)} m`, color: 'sky' },
      { label: 'Vertical spacing', value: `${(r * 0.00698).toFixed(2)} m`, color: 'amber' },
      { label: 'Points on 0.5×1.8 m', value: `${Math.max(1, Math.round((0.5 / (r * 0.00349)) * (1.8 / (r * 0.00698))))}`, color: 'accent' },
    ],
    gauge: {
      label: 'Relative density vs 20 m',
      min: 0,
      max: 1,
      unit: '',
      zones: [
        { from: 0, to: 0.2, label: 'very sparse', color: 'red' },
        { from: 0.2, to: 0.6, label: 'sparse', color: 'amber' },
        { from: 0.6, to: 1, label: 'dense', color: 'green' },
      ],
      value: (r) => Math.min(1, (20 / r) ** 2),
    },
    points: [
      'Transverse spacing scales as R Δθ: doubling range halves samples in each direction.',
      'At 20 m a flat pedestrian gets roughly 7×13 ≈ 92 points; at 80 m about 6.',
      'Density falls as 1/R², and real oblique/occluded surfaces are even sparser.',
      'Report range-stratified metrics, not only overall mAP.',
    ],
  },
  'pca-intensity-reflectivity': {
    kind: 'compare',
    title: 'Raw intensity vs calibrated reflectivity',
    options: [
      {
        label: 'Raw intensity',
        headline: 'What the receiver actually reports',
        points: [
          'Depends on laser energy, range (1/R² to 1/R⁴), incidence angle, footprint, reflectivity, gain, temperature and saturation.',
          'Sensor-specific and useful for saturation, blooming and hardware diagnostics.',
          'Hard to threshold across range or between sensors.',
        ],
        meter: { label: 'Scene/range dependence', value: 'High', pct: 88, color: 'amber' },
      },
      {
        label: 'Calibrated reflectivity',
        headline: 'Normalises range and angle toward a material property',
        points: [
          'Uses a sensor model/calibration to map intensity to reflectivity relative to a diffuse reference.',
          'Makes thresholds more transferable across range and sensors for lanes, drivable surface and fusion.',
          'Still biased by saturation, multi-echo, extreme incidence, wet surfaces and sensor ageing.',
        ],
        meter: { label: 'Transferability', value: 'Higher', pct: 72, color: 'green' },
      },
    ],
    note: 'Keep raw intensity for saturation diagnostics; use calibrated reflectivity for material and lane cues.',
  },
  'pca-anatomy-diagnose': {
    kind: 'triage',
    title: 'Ring gaps and a 15° missing wedge: occluder or sensor fault?',
    symptom: 'A 15° azimuth wedge is missing and some rings drop out intermittently.',
    causes: [
      {
        label: 'Scene occlusion',
        status: 'partial',
        evidence: 'A shadow cone aligns with a visible occluder, moves with the scene and clears when viewpoint changes; other rings may still see the occluder surface.',
        test: 'Check whether the wedge rotates with the vehicle or stays tied to the world.',
      },
      {
        label: 'Window blockage / contamination',
        status: 'likely',
        evidence: 'Fixed relative to the sensor, covers a contiguous angular sector across rings, often with near-range clutter or attenuated boundary returns.',
        test: 'Park with a clean window and controlled target; inspect return-rate maps per azimuth/elevation.',
      },
      {
        label: 'Emitter / electronics fault',
        status: 'likely',
        evidence: 'Dead channels, laser bank or readout faults hit specific rings/channels with no near-field clutter, and may raise health flags or timing anomalies.',
        test: 'Inspect per-ring return rate, bias/temperature, dead time and firmware counters.',
      },
      {
        label: 'Weather / filtering',
        status: 'partial',
        evidence: 'Heavy attenuation or an over-aggressive filter can remove far returns, but should not create a sharp sensor-fixed wedge with clean boundaries.',
        test: 'Compare weather/conditions and filter logs across frames.',
      },
    ],
    firstTest: 'Build return-rate maps per azimuth/elevation and check wedge persistence in world vs sensor frame.',
  },
};
