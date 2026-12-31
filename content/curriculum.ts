import type { CompetenceLevel, LearningProfile, LearningTrack, Phase, RoleOverlay } from '../src/types';

export const phases: Phase[] = [
  {
    id: 0,
    name: 'From photon to point',
    weeks: 'Week 1',
    description:
      'A LiDAR output is a list of points, which hides the chain of physical and numerical transformations that produced each one. Without that chain, every later artifact and failure looks like a software bug.',
    focus: ['Photon-to-point chain', 'Units & notation', 'Accuracy vs precision', 'Full stack map'],
  },
  {
    id: 1,
    name: 'Light, optics & link budget',
    weeks: 'Weeks 2–3',
    description:
      'Reason quantitatively about wavelength, beam divergence, apertures, filters, background light, SNR, eye safety, and the LiDAR range equation.',
    focus: ['Radiometry', 'Beam footprint', 'Range equation', 'SNR', '905 vs 1550 nm', 'Eye safety'],
  },
  {
    id: 2,
    name: 'Ranging, scanning & emitters',
    weeks: 'Weeks 4–5',
    description:
      'Compare pulsed dToF, AMCW/iToF, and FMCW ranging; then compare spinning, MEMS, OPA, and flash scanning and the lasers that feed them.',
    focus: ['dToF vs iToF vs FMCW', 'Histograms & TDC', 'Multi-echo', 'Scanning', 'EEL/VCSEL/fiber'],
  },
  {
    id: 3,
    name: 'Detectors & electronics',
    weeks: 'Week 6',
    description:
      'From PIN photodiodes to APDs, SPADs, and SiPMs: gain, noise, dead time, afterpulsing, crosstalk, saturation, and readout trade-offs.',
    focus: ['PIN/APD/SPAD/SiPM', 'PDE & noise', 'Dead time', 'Readout', 'Dynamic range'],
  },
  {
    id: 4,
    name: 'Point cloud anatomy',
    weeks: 'Weeks 7–8',
    description:
      'Read a point cloud as a measurement with structure: frames, rings, timestamps, intensity, returns, density, and occlusion.',
    focus: ['Coordinate frames', 'Spherical ↔ Cartesian', 'Rings & timestamps', 'Intensity', 'Density'],
  },
  {
    id: 5,
    name: 'Artifacts & robustness',
    weeks: 'Weeks 9–10',
    description:
      'Diagnose blooming, saturation, ghosting, mixed pixels, crosstalk, retroreflectors, glass, weather, interference, and adversarial light.',
    focus: ['Symptom → mechanism', 'Blooming vs ghost', 'Retroreflectors', 'Weather', 'Interference'],
  },
  {
    id: 6,
    name: 'Preprocessing & representations',
    weeks: 'Weeks 11–12',
    description:
      'Turn raw scans into usable tensors: validation, deskewing, ROI, downsampling, outlier removal, ground segmentation, and range/voxel/BEV views.',
    focus: ['Deskew', 'Voxel/pillar/BEV', 'Ground segmentation', 'Normals & features', 'Intensity normalization'],
  },
  {
    id: 7,
    name: 'Detection, segmentation & tracking',
    weeks: 'Weeks 13–15',
    description:
      'Classical clustering, PointNet-family encoders, voxel and pillar detectors, sparse transformers, segmentation, lane extraction, and multi-object tracking.',
    focus: ['PointPillars', 'SECOND', 'CenterPoint', 'TransFusion/BEVFusion', 'Lane intensity', 'Tracking'],
  },
  {
    id: 8,
    name: 'Calibration & sensor health',
    weeks: 'Weeks 16–18',
    description:
      'Calibrate intrinsics, extrinsics, and time; detect online misalignment; and distinguish blockage from scene occlusion using sensor-health evidence.',
    focus: ['Frames & hand-eye', 'Targetless calibration', 'Learning-based calibration', 'Misalignment detection', 'Blockage', 'FDIIR'],
  },
  {
    id: 9,
    name: 'ADAS L2–L4 & safety',
    weeks: 'Weeks 19–20',
    description:
      'Connect sensing to the vehicle: ODD, redundancy, ISO 26262, SOTIF, fail-operational design, latency, cleaning, homologation, and data loops.',
    focus: ['L2/L2+/L3/L4', 'Redundancy', 'ASIL & SOTIF', 'Fail-operational', 'Latency', 'Validation'],
  },
  {
    id: 10,
    name: 'Integration & interviews',
    weeks: 'Week 21',
    description:
      'Synthesise the stack in design reviews, incident postmortems, paper reading, and timed mock loops across hardware and software roles.',
    focus: ['End-to-end design', 'Postmortems', 'Paper reading', 'Mock loops'],
  },
];

