import type { Phase, RoleOverlay } from '../src/types';

export const phases: Phase[] = [
  {
    id: 0,
    name: 'Orientation',
    weeks: 'Week 1',
    description:
      'Build the end-to-end mental model: how an emitted photon becomes a timestamped 3D point, and how that point becomes a perception output.',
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
];

export const phasesById = new Map(phases.map((phase) => [phase.id, phase]));
