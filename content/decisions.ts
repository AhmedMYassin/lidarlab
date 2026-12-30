import type { DecisionChallenge } from '../src/types';
import { resolveRefs } from './sources';

/**
 * Engineering Decision Challenges: learners commit to a decision and reasoning
 * before revealing expected senior-level reasoning, trade-offs, and evidence
 * that would change the decision.
 */
export const decisionChallenges: DecisionChallenge[] = [
  {
    id: 'decision-latency-overrun',
    index: 1,
    title: 'Point-cloud processing latency',
    scenario:
      'Your LiDAR produces 10 frames per second. The perception pipeline usually takes 70 ms, but p99 sometimes reaches 130 ms. Downstream tracking and planning consume detections at 10 Hz.',
    prompt:
      'Processing occasionally exceeds the 100 ms frame interval. What do you do first, what policies would you consider, and what evidence would justify adding threads, dropping frames, or moving work to the GPU?',
    decisionOptions: [
      'Add worker threads immediately',
      'Drop every other frame when busy',
      'Move the whole pipeline to the GPU',
      'Profile and define latency/overload requirements first',
    ],
    expectedReasoning: [
      'Start by profiling stages and measuring p50/p99/max: CPU vs memory bandwidth vs synchronisation vs algorithmic complexity vs thermal/co-tenant contention.',
      'Check queue growth: if input and processing rates are equal on average but processing jitters above 100 ms, an unbounded queue produces ever-staler detections.',
      'Define downstream tolerance: can planning use a slightly delayed but fresh-enough frame? What is the maximum acceptable age? How many consecutive misses can the function survive?',
      'Evaluate policies explicitly—drop-oldest, drop-newest (skip current if busy), bounded queue with back-pressure, deadline-triggered degraded output—and measure p99 frame age and miss impact.',
      'Parallelise only bottlenecks found by profiling, preserve deterministic ordering, and evaluate WCET/worst-case deadlines, not just mean throughput.',
    ],
    tradeoffs: [
      'Dropping frames preserves freshness but reduces update rate and can miss fast dynamics.',
      'Back-pressure can stall the sensor driver or lose packets if upstream cannot block.',
      'GPU offload may lower algorithm latency but adds transfer/synchronisation latency and shared-resource contention.',
      'More threads improve throughput but can worsen jitter, cache pressure, and nondeterminism.',
    ],
    evidenceToChangeDecision: [
      'Profile showing one stage dominates and is compute-bound without contention.',
      'Downstream requirement showing stale frames are unsafe or acceptable within a defined age budget.',
      'WCET analysis/fault injection showing a chosen policy meets the deadline across worst-case load.',
    ],
    refs: ['realtime-linux', 'autoware', 'cpp-core-guidelines'],
    terms: ['latency-budget', 'real-time-scheduling', 'zero-copy'],
  },
  {
    id: 'decision-sensor-sync',
    index: 2,
    title: 'Sensor synchronization',
    scenario:
      'A LiDAR and a radar observe the same lead vehicle, but fused boxes jump forward and backward relative to both sensors. The extrinsics were calibrated yesterday and pass projection checks in a static scene.',
    prompt:
      'How do you investigate the inconsistent fused positions, and what would you check before changing the fusion algorithm?',
    decisionOptions: [
      'Recalibrate extrinsics again',
      'Add a Kalman filter to smooth the boxes',
      'Audit timestamps, clock sync, and latency semantics first',
      'Increase fusion gating tolerance',
    ],
    expectedReasoning: [
      'A geometrically correct transform cannot fix incorrect temporal alignment. Separate acquisition time, sensor hardware timestamp, PTP clock domain, transport/packet delay, and processing time.',
      'Check timestamp semantics: is the timestamp at pulse/scan start, per-point emission, frame completion, or user-space receive? Is one sensor timestamping at frame end and another at frame start?',
      'Measure clock offset/drift (PTP lock, sync logs) and transport latency/jitter under load; replay with a controlled moving target to estimate effective time offset.',
      'Compensate ego-motion using the correct timestamps or align measurements to a common reference time; quantify residual versus time offset and speed before tuning gating.',
      'Only after timing is ruled out revisit extrinsics, motion compensation, and association logic.',
    ],
    tradeoffs: [
      'Buffering/waiting for the newest timestamp improves alignment but adds latency.',
      'Extrapolating tracks improves timeliness but increases uncertainty; motion models fail during maneuvers.',
      'Faulty smoothing can hide a timing bug and degrade safety by reporting false confidence.',
    ],
    evidenceToChangeDecision: [
      'Logs showing timestamp offset or mismatched semantics correlated with speed/fused error.',
      'Controlled replay where correcting time alignment removes the residual.',
      'PTP/transport evidence showing clock/network fault under load.',
    ],
    refs: ['autoware', 'ros2-docs', 'realtime-linux'],
    terms: ['ptp', 'time-synchronization', 'timestamp', 'zero-copy'],
  },
  {
    id: 'decision-rain-artifacts',
    index: 3,
    title: 'Adverse weather artifacts',
    scenario:
      'Heavy rain starts and the fleet reports low-intensity near-range point clouds, reduced far-range detection, and occasional ghost clusters behind vehicles. One vehicle also has a damaged window film.',
    prompt:
      'How do you distinguish environmental rain effects from sensor degradation or a perception software regression, and how do you weigh containment versus permanent fixes?',
    decisionOptions: [
      'Lower the detection threshold globally',
      'Filter all near-range points and ship immediately',
      'Build a hypothesis-driven diagnostic matrix and use fleet/independent evidence',
      'Declare a sensor fault and replace units',
    ],
    expectedReasoning: [
      'Separate weather physics (backscatter near range, attenuation reducing far returns, spray from lead vehicle) from sensor degradation (dirty/blocked window with persistent sector loss, failing channel) and software regression (new filter/model correlated with OTA).',
      'Compare across fleet vehicles/locations/weather, before/after OTA, wiper/washer state, other LiDARs/cameras/radar, and return-rate maps by sector and range.',
      'Inspect raw returns/histograms, noise floor, near-window returns, and detection metrics by range/weather; reproduce on a wet-weather rig or replay.',
      'Assess downstream safety: false-negative range loss, ghost-track false positives, and whether degraded mode/ODD restriction is required.',
      'Apply range-gating/multi-echo/weather filtering and cross-sensor gating where justified; do not globally mask near points or replace hardware without discriminating evidence.',
    ],
    tradeoffs: [
      'Aggressive near-range filtering removes rain clutter but may delete real near obstacles and debris.',
      'Raising thresholds preserves precision but loses weak far targets.',
      'Fleet-wide ODD restriction is safe but costly; local containment may not cover unseen conditions.',
    ],
    evidenceToChangeDecision: [
      'Fleet data showing effect appears only in rain regardless of hardware or software version.',
      'A blocked-window test showing persistent sector loss after cleaning/dry conditions.',
      'Replay showing a recent software change causes the regression in clear weather too.',
    ],
    refs: ['ghosts-2026', 'lidar-review', 'fdiir'],
    terms: ['weather-filtering', 'blockage', 'false-alarm', 'fdiir'],
  },
  {
    id: 'decision-production-regression',
    index: 4,
    title: 'Production regression',
    scenario:
      'A new release increases point-cloud processing latency and occasionally causes missed detections. The change touched preprocessing, a detector model, and a new logging thread.',
    prompt:
      'How do you determine whether the regression is deterministic, isolate the cause, and decide rollback versus mitigation and future safeguards?',
    decisionOptions: [
      'Roll back immediately and stop investigating',
      'Tune detection thresholds to recover recall',
      'Reproduce with recorded data, compare versions and changed subsystems, and set rollback criteria',
      'Increase CPU/GPU allocation on the fleet',
    ],
    expectedReasoning: [
      'First protect the fleet: assess safety impact and define rollback/pause criteria; preserve logs/builds/configs. Rollback may be the immediate containment while investigation continues.',
      'Establish determinism: does replay of recorded data reproduce latency and missed detections? Does it depend on load/timing, thermal, or specific data slices?',
      'Compare metrics across versions by range/weather/class plus p50/p99 latency, memory, thread contention, allocator/copy counts. Inspect each changed subsystem with ablation—preprocessing, model, logging thread.',
      'Check concurrency hazards (new logging mutex/priority inversion, queue/back-pressure, CPU contention) and model/preprocessing changes for distribution or calibration shifts.',
      'Reproduce with recorded data and controlled load; add regression tests covering timing assertions and safety-critical slices; refine canary/shadow/monitoring and release gates.',
    ],
    tradeoffs: [
      'Immediate rollback restores safety but can mask a recurring cause unless postmortem continues.',
      'Raising thresholds may recover recall but creates false-positive risk and hides the root cause.',
      'Adding hardware capacity may reduce latency without fixing algorithmic/regression issues and costs fleet-wide.',
    ],
    evidenceToChangeDecision: [
      'Replay reproduction tied to one change and an ablation restoring performance.',
      'Fleet telemetry showing correlation with software version and load conditions.',
      'A safe rollback verification showing old behavior restored across critical slices.',
    ],
    refs: ['sre-postmortem', 'realtime-linux', 'dspace-hil'],
    terms: ['regression-test', 'shadow-mode', 'ota-update', 'latency-budget'],
  },
  {
    id: 'decision-degraded-sensor',
    index: 5,
    title: 'Degraded sensor operation',
    scenario:
      'While driving, one forward LiDAR becomes partially blocked by a film of dirt/water. It still returns points from most of the field of view, so naive point-count checks look normal.',
    prompt:
      'How should the system detect degradation, report uncertainty, behave in perception and fusion, and recover—while satisfying safety requirements?',
    decisionOptions: [
      'Ignore it until a complete failure DTC occurs',
      'Silently increase detection threshold',
      'Detect sector-level degradation, report availability/confidence, enter defined degraded mode, and use fusion/redundancy',
      'Disable the forward function immediately without driver notice',
    ],
    expectedReasoning: [
      'Monitor sector-level coverage/return-rate/intensity/noise and temporal consistency against expected baseline; distinguish persistent sensor-frame loss from scene occlusion using geometry, motion, and other sensors.',
      'Propagate availability/confidence/health state to perception and fusion, not just a binary DTC; mark affected region unknown/degraded.',
      'Trigger defined degraded-mode logic based on safety requirements and ODD: raise corroboration requirements, rely on camera/radar/diverse redundancy, request driver takeover, limit speed/ODD, or execute MRM as appropriate.',
      'Record DTC/diagnostic evidence, preserve logs, prompt cleaning/service, and define recovery/revalidation criteria before restoring full capability.',
      'Validate with fault injection, HIL, and on-road dirty-window tests that detection latency and false-alarm behavior meet requirements without gaming normal occlusions.',
    ],
    tradeoffs: [
      'Sensitive monitors alarm earlier but risk nuisance degraded modes in traffic occlusion/rain.',
      'Relying on another modality preserves availability but may reduce performance in complementary failure conditions.',
      'Immediate function shutdown is safe but may create its own hazard if not coordinated with driver/HMI/MRM.',
    ],
    evidenceToChangeDecision: [
      'Sector/time data showing persistent degradation unexplained by scene geometry or other sensors.',
      'Cleaning/wiper event restoring baseline performance (confirms contamination).',
      'HIL/fleet validation showing monitor sensitivity vs false alarms and safe degraded behavior.',
    ],
    refs: ['fdiir', 'phm-failure', 'iso-21448'],
    terms: ['blockage', 'degraded-mode', 'fail-operational', 'return-rate-map', 'fdiir'],
  },
].map((challenge) => ({ ...challenge, references: resolveRefs(challenge.refs) }));

export const decisionChallengesById = new Map(decisionChallenges.map((challenge) => [challenge.id, challenge]));