export const roles: RoleOverlay[] = [
  {
    id: 'broad',
    name: 'Broad coverage',
    description: 'Balanced hardware, point-cloud, perception, calibration, and safety coverage for generalist roles.',
    topics: ['Signal chain', 'Artifacts', 'Perception', 'Safety basics'],
  },
  {
    id: 'hardware',
    name: 'LiDAR hardware',
    description: 'Optics, link budget, emitters, detectors, ranging, scanning, and opto-electronic trade-offs.',
    topics: ['Optics & radiometry', 'Emitters/detectors', 'Ranging', 'Scanning'],
  },
  {
    id: 'perception',
    name: 'Perception / ML',
    description: 'Preprocessing, representations, 3D detection, segmentation, lane extraction, tracking, and benchmark literacy.',
    topics: ['Preprocessing', '3D detection', 'Segmentation', 'Tracking & lanes'],
  },
  {
    id: 'systems',
    name: 'ADAS systems & integration',
    description: 'Sensor suite architecture, compute, latency, data loops, vehicle integration, and system design.',
    topics: ['Sensor suite', 'Latency', 'Integration', 'MLOps'],
  },
  {
    id: 'validation',
    name: 'Validation, safety & diagnostics',
    description: 'Calibration, blockage and fault detection, SOTIF, functional safety, homologation, and field incidents.',
    topics: ['Calibration', 'Sensor health', 'SOTIF', 'Incidents'],
  },
  {
    id: 'research',
    name: 'Research & SOTA',
    description: 'Read papers critically, compare benchmark methods, and identify assumptions and failure modes.',
    topics: ['SOTA detectors', 'Fusion', 'Benchmarks', 'Paper reading'],
  },
  {
    id: 'software',
    name: 'Software engineering',
    description: 'C++ geometry and data structures, real-time/concurrency/zero-copy pipelines, ROS 2/DDS and AUTOSAR Adaptive, profiling and quantisation, safety software process, and technical leadership.',
    topics: ['C++ & algorithms', 'Real-time concurrency', 'ROS 2/DDS', 'AUTOSAR Adaptive', 'SIL/HIL & ASPICE', 'Leadership'],
  },
];

