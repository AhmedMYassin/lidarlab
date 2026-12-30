import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const adasVisuals: Record<string, CardVisualConfig> = {
  'adas-levels-responsibility': {
    kind: 'compare',
    title: 'What changes from L2 to L3 to L4 — and why LiDAR’s role changes',
    options: [
      {
        label: 'L2 · partial',
        headline: 'Driver supervises and performs fallback',
        points: [
          'System controls steering and speed together; human monitors the road and provides fallback.',
          'LiDAR is a performance/robustness enhancer for AEB and highway assist, often fused with camera/radar.',
          'Not necessarily fail-operational alone; warnings and time budgets matter.',
        ],
        meter: { label: 'System responsibility', value: 'Low', pct: 35, color: 'sky' },
      },
      {
        label: 'L3 · conditional',
        headline: 'System drives in ODD; user must respond to takeover',
        points: [
          'User may take eyes off the road but must respond to a request to intervene.',
          'System must manage failures long enough to reach a minimal-risk condition if the user does not respond.',
          'Needs fail-operational sensing, health monitoring, driver monitoring, handover and DSSAD.',
        ],
        meter: { label: 'System responsibility', value: 'High', pct: 78, color: 'amber' },
      },
      {
        label: 'L4 · high',
        headline: 'System performs DDT and fallback within its ODD',
        points: [
          'No human expected to take over; vehicle must achieve minimal-risk condition on its own.',
          'Needs robust sensing, redundancy/diversity and validated ODD.',
          'LiDAR is part of a safety-critical chain with fault tolerance and strict latency/calibration integrity.',
        ],
        meter: { label: 'System responsibility', value: 'Full', pct: 100, color: 'green' },
      },
    ],
    note: 'The higher the automation level, the more LiDAR must be fail-operational, monitored and validated.',
  },
  'adas-l3-fail-operational': {
    kind: 'flow',
    title: 'Why L3 needs fail-operational sensing and a DSSAD',
    stages: [
      {
        label: 'Fault occurs',
        sub: 'blockage · compute · calibration',
        detail: 'A single failure (LiDAR blockage, compute failure, calibration loss, power loss) must not instantly remove the driving function while the user may be out of the loop.',
      },
      {
        label: 'Fail-operational period',
        sub: 'keep enough function to manage failure',
        detail: 'Maintain sufficient perception/redundancy and fault-tolerant compute/power/actuation to issue a takeover request with adequate lead time.',
      },
      {
        label: 'Takeover or MRM',
        sub: 'minimal-risk manoeuvre',
        detail: 'If the driver does not respond, perform a minimal-risk manoeuvre such as stopping safely in lane or on the roadside while retaining sufficient perception.',
        check: 'Requires redundant/diverse sensing, health isolation and clear HMI escalation.',
      },
      {
        label: 'R157 + DSSAD',
        sub: 'regulation and tamper-resistant record',
        detail: 'UN R157 sets ODD, system safety, driver availability, transition demands, MRM, emergency manoeuvre and data recording rules. DSSAD stores time-stamped control status, takeover requests and failures for post-incident reconstruction.',
      },
    ],
  },
  'adas-redundancy-diversity': {
    kind: 'compare',
    title: 'Two identical LiDARs or LiDAR + camera + radar?',
    options: [
      {
        label: 'Homogeneous redundancy',
        headline: 'Two identical LiDARs protect against independent random failure only',
        points: [
          'Covers one unit dying and can improve coverage/overlap.',
          'Does not cover common-cause failures: same firmware bug, design flaw, placement under the same mud/water, same PRF/wavelength interference, shared power/thermal/cleaning failure.',
          'Increases calibration coupling and cost.',
        ],
        meter: { label: 'Common-cause resilience', value: 'Low', pct: 35, color: 'red' },
      },
      {
        label: 'Diverse redundancy',
        headline: 'Different physics, placement, suppliers and data paths',
        points: [
          'LiDAR + radar + camera: camera adds semantics/texture (glare/rain weak); radar gives robust range/velocity (coarser geometry); LiDAR gives precise 3D geometry (blockage/attenuation weak).',
          'Architectural/functional diversity with independent health monitors, compute paths and cleaning supplies.',
          'Key test: can a common cause defeat both channels?',
        ],
        meter: { label: 'Common-cause resilience', value: 'High', pct: 88, color: 'green' },
      },
    ],
    note: 'Redundancy = more than one element; diversity = different failure modes; independence = no common cause defeats both.',
  },
  'adas-functional-safety-iso26262': {
    kind: 'compare',
    title: 'ISO 26262 vs ISO 21448 (SOTIF) for LiDAR perception',
    options: [
      {
        label: 'ISO 26262',
        headline: 'Functional safety: malfunctioning behaviour from faults',
        points: [
          'Covers random hardware faults (bias shift, memory error, dropout, power failure, timing fault) and systematic design faults.',
          'Safety lifecycle: item definition, HARA, ASIL from Severity × Exposure × Controllability, safety requirements/architecture, SPFM/LFM/PMHF metrics, verification and audit.',
          'Example: prevent unintended loss of forward obstacle detection during L3 via health monitor + redundant path + degraded-mode transition.',
        ],
        meter: { label: 'Focus: malfunctions', value: 'Faults', pct: 88, color: 'sky' },
      },
      {
        label: 'ISO 21448 (SOTIF)',
        headline: 'Safety of the intended functionality: insufficiencies without malfunction',
        points: [
          'Covers performance limitations and foreseeable misuse: black car in rain, reflectivity/occlusion, distribution shift, calibration/algorithm limits.',
          'Analyses scenario space: known safe/unsafe, unknown safe/unsafe; reduces unknown-unsafe through scenario analysis, validation, field monitoring.',
          'Example: retroreflective ghost or low-sun degradation handled by ODD, mitigation and validation rather than a fault monitor alone.',
        ],
        meter: { label: 'Focus: insufficiencies', value: 'Performance', pct: 82, color: 'amber' },
      },
    ],
    note: 'LiDAR needs both: 26262 for faults and 21448 for functional/performance insufficiencies.',
  },
  'adas-sotif-unknown-unsafe': {
    kind: 'matrix',
    title: 'SOTIF scenario quadrants: shrink unknown-unsafe',
    xLabel: 'Known / understood →',
    yLabel: 'Safe / acceptable →',
    cells: [
      { label: 'Known safe', x: 0.82, y: 0.82, detail: 'Understood and validated as safe. Maintain with regression tests and field monitoring.', color: 'green' },
      { label: 'Known unsafe', x: 0.82, y: 0.2, detail: 'Failure scenarios identified (low sun in FoV, reflective sign ghosts). Mitigate or exclude by ODD/function design and verify.', color: 'amber' },
      { label: 'Unknown safe', x: 0.2, y: 0.82, detail: 'Unvalidated but probably okay. Reduce uncertainty with scenario coverage and field evidence.', color: 'sky' },
      { label: 'Unknown unsafe', x: 0.2, y: 0.2, detail: 'Undiscovered hazards with no mitigation: rare shapes/materials, glass/mud/black car, unusual geometry, weather combos, ageing, triggering conditions. Shrink with scenario analysis, simulation, track/road tests, field mining and ODD limits.', color: 'red' },
      { label: 'Field mining', x: 0.45, y: 0.45, detail: 'Shadow-mode fleet logs and incident mining discover unknown-unsafe triggers and feed new scenarios back into validation.', color: 'violet' },
    ],
    note: 'Goal: move unknown-unsafe into known-unsafe (mitigate/exclude) or known-safe (validate).',
  },
  'adas-odd-definition': {
    kind: 'layers',
    title: 'What belongs in an ODD — and how the vehicle knows it is inside it',
    layers: [
      {
        label: 'Geographic / road',
        sub: 'motorway · lanes · ramps · tunnels',
        detail: 'Road type (divided motorway, lane geometry, on/off-ramps, tunnels, bridges, construction), speed limits, map/route.',
      },
      {
        label: 'Environmental / weather',
        sub: 'rain · fog · snow · light · surface',
        detail: 'Rain/fog/snow intensity, visibility, temperature, sun angle/glare, day/night, dry/wet/ice road surface.',
      },
      {
        label: 'Traffic & dynamics',
        sub: 'density · vehicle types · speed range',
        detail: 'Traffic density, vehicle types, VRUs (often excluded on controlled-access highways), congestion/stop-and-go range, construction/emergency vehicles.',
      },
      {
        label: 'Vehicle state',
        sub: 'speed · sensor health · compute',
        detail: 'Speed window, LiDAR clean/calibrated, camera/radar functional, tyre/windscreen/loader state, fuel/battery and compute health.',
      },
      {
        label: 'Infrastructure & driver',
        sub: 'map · GNSS · V2X · driver availability',
        detail: 'Map availability, GNSS, V2X/connectivity; for L3 the driver is in seat and available for takeover (L4 has no driver requirement); software/sensor variant included.',
        check: 'ODD is a contract: inside it the system claims safety; outside it must not operate or must degrade.',
      },
      {
        label: 'ODD monitoring',
        sub: 'sense boundary · degrade',
        detail: 'Monitor map/road class, weather/wipers/rain, ambient light, sensor health, driver monitoring and connectivity; when conditions approach or cross the boundary, issue takeover or enter degraded/MRM.',
      },
    ],
  },
  'adas-l2-vs-l3-lidar-role': {
    kind: 'compare',
    title: 'LiDAR’s role in L2 ADAS vs L3 automated driving',
    options: [
      {
        label: 'L2 ADAS',
        headline: 'Performance sensor with driver as fallback',
        points: [
          'Improves detection/robustness for AEB, adaptive cruise, lane centring and hands-off assist.',
          'Failure can be tolerable if the driver is supervising and a warning/degradation is given.',
          'Focus on availability, warning lead time, false-intervention control and marketed-conditions robustness; cleaning may be passive/manual.',
        ],
        meter: { label: 'Integrity obligation', value: 'Moderate', pct: 55, color: 'sky' },
      },
      {
        label: 'L3 highway',
        headline: 'Safety-critical, fail-operational sensor within ODD',
        points: [
          'Needs verified coverage and integrity: online health/blockage/misalignment/time-sync monitoring with defined degraded states.',
          'Redundancy/diversity so one fault does not remove function before takeover/MRM.',
          'Validated cleaning with feedback, guaranteed latency/zero-drop data path, ODD-specific performance evidence, calibration validity, DSSAD logging and functional safety.',
        ],
        meter: { label: 'Integrity obligation', value: 'High', pct: 95, color: 'amber' },
      },
    ],
  },
  'adas-latency-budget': {
    kind: 'slider',
    title: 'Latency converts directly into stopping distance at highway speed',
    slider: { label: 'Sensing-through-planning latency', min: 50, max: 300, step: 10, initial: 150, unit: ' ms' },
    readouts: (ms) => {
      const v = 130 / 3.6;
      return [
        { label: 'Travel during latency', value: `${(v * ms / 1000).toFixed(1)} m`, color: 'amber' },
        { label: 'With 125 ms actuation', value: `${(v * (ms + 125) / 1000).toFixed(1)} m`, color: 'red' },
        { label: 'Latency budget status', value: ms <= 150 ? 'Within budget' : 'Over budget', color: ms <= 150 ? 'green' : 'red' },
      ];
    },
    gauge: {
      label: 'End-to-end sensing latency (budget 150 ms)',
      min: 0,
      max: 300,
      unit: ' ms',
      zones: [
        { from: 0, to: 150, label: 'budget', color: 'green' },
        { from: 150, to: 220, label: 'stale', color: 'amber' },
        { from: 220, to: 300, label: 'unsafe', color: 'red' },
      ],
      value: (ms) => ms,
    },
    points: [
      '130 km/h = 36.1 m/s: 150 ms covers 5.4 m; 100 ms covers 3.6 m; every 10 ms is 36 cm.',
      'Sensing-through-planning budget 150 ms: acquisition 60 (ROI early output), transport 5, preprocessing 10, detection+tracking 40, fusion/health 5, planning 30.',
      'Actuation/brake build-up adds 100–150 ms: 250–300 ms total ≈ 9.0–10.8 m travel before full brake response, plus mechanical braking distance.',
      'Levers: ROI/early output, overlapping LiDARs, faster model/latency, hardware timestamping and pipelining.',
    ],
  },
  'adas-fail-operational-architecture': {
    kind: 'flow',
    title: 'Where a single fault breaks the L3 chain — and how to restructure',
    stages: [
      {
        label: 'Forward LiDAR fault',
        sub: 'blockage · dirt · failure',
        detail: 'Perception loses primary forward 3D geometry. If side/rear LiDARs and cameras/radar cannot cover forward far-field, forward obstacle detection degrades or disappears.',
        check: 'Single point of failure unless redundancy covers the lane ahead.',
      },
      {
        label: 'Compute fault',
        sub: 'SoC reset or crash',
        detail: 'Perception and planner both die. Without a redundant compute channel and independent fallback/MRM function, the vehicle drops the function without a controlled stop.',
      },
      {
        label: 'Fail-operational structure',
        sub: 'diverse sensing + redundant compute',
        detail: 'Overlapping/dual-channel forward coverage or LiDAR + radar/camera diversity so no single fault removes forward obstacle/free-space capability for MRM; redundant compute with diverse software and independent power/actuation path.',
      },
      {
        label: 'Monitors & fallback',
        sub: 'safety island · health · MRM',
        detail: 'Independent health monitors on a separate MCU/safety island detect blockage, calibration/time faults and compute heartbeat failure; trigger takeover/MRM with validated timing.',
        check: 'Validate with fault injection for each single point and measure time-to-safe-state.',
      },
    ],
  },
  'adas-homologation-evidence': {
    kind: 'flow',
    title: 'What convinces a regulator that an L3 LiDAR system is safe?',
    stages: [
      {
        label: 'Safety lifecycle & docs',
        sub: 'HARA · ASIL · SOTIF · traceability',
        detail: 'Item definition, ODD, HARA, safety goals/ASIL allocation (ISO 26262), SOTIF argument (ISO 21448) covering known/unknown unsafe scenarios, FMEA/FTA, requirement traceability and V&V plans.',
      },
      {
        label: 'System design evidence',
        sub: 'fail-operational · health · MRM',
        detail: 'Redundancy/diversity and independence analysis, health monitoring/FDIIR coverage, degraded-mode/MRM validation, time-sync/latency budgets, calibration/blockage/misalignment performance, cybersecurity/OTA integrity.',
      },
      {
        label: 'Performance across ODD',
        sub: 'track · road · simulation · faults',
        detail: 'Cut-in/out, stopped vehicles, debris at range, night/low sun, rain/fog/snow limits, tunnels/reflective surfaces, multi-LiDAR interference, dirty/blocked windows, sensor faults; simulation correlation, statistical scenario coverage and fault-injection results.',
      },
      {
        label: 'Field & post-market',
        sub: 'shadow mode · monitoring · DSSAD',
        detail: 'Shadow-mode fleet data, disengagement/near-miss reporting, exposure metrics across ODD conditions, ODD boundary compliance, field monitoring and incident investigation with DSSAD records.',
      },
    ],
  },
  'adas-safety-case-design': {
    kind: 'layers',
    title: 'High-level safety case for a forward-LiDAR L3 traffic-jam feature',
    layers: [
      {
        label: 'Top goal',
        sub: 'acceptable residual risk in ODD',
        detail: 'Residual risk of the L3 traffic-jam feature is acceptable: no unreasonable risk from unimpeded collision with vehicle/obstacle ahead, unintended braking, or loss of function without safe fallback.',
      },
      {
        label: 'Hazards & safety goals',
        sub: 'detect · fail-safe · ODD · false actuation',
        detail: 'SG1 detect relevant obstacles within stopping/avoidance capability; SG2 on sensing/compute loss issue takeover + MRM; SG3 do not operate outside ODD; SG4 no unintended steering/braking from false perception; SG5 driver availability/handover correct.',
      },
      {
        label: 'Claims & evidence',
        sub: 'ODD · perception · integrity · architecture · timing',
        detail: 'C1 ODD defined/monitored; C2 perception covers rare/small/dark/occluded objects, weather, ghost/blooming, low sun; C3 LiDAR integrity (blockage, internal faults, calibration, time sync) monitored; C4 fail-operational diverse sensing/compute + independent monitors + MRM; C5 p99 timing budget; C6 HMI/handover; C7 data recording.',
        check: 'Each claim links to test, analysis, simulation, field evidence and fault-injection results.',
      },
      {
        label: 'Residual risk & operation',
        sub: 'unknown-unsafe · monitoring · updates',
        detail: 'Track residual unknown-unsafe scenarios, field monitoring, ODD boundary compliance, incident feedback and OTA safety-case updates; define what remains outside the validated envelope.',
      },
    ],
  },
};
