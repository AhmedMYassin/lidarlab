import type { ConceptFamily } from '../src/types';

/**
 * Concept families: 18 ladders, each with one shared problem and 6–12
 * single-question cards that build a complete mental model.
 */
export const families: ConceptFamily[] = [
  {
    id: 'photon-to-point',
    title: 'From photon to point',
    phase: 0,
    domain: 'shared',
    competency: 'optics-radiometry',
    problem:
      'A LiDAR output is a list of points, which hides the chain of physical and numerical transformations that produced each one. Without that chain, every later artifact and failure looks like a software bug.',
    summary:
      'Trace emit → propagate → reflect → receive → detect → time/phase → range → point → object, and keep units, frames, accuracy, and precision straight.',
    depth: 'must-know',
  },
  {
    id: 'optics-link-budget',
    title: 'Optics and the link budget',
    phase: 1,
    domain: 'hardware',
    competency: 'optics-radiometry',
    problem:
      'Range is not a single component specification. It emerges from laser energy, beam divergence, target reflectivity, receiver aperture, background light, and detector sensitivity—and every design choice trades one against another.',
    summary:
      'Build the LiDAR link budget from beam footprint to SNR, then use it to reason about wavelength, eye safety, filters, apertures, and range ambiguity.',
    depth: 'should-know',
  },
  {
    id: 'ranging-principles',
    title: 'Ranging principles',
    phase: 2,
    domain: 'hardware',
    competency: 'ranging-architectures',
    problem:
      '“Time of flight” is not one technique. Pulsed direct ToF, amplitude-modulated continuous wave, and coherent FMCW measure different quantities, fail differently, and produce different point attributes.',
    summary:
      'Compare dToF, AMCW/iToF, and FMCW; follow the timing chain through TDC, histograms, peak detection, pile-up, walk error, and multi-echo returns.',
    depth: 'should-know',
  },
  {
    id: 'scanning-architectures',
    title: 'Scanning architectures',
    phase: 2,
    domain: 'hardware',
    competency: 'ranging-architectures',
    problem:
      'A LiDAR has a limited number of laser/detector channels and must cover a wide field of view at video-like frame rates. How it steers beams determines reliability, resolution, cost, and point-cloud distortion.',
    summary:
      'Compare mechanical spinning, MEMS, optical phased arrays, flash, and hybrid/ROI scanning on point rate, FoV, robustness, and motion artifacts.',
    depth: 'should-know',
  },
  {
    id: 'emitters',
    title: 'Lasers and emitters',
    phase: 2,
    domain: 'hardware',
    competency: 'optics-radiometry',
    problem:
      'The emitter sets wavelength, pulse energy, beam quality, efficiency, and eye-safety constraints. Emitter choice propagates through optics, detector selection, and even the range equation.',
    summary:
      'Compare edge-emitting lasers, VCSELs, and fiber lasers; connect pulse energy, duty cycle, thermal load, and wavelength to system-level range and safety.',
    depth: 'advanced',
  },
  {
    id: 'detectors-electronics',
    title: 'Detectors and readout electronics',
    phase: 3,
    domain: 'hardware',
    competency: 'detectors-electronics',
    problem:
      'After a tiny reflected pulse returns, the receiver must convert photons to an electrical signal with enough gain, bandwidth, and dynamic range—without adding so much noise that weak returns disappear.',
    summary:
      'Compare PIN, APD, SPAD, and SiPM receivers; understand QE/PDE, gain, dark counts, dead time, afterpulsing, crosstalk, saturation, and readout architecture.',
    depth: 'should-know',
  },
  {
    id: 'point-cloud-anatomy',
    title: 'Point cloud anatomy',
    phase: 4,
    domain: 'pointcloud',
    competency: 'pointcloud-data',
    problem:
      'A point cloud is not an unordered set of xyz triples. Rings, timestamps, intensity, returns, frames, and density patterns encode how the sensor sampled the world—and what it could not see.',
    summary:
      'Read frames, spherical coordinates, rings, timing, intensity, dual returns, organized structure, density, and occlusion directly from the data.',
    depth: 'must-know',
  },
  {
    id: 'artifacts',
    title: 'Artifacts and their mechanisms',
    phase: 5,
    domain: 'pointcloud',
    competency: 'artifacts-robustness',
    problem:
      'Real point clouds contain returns that do not correspond to a single surface at the measured range. Blooming, ghosts, mixed pixels, crosstalk, and saturation look similar in a screenshot but have different physical causes and fixes.',
    summary:
      'Build a symptom → mechanism → detection → mitigation playbook for each major LiDAR artifact, at both sensor and software level.',
    depth: 'must-know',
  },
  {
    id: 'weather-interference',
    title: 'Weather, contamination and interference',
    phase: 5,
    domain: 'pointcloud',
    competency: 'artifacts-robustness',
    problem:
      'Rain, fog, snow, dust, sun glare, dirt films, and other LiDARs all add photons or attenuate the signal. A detector cannot tell whether a return came from a vehicle or a snowflake.',
    summary:
      'Quantify attenuation and backscatter, distinguish environmental clutter from sensor contamination, and reason about multi-LiDAR and adversarial interference.',
    depth: 'should-know',
  },
  {
    id: 'preprocessing',
    title: 'Point cloud preprocessing',
    phase: 6,
    domain: 'pointcloud',
    competency: 'preprocessing-representation',
    problem:
      'Raw scans are large, distorted by ego-motion, contaminated by the ego vehicle and weather, and not aligned to gravity. A detector trained on clean KITTI frames degrades when these steps are skipped.',
    summary:
      'Design the preprocessing chain: validation, deskewing, ROI, downsampling, outlier removal, ego filtering, ground segmentation, weather filtering, and aggregation.',
    depth: 'must-know',
  },
  {
    id: 'representations-features',
    title: 'Representations and features',
    phase: 6,
    domain: 'pointcloud',
    competency: 'preprocessing-representation',
    problem:
      'Point clouds are sparse, unordered, and irregular. Every detector or segmentation model begins by choosing a representation and a feature set that make learning tractable—and that choice sets its inductive bias.',
    summary:
      'Compare range images, voxels, pillars, BEV grids, and point tokens; then connect normals, curvature, eigenvalues, FPFH, and learned features to detection.',
    depth: 'must-know',
  },
  {
    id: 'detection',
    title: '3D object detection',
    phase: 7,
    domain: 'perception',
    competency: 'detection-segmentation',
    problem:
      'A 3D detector must turn sparse, variable-density returns into oriented boxes with class, confidence, and velocity—at latency and reliability targets that differ sharply between L2 and L3.',
    summary:
      'Move from clustering and PointNet to VoxelNet, PointPillars, SECOND, PV-RCNN, CenterPoint, VoxelNeXt, TransFusion, BEVFusion, DSVT, and occupancy—plus the metrics that judge them.',
    depth: 'must-know',
  },
  {
    id: 'segmentation-tracking',
    title: 'Segmentation, lane extraction and tracking',
    phase: 7,
    domain: 'perception',
    competency: 'detection-segmentation',
    problem:
      'Boxes alone are not a scene model. Free space, drivable surface, lane markings, semantic classes, and persistent object identities are needed to plan and to survive missed detections.',
    summary:
      'Compare semantic/panoptic segmentation, intensity-based lane extraction, Kalman and learned trackers, and the metrics that expose identity and boundary errors.',
    depth: 'must-know',
  },
  {
    id: 'calibration',
    title: 'Calibration, time sync and online misalignment',
    phase: 8,
    domain: 'perception',
    competency: 'calibration-synchronization',
    problem:
      'Every downstream fusion and geometry check assumes that LiDAR points, camera pixels, IMU samples, and vehicle motion share one coordinate frame and one clock. Mounting drift, temperature, vibration, and timestamp offsets silently break that assumption.',
    summary:
      'Cover intrinsic/extrinsic calibration, hand-eye, target-based and targetless methods, learning-based calibration, time sync, observability, and online misalignment detection versus correction.',
    depth: 'should-know',
  },
  {
    id: 'sensor-health',
    title: 'Sensor health, blockage and fault detection',
    phase: 8,
    domain: 'perception',
    competency: 'sensor-health-diagnostics',
    problem:
      'A blocked or degraded LiDAR may keep producing plausible-looking points—or silently lose part of its field of view. The vehicle must distinguish scene occlusion from sensor occlusion and decide whether it can still operate.',
    summary:
      'Diagnose blockage, contamination, coverage loss, internal faults, and intermittent failures using statistical, geometric, and learned monitors plus FDIIR and degraded-mode logic.',
    depth: 'should-know',
  },
  {
    id: 'adas-safety',
    title: 'ADAS L2–L4 and safety',
    phase: 9,
    domain: 'systems',
    competency: 'adas-safety',
    problem:
      'The same LiDAR feeds a hands-on L2 assistant and a fail-operational L3 traffic-jam system, yet the reliability, redundancy, latency, cleaning, and evidence requirements are fundamentally different.',
    summary:
      'Connect SAE levels and ODD to sensor suite design, redundancy, ISO 26262, SOTIF, fail-operational architecture, homologation, DSSAD, and validation.',
    depth: 'must-know',
  },
  {
    id: 'system-design',
    title: 'System design and data loops',
    phase: 9,
    domain: 'systems',
    competency: 'systems-mlops',
    problem:
      'A LiDAR programme succeeds or fails at the seams: sensor selection, compute budget, time synchronization, data logging, labelling, regression testing, over-the-air updates, and field monitoring.',
    summary:
      'Design the vehicle-level architecture and the data/validation loop that keeps perception trustworthy after launch.',
    depth: 'must-know',
  },
  {
    id: 'interview',
    title: 'Integration and interviews',
    phase: 10,
    domain: 'shared',
    competency: 'systems-mlops',
    problem:
      'Senior interviews and design reviews test whether you can connect physics, data, algorithms, and safety under ambiguity—not whether you memorised a model name.',
    summary:
      'Practise end-to-end design, incident postmortems, paper critique, and structured answers that state assumptions, trade-offs, evidence, and failure modes.',
    depth: 'should-know',
  },
  {
    id: 'software-geometry',
    title: 'Software geometry and data structures',
    phase: 6,
    domain: 'pointcloud',
    competency: 'preprocessing-representation',
    problem:
      'A perception stack is only as fast and correct as its spatial data structures and numerical code. Naive scans over 100k+ points, float drift, nondeterministic iteration, and hidden allocations turn good algorithms into missed frame deadlines.',
    summary:
      'Build C++ fluency for LiDAR geometry: layout and cache behaviour, k-d trees, voxel hashing, DBSCAN clustering, ICP/NDT registration, and deterministic benchmarking.',
    depth: 'must-know',
  },
  {
    id: 'software-runtime',
    title: 'Real-time runtime, middleware and deployment',
    phase: 9,
    domain: 'systems',
    competency: 'systems-mlops',
    problem:
      'Sensors, drivers, middleware, accelerators, and schedulers share one vehicle computer. Average throughput can look fine while p99 latency, jitter, copies, or a QoS mismatch breaks a safety function.',
    summary:
      'Design and debug the software runtime: concurrency and zero-copy, real-time scheduling, packet drivers, ROS 2/DDS, AUTOSAR Adaptive, GPU/SoC profiling, and INT8 quantisation.',
    depth: 'must-know',
  },
  {
    id: 'software-assurance',
    title: 'Safety software, standards and assurance',
    phase: 9,
    domain: 'systems',
    competency: 'adas-safety',
    problem:
      'Automotive and AI software must be developed, verified, and argued about in evidence an assessor and regulator can follow. A passing demo or average benchmark is not a safety argument.',
    summary:
      'Connect MISRA, ASPICE, SIL/HIL test evidence, UN R171, ISO 8800, cybersecurity, and the evolving global ADS rules to concrete engineering gates.',
    depth: 'should-know',
  },
  {
    id: 'engineering-leadership',
    title: 'Ownership, mentoring and incident leadership',
    phase: 10,
    domain: 'shared',
    competency: 'systems-mlops',
    problem:
      'Senior and staff engineers create leverage through technical judgement, clear ownership, healthy conflict, and incident leadership—not only through code or physics knowledge.',
    summary:
      'Practise structured answers for conflict, mentoring, ownership, and leading a blameless-but-accountable incident review with concrete follow-through.',
    depth: 'should-know',
  },
];

export const familiesById = new Map(families.map((family) => [family.id, family]));