export const softwareEngineerTrack: LearningTrack = {
  id: 'software-interview-10-week',
  name: '10-week software-engineer interview track',
  audience: 'Software engineers preparing for LiDAR perception, embedded/real-time, or ADAS platform interviews.',
  description:
    'A ten-week, project-backed interview track. Hardware physics is kept as optional reading so software candidates can explain the sensor constraints that drive their code without turning into an optics course.',
  roleId: 'software',
  weeks: [
    {
      week: 1,
      title: 'LiDAR stack, data formats and C++ cost model',
      focus: 'Trace photon-to-point and point-to-detection; read point-cloud layouts (SoA vs AoS, float32 vs 16-bit, timestamps, rings); reason about cache locality, padding and alignment; write a C++ point type and benchmark loop.',
      families: ['software-geometry', 'point-cloud-anatomy'],
      labs: ['lab-software-kdtree-radius-cpp'],
      outcome: 'Explain where a point cloud spends memory and CPU, and estimate the cost of a scan-processing stage before coding it.',
      hardwareOptional: 'Read chain-photon-budget and optics/SNR questions only to know which sensor conditions change data rates and noise.',
    },
    {
      week: 2,
      title: 'Spatial data structures and point-cloud preprocessing',
      focus: 'Radius/kNN search complexity, balanced trees vs flat arrays, voxel hashing, collision handling, deterministic iteration, and preprocessing budgets (voxel size, ROI, ground/outlier filtering) for far small objects.',
      families: ['software-geometry', 'preprocessing'],
      labs: ['lab-software-voxel-hash-cpp', 'lab-voxel-density-budget'],
      outcome: 'Choose a spatial index and preprocessing budget for nearest-neighbour, ground/ROI queries, or map storage and defend worst-case latency, memory, and small-object survival.',
      hardwareOptional: 'Optional: read beam divergence and footprint questions to connect angular sampling to spatial search density.',
    },
    {
      week: 3,
      title: 'Clustering, detection post-processing and C++ geometry',
      focus: 'Euclidean clustering, DBSCAN parameters, spatial hashing for neighbourhood queries, deterministic cluster ordering, rotated BEV IoU/NMS, and per-frame latency.',
      families: ['software-geometry', 'segmentation-tracking', 'detection'],
      labs: ['lab-software-dbscan-cpp', 'lab-code-rotated-nms'],
      outcome: 'Implement and debug clustering and rotated NMS variants, explain failure cases (bridging, sparse far objects, long boxes, yaw error), and benchmark on target-like inputs.',
      hardwareOptional: 'Optional: scan pattern and point density questions explain why eps and voxel size fail at long range.',
    },
    {
      week: 4,
      title: 'Registration, calibration and time sync',
      focus: 'Point-to-point vs point-to-plane ICP, correspondences and outlier rejection, NDT voxelisation and Newton optimisation, convergence checks, determinism, extrinsics/time-offset budgets, and reprojection error.',
      families: ['software-geometry', 'calibration'],
      labs: ['lab-software-icp-ndt-cpp', 'lab-reprojection-calibration-calc'],
      outcome: 'Diagnose non-convergence/local minima, choose ICP vs NDT for scan matching or calibration, and turn angular/time tolerances into pixel and metre errors at range.',
      hardwareOptional: 'Optional: calibration and time-sync questions motivate initial guesses and motion compensation.',
    },
    {
      week: 5,
      title: 'Concurrency, zero-copy, WCET and real-time scheduling',
      focus: 'SPSC/MPSC queues, atomics/memory ordering, race conditions/deadlocks/priority inversion, avoiding copies with shared buffers, CPU utilisation and memory bandwidth, end-to-end latency, WCET/determinism, PREEMPT_RT, and overload policies.',
      families: ['software-runtime'],
      labs: ['lab-software-spsc-ring-cpp', 'lab-latency-pipeline-budget'],
      outcome: 'Design a bounded-latency, deterministic sensor-to-perception pipeline with explicit ownership, overload/deadline policy, and worst-case timing evidence.',
      hardwareOptional: 'Optional: latency-budget question relates 100 ms to vehicle travel.',
    },
    {
      week: 6,
      title: 'Packet drivers, module APIs, middleware and fault containment',
      focus: 'Socket/UDP/TSN receive loops, batching/kernel bypass, PTP timestamps, DDS QoS/ROS 2 executors, AUTOSAR Adaptive services, API/interface design between perception modules, dependency inversion, and fault tolerance/graceful degradation/recovery.',
      families: ['software-runtime', 'software-assurance'],
      labs: ['lab-software-ros2-dds-diagnostic'],
      outcome: 'Debug drops/stale samples/latency spikes, define safe module contracts, and design containment/degraded/recovery behaviour with evidence.',
      hardwareOptional: 'Optional: system architecture data-rate question grounds bandwidth sizing.',
    },
    {
      week: 7,
      title: 'GPU/SoC profiling, INT8 quantisation and far-range detection',
      focus: 'Amdahl law, roofline thinking, CPU/GPU/NPU contention, memory bandwidth, TensorRT/ONNX quantisation, calibration datasets, per-channel scales, range-stratified recall, and accuracy/latency regression gates.',
      families: ['software-runtime', 'detection'],
      labs: ['lab-gpu-int8-profiling', 'lab-detection-far-recall'],
      outcome: 'Produce a profiling plan and a defensible INT8 deployment gate that checks per-range recall, not just average mAP.',
      hardwareOptional: 'Optional: point-rate and data-rate questions bound the I/O side of the profile.',
    },
    {
      week: 8,
      title: 'Safety software: MISRA, ASPICE, SIL/HIL and standards',
      focus: 'MISRA C++ rules and deviations, ASPICE process levels and traceability, SIL vs HIL test coverage, fault injection, UN R171/UN R157, ISO 8800 AI safety, and the June 2026 global ADS rules.',
      families: ['software-assurance'],
      labs: ['lab-software-assurance-sil-hil'],
      outcome: 'Map a code change to requirements, tests, safety evidence, and a release gate an assessor would accept.',
      hardwareOptional: 'Optional: ISO 26262/SOTIF questions explain the system safety context.',
    },
    {
      week: 9,
      title: 'Sensor health, field failures and incident leadership',
      focus: 'Distinguish blockage from scene occlusion, design health monitors and degraded modes, lead a blameless but accountable postmortem, separate triggering condition from contributing process gaps, and write corrective actions with owners/dates.',
      families: ['engineering-leadership', 'software-assurance', 'sensor-health'],
      labs: ['lab-incident-software-leadership', 'lab-blockage-vs-scene-diag'],
      outcome: 'Run a postmortem and health-triage exercise that produces testable corrective actions and protects psychological safety while owning outcomes.',
      hardwareOptional: 'Optional: field incident labs show LiDAR-specific failure chains.',
    },
    {
      week: 10,
      title: 'Mock loops, system design and behavioural stories',
      focus: 'Timed coding, system design and review questions plus STAR stories for conflict, mentoring, ownership, ambiguity, and safety pushback; close gaps with targeted review, decision challenges, and flagship project review.',
      families: ['engineering-leadership', 'interview', 'detection', 'calibration', 'sensor-health'],
      labs: ['lab-incident-tunnel-sun-brake'],
      outcome: 'Deliver a 30-second, 3-minute, and depth answer per topic, complete a full-loop mock, defend a decision challenge, and walk through one flagship project end to end.',
      links: [
        { label: 'Full-loop mock interview', to: '/mock' },
        { label: 'Decision challenges', to: '/decisions' },
        { label: 'Flagship projects', to: '/projects' },
      ],
    },
  ],
};

