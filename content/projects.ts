import type { FlagshipProject, Resource } from '../src/types';
import { resolveRefs } from './sources';

/**
 * Five flagship projects. They use synthetic datasets and recorded/simulated
 * point clouds so learners do not need physical LiDAR hardware.
 */
export const flagshipProjects: FlagshipProject[] = [
  {
    id: 'project-data-pipeline',
    index: 1,
    title: 'LiDAR data processing pipeline',
    problem:
      'Build a reproducible pipeline that turns raw synthetic LiDAR packets into a clean, timestamped, frame-consistent point cloud ready for perception.',
    requirements: [
      'Parse timestamped range/azimuth/elevation samples and construct xyz + intensity + ring + return + timestamp fields.',
      'Implement coordinate transforms, ROI cropping, outlier removal, motion compensation (deskew), and voxel downsampling.',
      'Benchmark retained-point ratio, ground-plane residual, and per-stage p50/p99 latency on a recorded replay.',
    ],
    constraints: [
      'No hardware required: use synthetic or public point-cloud data plus a simple ego-motion trajectory.',
      'Keep numeric checks deterministic and unit-tested; no hidden copies or nondeterministic ordering.',
    ],
    architectureFigureId: 'fig-preprocessing-pipeline',
    implementation:
      'Provide a C++ or Python implementation with a stage-by-stage CLI. Include a replay harness and unit tests for spherical→Cartesian, transforms, and deskew. Explain why deskew precedes geometry-dependent stages.',
    labs: ['lab-software-kdtree-radius-cpp', 'lab-software-voxel-hash-cpp', 'lab-software-dbscan-cpp'],
    cards: ['preprocess-deskew', 'preprocess-pipeline', 'chain-frames'],
    tests: [
      'Known synthetic translation/rotation produces ground-truth point positions within tolerance.',
      'Deskew replay reduces flat-wall residual and ground-normal tilt during turns.',
      'Voxel downsampling is deterministic and preserves a small far object at chosen voxel sizes.',
    ],
    performanceMetrics: [
      'Per-stage p50/p99 latency and points/second',
      'Peak memory and retained-point ratio by voxel size',
      'CPU utilisation and number of hidden copies',
    ],
    failureScenarios: [
      'Timestamp unit or ego-pose interpolation error causes turn-dependent shear.',
      'Aggressive voxelisation erases a distant pedestrian before detection.',
      'Point attribute loss during serialization degrades intensity/ring cues.',
    ],
    interviewQuestions: [
      'Why must motion compensation happen before ground segmentation or voxelisation?',
      'How would you choose voxel size for a 150 m small-object requirement?',
      'When would a k-d tree, voxel hash, or dense grid be the right index?',
    ],
    refs: ['autoware', 'lidar-review', 'pcl-docs'],
  },
  {
    id: 'project-realtime-module',
    index: 2,
    title: 'Real-time perception module',
    problem:
      'Turn the clean pipeline into a bounded-latency C++ perception component that processes frames at 10 Hz while logging and diagnostics run concurrently.',
    requirements: [
      'Design interfaces and ownership for sensor input → preprocessing → detection → output.',
      'Bound latency under worst-case load with preallocated buffers, worker threads/queues, and explicit frame-drop/back-pressure policy.',
      'Instrument end-to-end latency, queue depth, CPU/memory bandwidth, and deadline misses.',
    ],
    constraints: [
      'Frame interval is 100 ms; processing sometimes takes 130 ms. Downstream consumers must not receive stale frames.',
      'The module must remain deterministic for a fixed input and configuration.',
    ],
    architectureFigureId: 'fig-system-architecture',
    implementation:
      'Implement an SPSC/MPSC ownership handoff and a synthetic workload that emulates 70–160 ms processing times. Add configurable policies (drop-oldest, drop-newest, back-pressure) and a health signal on deadline misses.',
    labs: ['lab-software-spsc-ring-cpp', 'lab-latency-pipeline-budget', 'lab-gpu-int8-profiling'],
    cards: ['rt-concurrency-zero-copy', 'rt-scheduling', 'rt-packet-driver'],
    tests: [
      'Stress test with overload and logging bursts; assert sequence integrity and no use-after-return.',
      'ThreadSanitizer/AddressSanitizer runs pass; deterministic replay matches expected frames.',
      'Latency histograms show p50/p99 and explicit drop counts under each policy.',
    ],
    performanceMetrics: [
      'End-to-end p50/p99/max latency from timestamp to output',
      'Frame age at output and drop/miss rate',
      'CPU usage, memory bandwidth, allocator calls and lock wait time',
    ],
    failureScenarios: [
      'Unbounded queue grows during a 130 ms spike and later sends stale detections.',
      'Low-priority logging holds a mutex needed by the real-time callback (priority inversion).',
      'A zero-copy buffer is overwritten while a logging consumer still holds it.',
    ],
    interviewQuestions: [
      'A new frame arrives every 100 ms and processing occasionally takes 130 ms. What happens, and how do you investigate and solve it?',
      'How do you decide whether to drop frames or apply back-pressure?',
      'Why is average CPU usage not a real-time guarantee?',
    ],
    refs: ['realtime-linux', 'cpp-core-guidelines', 'ros2-docs'],
  },
  {
    id: 'project-calibration-sync',
    index: 3,
    title: 'LiDAR calibration and synchronization',
    problem:
      'A vehicle has a LiDAR, camera, and IMU whose timestamps and extrinsics drift slightly; fusion produces inconsistent object positions after motion.',
    requirements: [
      'Define clock/timestamp semantics and a PTP/hardware-timestamp model for each sensor.',
      'Estimate/verify sensor→vehicle extrinsics and detect YAML/time-offset errors with synthetic data.',
      'Demonstrate that geometric compensation cannot fix a temporal offset and implement a clock-offset estimator/monitor.',
    ],
    constraints: [
      'Use synthetic trajectories and point clouds with known ground-truth extrinsics and time offsets.',
      'Separate acquisition time, processing time, and arrival time explicitly in logs.',
    ],
    architectureFigureId: 'fig-calibration-frames',
    implementation:
      'Build a small calibration/monitoring harness: project LiDAR edges onto a synthetic camera, sweep extrinsic and time offsets, and plot/inspect residual versus offset. Add an online residual monitor and fail/degraded signal when calibration exceeds tolerance.',
    labs: ['lab-software-icp-ndt-cpp'],
    cards: ['rt-packet-driver', 'chain-frames', 'calib-online-misalignment-loop'],
    tests: [
      'Known transforms recover extrinsics within tolerance; a deliberately wrong axis convention is rejected.',
      'Introducing a 20 ms clock offset produces speed-dependent reprojection residual; geometric calibration does not remove it.',
      'Monitor raises a calibration/timing fault before fused track error exceeds the budget.',
    ],
    performanceMetrics: [
      'Reprojection/point-plane residual versus extrinsic and time error',
      'Observability/conditioning of the calibration problem',
      'Time to detect a step change in offset under normal motion',
    ],
    failureScenarios: [
      'Timestamps are taken in user space after packet reassembly instead of at acquisition.',
      'Calibration is valid when parked but fails under vibration/thermal drift.',
      'Fusion aligns coordinates but ignores time, causing positions to disagree at speed.',
    ],
    interviewQuestions: [
      'Object positions become inconsistent after sensor fusion, but each sensor alone looks correct. How do you investigate?',
      'Why can a perfect geometric transform not compensate for wrong temporal alignment?',
      'What data would you log to separate acquisition, processing, and transport latency?',
    ],
    refs: ['autoware', 'targetless-calib-survey', 'multilica'],
  },
  {
    id: 'project-health-monitoring',
    index: 4,
    title: 'Sensor health monitoring',
    problem:
      'A production LiDAR can become dirty, blocked, thermally degraded, or silently lose coverage without setting a detector DTC.',
    requirements: [
      'Compute per-sector return-rate, near-return, intensity/noise, and temporal-consistency health features.',
      'Distinguish sensor blockage from normal scene occlusion and weather using other sensors/tracks.',
      'Define health states, confidence/availability output, degraded-mode triggers, DTC behavior, and recovery criteria.',
    ],
    constraints: [
      'Health decisions must run within the frame budget and avoid flagging normal traffic occlusion.',
      'Require a measurable false-alarm and detection-latency target.',
    ],
    architectureFigureId: 'fig-blockage-signals',
    implementation:
      'Implement a C++/Python monitor on synthetic sector statistics with injected faults (sector blockage, water film, one dead channel, thermal drift, scene occlusion). Emit structured health/sector maps over time.',
    labs: ['lab-blockage-vs-scene-diag', 'lab-return-rate-health-code', 'lab-software-assurance-sil-hil'],
    cards: ['rt-scheduling', 'qa-misra', 'qa-sil-hil-aspice'],
    tests: [
      'Fault injection detects each class within stated latency and with bounded false alarms.',
      'Normal occlusions pass; gradual water film triggers before detection range collapses.',
      'Health state transitions are deterministic and logged with evidence.',
    ],
    performanceMetrics: [
      'Detection latency per fault class',
      'False alarms per hour / false-negative rate',
      'CPU/memory overhead per frame and recovery time after cleaning',
    ],
    failureScenarios: [
      'A blocked sector is mistaken for scene occlusion and not reported.',
      'Gradual contamination produces degraded points before a binary DTC fires.',
      'A monitor resets on restart and loses persistent fault history.',
    ],
    interviewQuestions: [
      'How do you separate a blocked sensor from an object legitimately occluding a sector?',
      'What should downstream consumers receive when health is uncertain?',
      'How would you validate false-alarm rates across a fleet?',
    ],
    refs: ['fdiir', 'phm-failure', 'ghosts-2026'],
  },
  {
    id: 'project-system-design',
    index: 5,
    title: 'Production LiDAR system design',
    problem:
      'Design the complete sensing-to-ADAS architecture for a highway feature at a stated ODD, including sensing, compute, timing, safety, validation, and rollout.',
    requirements: [
      'Derive range and resolution requirements from stopping distance, latency, ODD, and target reflectivity.',
      'Specify sensor suite, data path, compute, synchronization, health/degraded modes, and fail-operational reasoning.',
      'Provide a safety argument map (ISO 26262, ISO 21448, standards/regulations), validation plan, and rollout/rollback gates.',
    ],
    constraints: [
      'State cost, power, thermal, mounting, and production-scenario assumptions explicitly.',
      'Defend why each trade-off is acceptable; do not quote a datasheet range without conditions.',
    ],
    architectureFigureId: 'fig-end-to-end-stack',
    implementation:
      'Produce a design review pack: requirements trace table, architecture diagram, latency/data-rate budget, hazard/SOTIF scenario list, HIL/SIL/vehicle test plan, and incident/data-loop update process.',
    labs: ['lab-software-assurance-sil-hil', 'lab-latency-pipeline-budget', 'lab-incident-software-leadership'],
    cards: ['int-spec-lidar-highway-l3', 'qa-standards-r171-iso8800', 'lead-ownership'],
    tests: [
      'Requirements trace from ODD/stopping distance to sensor, software, tests and evidence.',
      'Fault-injection tests demonstrate degraded-mode entry and safe behavior within budget.',
      'Sun/rain/blockage scenario tests and shadow/canary gates have explicit pass/fail criteria.',
    ],
    performanceMetrics: [
      'Detection range/recall by target/weather/range and false-positive rate',
      'End-to-end sensing-to-actuation p99 latency and deadline-miss counts',
      'Safety-goal coverage, diagnostic coverage, and field-monitor KPI trends',
    ],
    failureScenarios: [
      'A single-sensor failure removes the function without a defined degraded mode.',
      'Validation passes average mAP but fails low-sun/dirty-window/pedestrian slices.',
      'An OTA changes thresholds without a safety impact assessment or rollback gate.',
    ],
    interviewQuestions: [
      'What LiDAR would you put on an L3 highway car, and how did you derive the requirements?',
      'How do you connect perception performance to vehicle-level safety?',
      'What evidence would make you block a release?',
    ],
    refs: ['iso-26262', 'iso-21448', 'un-r157', 'un-r171', 'iso-8800', 'innoviz-l3'],
  },
].map((project) => ({ ...project, references: resolveRefs(project.refs) }));

export const projectsById = new Map(flagshipProjects.map((project) => [project.id, project]));

export type { Resource };
