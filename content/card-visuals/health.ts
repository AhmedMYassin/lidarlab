import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const healthVisuals: Record<string, CardVisualConfig> = {
  'health-blockage-vs-occlusion': {
    kind: 'compare',
    title: 'Blocked sensor or normal scene occlusion?',
    options: [
      {
        label: 'Scene occlusion',
        headline: 'Real geometry blocks the beam path',
        points: [
          'Shadow wedge/cone aligns with a visible occluder at valid range and moves with the world as ego/viewpoint changes.',
          'Other rings around it may still see the occluder surface; disappears when the road clears.',
          'No sensor-fixed angular pattern or near-window clutter required.',
        ],
        meter: { label: 'World-fixed geometry', value: 'Yes', pct: 88, color: 'sky' },
      },
      {
        label: 'Sensor blockage',
        headline: 'Material on or right in front of the window/aperture',
        points: [
          'Missing/attenuated returns in a sensor-fixed angular sector covering many/all rings, persisting across motion and scene changes.',
          'Often short-range clutter/veiling at ~0.1–2 m, constant-range ring, saturated near returns, reduced intensity/return rate.',
          'Rotates/scales only with sensor frame or wiper motion; partial dirt gives gradual return-rate loss with range.',
        ],
        meter: { label: 'Sensor-fixed persistence', value: 'High', pct: 92, color: 'red' },
      },
    ],
    note: 'Discriminators: ignore 0–1.5 m points, check for a real occluder surface, scene motion, peers and wiper state.',
  },
  'health-return-rate-map': {
    kind: 'flow',
    title: 'Return-rate maps: baseline, compare, and read the pattern',
    stages: [
      {
        label: 'What it tracks',
        sub: 'azimuth × elevation × channel',
        detail: 'Fraction of emitted pulses producing a valid return (or valid above noise) per angular cell and time; coverage tracks whether a cell has seen returns in a window.',
      },
      {
        label: 'Baselines',
        sub: 'own history · peers · visibility',
        detail: 'Compare each cell to its recent EWMA and neighbouring cells/rings; account for sky, far range and occluders. Failure is a sudden downward change relative to own history and peer sectors.',
      },
      {
        label: 'Pattern signatures',
        sub: 'blockage vs dead channel vs TDC block',
        detail: 'Blockage affects a spatially contiguous set of rings/azimuths; a dead laser channel affects one ring across all azimuths; a dead TDC block affects a fixed channel group.',
      },
      {
        label: 'Learn carefully',
        sub: 'avoid scene confounds',
        detail: 'Learned monitors must be trained with hard negatives (tunnels, garages, rain, traffic) and validated on false-alarm rate, not just detection on clean tracks.',
      },
    ],
  },
  'health-blockage-materials': {
    kind: 'compare',
    title: 'Water film, mud, snow and a plastic bag look different to LiDAR',
    options: [
      {
        label: 'Water film / droplets',
        headline: 'Partly transmits, but adds near clutter and deflection',
        points: [
          'Dense near-range ring/cluster at ~0.1–0.5 m from backscatter at the film, sometimes bright.',
          'Reduced transmitted energy and veiling cut far range; refractive deflection creates streaks/multiple near returns.',
          'Speckled droplet clutter depends on wetting and airflow; may partly self-clear.',
        ],
        meter: { label: 'Near-range clutter', value: 'High', pct: 82, color: 'sky' },
      },
      {
        label: 'Mud / dust / salt',
        headline: 'Opaque diffuse coating, severe far-return loss',
        points: [
          'Absorbs/scatters strongly; returns from coating thickness (very near or zero if fully absorbing).',
          'Broad low/medium-intensity near wall or cluster with severe/complete loss of far returns in covered sector; no false far points.',
          'Persistent, builds over time; wiper/nozzle mechanically removes it.',
        ],
        meter: { label: 'Far-range loss', value: 'Severe', pct: 94, color: 'red' },
      },
      {
        label: 'Snow / ice',
        headline: 'Bright scattering near clutter plus attenuation',
        points: [
          'Dry snow is highly scattering: bright near clutter and broad attenuation.',
          'Wet snow/ice films scatter/absorb, often a near ring plus strong attenuation; homogeneous ice can be partly clear at 905/1550 nm.',
          'Temperature/defrost state and persistence matter; seasonal correlation.',
        ],
        meter: { label: 'Near clutter brightness', value: 'High', pct: 76, color: 'violet' },
      },
      {
        label: 'Opaque bag / sticker',
        headline: 'Physical obstruction pressed against the window',
        points: [
          'Blocks the aperture sector completely, creating a sharp sensor-fixed void or a flat close wall at bag distance.',
          'No near-ring clutter from droplets unless wet; persists until removed.',
          'Check wiper/cleaning actuation and physical inspection.',
        ],
        meter: { label: 'Sector completeness loss', value: 'High', pct: 90, color: 'amber' },
      },
    ],
  },
  'health-internal-faults': {
    kind: 'layers',
    title: 'Internal faults that degrade perception without stopping data flow',
    layers: [
      {
        label: 'Emitter / laser',
        sub: 'power drop · wavelength drift · pulse broadening',
        detail: 'Output power drop, wavelength drift, pulse broadening, thermal rollover, driver degradation or random/systematic dropouts.',
        check: 'Signatures: reduced intensity/range uniformly, SNR drop, more missed returns, often at high PRF/temperature.',
      },
      {
        label: 'Detector',
        sub: 'bias drift · dark count · afterpulse · crosstalk',
        detail: 'PIN/APD bias drift; SPAD/SiPM dark count, afterpulsing/crosstalk, dead-time/pile-up shifts, PDE degradation, excess noise, saturation faults.',
        check: 'Signatures: higher histogram pedestal, short-range clutter/ghost clusters, range bias near bright targets, per-ring/channel differences.',
      },
      {
        label: 'Timing / readout',
        sub: 'TDC · clock/PLL · ADC/TIA',
        detail: 'TDC nonlinearity/binning faults, clock/PLL drift, histogram memory/readout errors, ADC/TIA gain/offset changes, latency jitter.',
        check: 'Signatures: range bias/step errors per channel, extra range noise, banding, timestamp/clock anomalies, dropped or misaddressed points.',
      },
      {
        label: 'Scanning / mechanics',
        sub: 'encoder · mirror/bearing · MEMS',
        detail: 'Encoder drift, mirror/bearing wear, MEMS resonance shifts, phase-lock loss.',
        check: 'Signatures: azimuth jitter/periodic distortion, ring misalignment, missing sectors at specific scan phases, motor current/temperature anomalies.',
      },
      {
        label: 'Optics / window / thermal',
        sub: 'contamination · fogging · internal misalignment',
        detail: 'Contamination, coating degradation, internal window fogging/condensation, misalignment of internal optics; thermal and power subsystem faults.',
        check: 'Signatures: veiling, transmission loss, beam distortion or intermittent brown-out; correlate with temperature and cleaning state.',
      },
    ],
  },
  'health-fdiir': {
    kind: 'flow',
    title: 'FDIIR: detection, isolation, identification, recovery',
    stages: [
      {
        label: 'Detection',
        sub: 'something is abnormal',
        detail: 'Return-rate, temperature or model residual exceeds a threshold, or a learned monitor fires.',
      },
      {
        label: 'Isolation',
        sub: 'which component/sensor',
        detail: 'Determine which component is responsible and which are still healthy: compare LiDARs, cameras, radar, wheel speed/IMU, transceiver telemetry and wiper state so one blockage does not disable unrelated sensors.',
      },
      {
        label: 'Identification',
        sub: 'type · location · severity · persistence',
        detail: 'Classify fault type, sector/ring location, severity and persistence; estimate residual capability (e.g. 40% FoV degraded, max range 70 m, no far field, internal vs weather).',
      },
      {
        label: 'Recovery',
        sub: 'clean · retry · switch · degrade',
        detail: 'Clean (washer/wiper/heat), retry/confirm, recalibrate/re-sync, switch to redundant sensor or degraded mode (limit speed/ODD, disable feature, request takeover, minimal-risk stop), log DTC/snapshot and notify fleet.',
        check: 'Example: mud on forward sector → isolate forward LiDAR, identify 35% sector loss, recover via cleaning/degraded max range.',
      },
    ],
  },
  'health-false-blockage-alarm': {
    kind: 'triage',
    title: 'Blockage monitor fires in every narrow garage or tunnel',
    symptom: 'Monitor works on the test track but alarms on garages, tunnels, queues and heavy rain.',
    causes: [
      {
        label: 'Scene confounds',
        status: 'likely',
        evidence: 'Monitor learned “few valid returns / low density / high near clutter → blocked”, but garages, tunnels, trucks and traffic produce those same global features from occlusion/limited background.',
        test: 'Replay tunnel/garage/rain logs with the monitor and inspect feature attribution.',
      },
      {
        label: 'No sensor-fixed geometry',
        status: 'likely',
        evidence: 'Blockage is fixed in sensor coordinates over time/scene change; occlusion is not. The monitor uses global statistics without spatial/temporal reference.',
        test: 'Add per-azimuth/elevation return-rate anomaly vs own baseline and peers; compare across scene motion.',
      },
      {
        label: 'Biased training / hard negatives',
        status: 'partial',
        evidence: 'Training distribution was biased to open-road scenes without hard negatives (tunnels, queues, rain, walls, car washes).',
        test: 'Evaluate false-alarm rate on hard-negative suite and per-unit calibration.',
      },
      {
        label: 'Fixed thresholds / firmware change',
        status: 'partial',
        evidence: 'Thresholds not calibrated per sensor/unit; a firmware change altered point density/gating or thresholds and exposed brittleness.',
        test: 'Check version diff, per-unit baselines and threshold sensitivity.',
      },
    ],
    firstTest: 'Replay hard-negative logs and measure sensor-fixed persistence, peer disagreement, cleaning-actuator context and false-alarm rate.',
  },
  'health-design-l3-monitor': {
    kind: 'layers',
    title: 'Health-monitoring architecture for an L3 highway LiDAR suite',
    layers: [
      {
        label: 'On-sensor telemetry',
        sub: 'laser · detector · TDC · scan · thermal',
        detail: 'Emitter power, detector temperature, dark-count/noise estimate, TDC/clock status, motor speed/position, packet sequence/latency and internal temperature.',
        check: 'Fast local self-test and fault flags with timestamps.',
      },
      {
        label: 'Sensor-fixed data monitors',
        sub: 'return-rate · clutter · noise floor · crosstalk',
        detail: 'Per-sector/ring return-rate and coverage maps vs learned/adaptive baselines; near-range clutter/veiling detector; per-ring range-noise/bias; histogram noise-floor and crosstalk monitor.',
        check: 'Must reject scene occlusion by requiring sensor-frame persistence and peer disagreement.',
      },
      {
        label: 'Cross-sensor consistency',
        sub: 'overlap · calibration · timing',
        detail: 'Forward vs side LiDAR overlap, LiDAR vs radar/camera free-space and obstacle agreement, scene-change temporal tracking, calibration residual and time-sync monitors.',
        check: 'Isolate which sensor is wrong before degrading fusion.',
      },
      {
        label: 'Environment & actuator context',
        sub: 'rain/light · wiper · washer · heater',
        detail: 'Rain/light sensors, wiper/washer/heater state, ambient temperature and time since cleaning help distinguish weather from a sensor fault.',
        check: 'Cleaning response and time-to-clear are part of identification/recovery.',
      },
      {
        label: 'Policy & validation',
        sub: 'confidence · fail-operational · false alarms',
        detail: 'Fusion-level OOD/consistency checks, calibrated thresholds and confidence, fallback/degraded-mode policy (takeover + MRM) and validation with fault injection, hard negatives and field monitoring.',
        check: 'Balance low latency/high coverage against false alarms so the system never runs blind or over-reacts.',
      },
    ],
  },
};