export const tracks: LearningTrack[] = [softwareEngineerTrack];

/** Five demonstrated-competence levels used by the evidence-based readiness matrix. */
export const competenceLevels: CompetenceLevel[] = [
  { id: 'exposure', order: 1, label: 'Exposure', description: 'I have studied this topic.' },
  { id: 'understanding', order: 2, label: 'Understanding', description: 'I can explain it without assistance and retain it over review.' },
  { id: 'application', order: 3, label: 'Application', description: 'I can solve a related lab, calculation, diagnostic, or code problem.' },
  { id: 'judgment', order: 4, label: 'Engineering judgment', description: 'I can evaluate trade-offs in design/incident work and defend a decision.' },
  { id: 'ownership', order: 5, label: 'Ownership', description: 'I can defend a production design, its failure handling, and follow-through.' },
];

/** Preparation profiles adjust the learning sequence, not just mock weighting. */
export const learningProfiles: LearningProfile[] = [
  {
    id: 'software-entering',
    name: 'Software engineer entering LiDAR',
    audience: 'Strong C++/software background, new to LiDAR sensors and automotive perception.',
    emphasis: 'Sensor fundamentals, geometry, point-cloud processing, and perception before deep real-time/system specialisation.',
    startHere: ['/roadmap/chain-photon-to-point', '/labs/code/lab-software-kdtree-radius-cpp'],
    recommendedFamilies: ['photon-to-point', 'point-cloud-anatomy', 'preprocessing', 'software-geometry', 'detection', 'segmentation-tracking'],
    recommendedLabs: ['lab-software-kdtree-radius-cpp', 'lab-software-dbscan-cpp', 'lab-software-icp-ndt-cpp', 'lab-latency-pipeline-budget'],
  },
  {
    id: 'lidar-experienced',
    name: 'Experienced LiDAR engineer',
    audience: 'Knows sensors and point clouds; needs production software, architecture, and performance depth.',
    emphasis: 'Real-time C++, concurrency and memory, data transport, production debugging, testing, and interface architecture.',
    startHere: ['/roadmap/sys-architecture-data-rate', '/labs/code/lab-software-spsc-ring-cpp'],
    recommendedFamilies: ['software-geometry', 'software-runtime', 'software-assurance', 'system-design', 'sensor-health'],
    recommendedLabs: ['lab-software-spsc-ring-cpp', 'lab-software-voxel-hash-cpp', 'lab-latency-pipeline-budget', 'lab-gpu-int8-profiling', 'lab-software-assurance-sil-hil'],
  },
  {
    id: 'senior-staff',
    name: 'Senior / staff LiDAR engineer',
    audience: 'Experienced engineer targeting staff-level system design, safety, and technical leadership.',
    emphasis: 'System design, safety and standards, architecture trade-offs, incident leadership, mentoring, and ownership.',
    startHere: ['/projects', '/decisions'],
    recommendedFamilies: ['adas-safety', 'system-design', 'software-assurance', 'engineering-leadership', 'interview'],
    recommendedLabs: ['lab-software-assurance-sil-hil', 'lab-latency-pipeline-budget', 'lab-incident-software-leadership', 'lab-incident-tunnel-sun-brake'],
  },
];


export const phasesById = new Map(phases.map((phase) => [phase.id, phase]));
