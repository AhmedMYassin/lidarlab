import { lab } from './labs-helpers';

/** Labs part C: sensor health, ambiguous-report interview, L3 fail-operational design. */
export const labsPartC = [
  lab({
    id: 'lab-blockage-vs-scene-diag',
    family: 'sensor-health',
    kind: 'diagnostic',
    level: 3,
    title: 'Blockage triage: tell a dirty window from a lorry, rain, or a knocked sensor',
    scenario:
      'A fleet health dashboard raises four LiDAR alerts in one week. (A) After a muddy roadworks site, a left-rear LiDAR’s return-rate map shows a contiguous dead sector of about 35° azimuth × 20° elevation at the edge of its FoV: far returns there are almost zero, a dense ring of returns appears at 0.05–0.3 m from the window, a washer/wiper cycle partly reduces the ring but the dead sector remains, no DTC is set, and the rear LiDAR sees the same scene normally in the overlap. (B) While following a lorry at 12 m for 20 minutes, the front LiDAR loses about 60% of lower-left returns and sees a dense near cloud; within one frame of changing lane everything returns to normal, and calibration residuals are nominal. (C) After 30 minutes of heavy rain at 80 km/h, every LiDAR reports about 45% fewer far returns and diffuse low-intensity points at 3–15 m across the whole FoV, strongest behind vehicles; after parking in a dry garage the diffuse clutter vanishes and far counts recover. (D) After a minor front-end parking bump, the front LiDAR’s return counts look normal and there is no collision or blockage pattern, but its LiDAR-to-camera reprojection residual jumps from 1.2 px to 4.1 px RMS and the ground plane is tilted relative to IMU; no DTC is set.',
    prompt:
      'For each vehicle, decide whether the evidence indicates a genuine sensor obstruction/contamination, scene occlusion, weather, misalignment, or an internal fault. Give the discriminating signals and follow-up tests, then state the immediate containment and permanent fix.',
    hints: [
      'Separate causes by geometry and persistence: sensor-fixed patterns persist in the sensor frame as the vehicle moves; scene occlusion disappears with motion or is explained by another sensor; weather is fleet- and location-correlated and reversible; misalignment is a geometric residual with intact returns.',
      'A contiguous azimuth–elevation sector of zero far returns plus near ring at window distance and no DTC is classic physical blockage or heavy window contamination: radar/camera may also degrade if mounted nearby, but the LiDAR health monitor must catch it without a DTC.',
      'Check overlap redundancy, per-ring/channel patterns (a whole ring or alternating channels missing points to readout/detector rather than dirt), washer response, and fixed-reference-target tests before declaring the sensor faulty.',
    ],
    modelAnswer: `**A — physical window blockage / heavy mud with contact-film/washer smear (genuine sensor obstruction).** The dead zone is fixed in the sensor frame (sector geometry stable), contiguous across azimuth and elevation, with a dense near-range ring at window distance and normal overlapping coverage from the rear LiDAR. This is not scene occlusion (the other LiDAR sees through the same region) and not weather (one unit, persists in dry conditions). Likely mud or a dirt/salt smear limited to one window area, possibly worsened by a partially effective washer. *Signals/tests:* per-sector far-return ratio vs clean baseline (e.g. <0.2 over 30° × 20°), near-range (0.05–0.5 m) return energy, washer/wiper response, visual inspection, and a fixed reference-target check in the sector. *Containment/fix:* flag blockage health state, report DTC/degraded coverage for that corner so the planner uses redundant LiDAR and restricted-lane/speed policy; dispatch cleaning/service; check washer nozzle alignment/fluid and hydrophobic coating; validate recovery on reference targets and via return-rate map after cleaning. If washing does not recover the sector, inspect for physical damage or sensor-window delamination. A health monitor must raise this from return-rate statistics even though no supplier DTC is set.

**B — scene occlusion from the lorry (not a sensor fault).** The loss is localized in the lower-left sector directly behind the lead vehicle, varies with following distance/lane, disappears immediately with motion, and appears as near-to-mid returns in the lorry’s shadow. *Signals/tests:* correlation with tracked lead-vehicle position/range; recovery after lane change; other sensors (radar sees under/around the lorry, corner LiDARs keep that region); return pattern moves in world frame, not sensor frame. *Action:* no cleaning. Sensor-health logic should subtract/report known scene occlusion and avoid raising a contamination alarm; planner keeps headway and uses radar/corner sensors. Validate by replaying following-distance logs and ensuring the health score does not falsely trigger under occlusion.

**C — weather attenuation plus distributed backscatter (rain/spray), reversible.** All sensors are affected together, the clutter is diffuse at 3–15 m, correlated with heavy rain and traffic spray, and recovers in the dry garage; there is no fixed dead sector and no window ring. *Signals/tests:* fleet-wide spatial/temporal correlation with rain rate and speed, intensity/range distribution of near clutter, normal calibration residuals, recovery in dry conditions, raw histogram background/veiling consistent with backscatter. *Containment/fix:* weather-filtering and near-clutter masks, reduced speed/headway or ODD restriction when visibility/range falls below validated threshold, ODD monitor reporting degraded range; ensure radar/camera fusion stays robust. Permanent: design rain margin (pulse energy/stacking, aperture, 1550 nm where justified), validate in rain/spray chambers, tune weather filtering, and add effective cleaning/heating. Do not blame a single sensor or treat it as a fault; also do not let weather filtering hide a real persistent fault.

**D — post-impact extrinsic misalignment/calibration shift (not blockage, not internal sensor fault).** Returns are intact and sector coverage is normal, but the rigid LiDAR→camera/IMU transform shifted after the bump, giving uniform-ish reprojection error and ground-plane tilt vs IMU while the LiDAR’s internal timing/range look normal. *Signals/tests:* held-out calibration target residuals across FoV and range; ground-plane normal vs IMU/GNSS; pairwise consistency with other LiDARs/camera; motion tests (reprojection residual should be constant if rotation/translation, not speed-dependent—if speed/turn dependent also check time sync); inspect bracket for bent mount or sheared fasteners. *Containment/fix:* flag calibration-drift DTC, disable or degrade sensor fusion that relies on that transform (or use LiDAR untransformed for collision avoidance with relaxed thresholds), require repair/re-calibration. Permanent: improve bracket/impact protection, add online misalignment monitoring and gates on fusion, and verify on post-repair road tests across ranges.

**Rule of thumb.** *Sensor-frame + persistent + near ring/dead sector → obstruction/contamination.* *World-frame + motion-correlated + explained by other sensors → scene occlusion.* *Fleet/weather-correlated + diffuse near clutter + reversible → weather.* *Normal returns + geometric residual/tilt → calibration/mount shift.* *Per-ring/channel dropouts or noise floor rise with temperature + no scene or window cause → internal detector/readout fault.* Validate all classes with reference targets, overlap cross-checks, washer-cycle records, and labelled service outcomes.`,
    checklist: [
      'Classifies A as persistent sensor-frame window blockage/contamination despite no DTC, using dead sector, near ring, washer and overlap evidence, with DTC/degraded-mode containment and cleaning/service fix',
      'Classifies B as motion-correlated scene occlusion explained by the lorry, with no cleaning and a plan to avoid false health alarms',
      'Classifies C as fleet/location-correlated reversible weather attenuation and backscatter, with weather filtering/ODD margin and validation in wet conditions',
      'Classifies D as post-impact extrinsic/calibration shift with intact returns and geometric residuals, with recalibration/containment and bracket/monitoring prevention',
      'Gives discriminating signals/tests for each class and notes internal-fault signatures (per-ring/channel dropouts, noise floor vs temperature)',
    ],
    terms: ['blockage', 'scene-occlusion', 'return-rate-map', 'water-film', 'dirt-contamination', 'fdiir', 'dtc', 'degraded-mode', 'reprojection-error', 'sensor-health-diagnostics', 'weather-filtering'],
    refs: ['fdiir', 'phm-failure', 'lidar-review', 'nchrp-748'],
    figures: ['fig-blockage-signals', 'fig-fault-taxonomy', 'fig-window-contamination'],
    promptFigure: 'fig-blockage-signals',
    tags: ['diagnostic', 'sensor-health', 'blockage', 'triage'],
    rubric: [
      ['Correctly separates persistent sensor-frame obstruction (A), motion-scene occlusion (B), reversible fleet-wide weather (C), and intact-return calibration/mount shift (D) with the defining evidence for each', 'Specifies quantitative signals/tests, immediate containment/degraded-mode actions, and permanent cause-specific fixes'],
      ['Treats all four alerts as “dirty sensor” or waits for a supplier DTC before acting on a clear blockage', 'Blames weather or scene for a persistent fixed-sector dead zone, or resets calibration without checking the mount'],
    ],
  }),

  lab({
    id: 'lab-return-rate-health-code',
    family: 'sensor-health',
    kind: 'code',
    level: 3,
    title: 'Code a per-sector return-rate health monitor and test it against synthetic faults',
    scenario:
      'You are prototyping the LiDAR health monitor before porting it to embedded C++. The sensor reports per-sector statistics each frame (a 24 azimuth sectors × 8 elevation bands grid): far-return count, near-window return count, expected count from a learned clean baseline, and track/occupancy evidence from other sensors. Faults to catch: partial window blockage (one contiguous sector loses far returns while near returns rise), water film/contamination (near returns rise broadly and far returns drop gradually), scene occlusion (a sector loses returns while a tracked object sits in front, normal cross-sensor evidence), one dead detector/TDC channel (one whole ring/elevation band or alternating sectors missing), and thermal noise drift (noise floor rises with temperature). Requirement: flag a genuine sensor-health fault within 2 s (20 frames at 10 Hz) with few false alarms per hour, and do not flag normal traffic occlusion.',
    prompt:
      'Implement a synthetic sector-statistics generator and a health scorer: per-sector far-return ratio and near-return z-score, spatial contiguity scoring, temporal persistence, cross-sensor/scene-occlusion masking, and per-ring/channel diagnostics. Evaluate true-positive detection latency and false alarms across scenarios, then describe how you would calibrate thresholds and deploy the logic.',
    code: {
      language: 'python',
      caption: 'Starter: synthetic sector stats and a persistence/contiguity health monitor (numpy only)',
      content: `import numpy as np

AZ, EL = 24, 8          # azimuth sectors x elevation bands
DT = 0.1                # 10 Hz

def baseline():
    # expected clean-sky far returns per 3D sector (dimensionless units)
    az = np.linspace(1.0, 2.2, AZ)[:, None]
    el = np.linspace(0.6, 1.4, EL)[None, :]
    return az * el

def simulate(frames=100, mode='clean', seed=0):
    rng = np.random.default_rng(seed)
    base = baseline()
    out = []
    for t in range(frames):
        far = base * rng.normal(1.0, 0.10, base.shape)
        near = np.full((AZ, EL), 0.05) * rng.uniform(0.8, 1.2, base.shape)
        occluded = np.zeros((AZ, EL), dtype=bool)
        ring_drop = 0.0
        temp = 25.0
        if mode == 'blocked' and t >= 40:
            far[6:11, 2:6] *= 0.12            # contiguous dead sector
            near[6:11, 2:6] += rng.uniform(0.6, 1.0, (5, 4))
        elif mode == 'film' and t >= 20:
            alpha = min(1.0, (t - 20) / 40.0)
            far *= (1.0 - 0.45 * alpha)
            near += rng.uniform(0.15, 0.30, base.shape) * alpha
        elif mode == 'scene' and 40 <= t < 70:
            far[4:9, 1:5] *= 0.15             # lorry shadow in front
            occluded[4:9, 1:5] = True
        elif mode == 'channel' and t >= 30:
            far[:, 5] = 0.0                  # one elevation band dead
            ring_drop = 1.0
        elif mode == 'thermal' and t >= 30:
            temp = 25.0 + 2.5 * (t - 30)
        out.append(dict(far=far, near=near, base=base, occluded=occluded,
                        ring_drop=ring_drop, temp=temp))
    return out

def health_score(stat, near_ref=None, persistence=None):
    far_ratio = stat['far'] / stat['base']          # < 1 means loss
    loss = np.clip(1.0 - far_ratio, 0.0, 1.0)
    # ignore sectors explained by a tracked occluder / other-sensor evidence
    loss_vis = np.where(stat['occluded'], 0.0, loss)
    near_excess = stat['near'] - (near_ref or 0.05)
    # contiguity: average loss over each sector with its 4-neighbourhood
    padded = np.pad(loss_vis, 1, mode='constant')
    local = (padded[1:-1, 1:-1] * 4 + padded[:-2, 1:-1] + padded[2:, 1:-1]
             + padded[1:-1, :-2] + padded[1:-1, 2:]) / 8.0
    block_score = float(np.max(local))
    near_score = float(np.max(near_excess))
    if persistence is not None:
        block_score *= persistence
        near_score *= persistence
    return dict(loss_ratio=float(np.median(far_ratio)), block=block_score,
                near=near_score, dead_band=float(np.mean(far_ratio[:, 5] < 0.2))
                if far_ratio.shape[1] > 5 else 0.0)

# TODO: run each mode, smooth scores over frames (EWMA / N-of-M),
# measure alert latency after fault onset and false alarms on "clean"/"scene",
# tune thresholds, and explain how you would derive baselines and labels from fleet data.
`,
    },
    hints: [
      'Compare each sector to a per-sensor clean baseline (learned in clear conditions or calibrated at build), not to a global average that changes with scene content; use robust statistics (median/MAD) and relative ratios.',
      'Normalize near-window returns carefully: temperature, window cleanliness, and rain affect them. Use hysteresis and N-of-M persistence (e.g. 15 of 20 frames) so single-frame scene events do not alarm.',
      'Mask sectors where another sensor or track explains occlusion; a real window blockage ignores scene changes, while a whole-ring or alternating-channel dropout points to detector/TDC/readout hardware rather than dirt.',
      'State the trade-off between detection latency and false-alarm rate: fleet-scale false alarms per hour per vehicle drive service costs; missed blockages cost safety. Report ROC/latency curves, not a single threshold.',
    ],
    modelAnswer: `**Monitor design.** The starter computes, per 3D sector $s=(az,el)$ and frame $t$, the **far-return ratio** $r_s=F_s/\\hat{F}_s$ against a learned per-sensor clean baseline (mean or robust quantile from clear-weather frames at similar speed/temperature), the **near-window excess** $n_s - n_0$, a **spatial contiguity** score (loss averaged with its 8-neighbourhood, since dirt/blockage covers a contiguous angular region rather than one cell), and a **dead-band** indicator for whole elevation rings or alternating channels. Scores are smoothed over time (EWMA or N-of-M over ~20 frames = 2 s) and gated by cross-sensor/track occlusion masks: if a tracked object or an overlapping sensor explains the missing returns, the sector’s loss does not count as sensor fault.
**Expected synthetic behaviour.** *Blocked* sector (5×4 cells, far ×0.12, near excess): block score jumps above ~0.5 within a frame or two and persists, so with N-of-M smoothing it alarms in about 0.3–0.6 s—well inside the 2 s target. *Film*: far-return ratio falls gradually and near excess rises broadly across many sectors; median loss ratio tracks progression, alarm after it crosses the health threshold (e.g. 25% loss + near excess) and persists. *Scene occlusion*: loss is masked (occluded=True), so it should produce zero alarms; even without masking, a short 3 s shadow would fail a 15-of-20 persistence rule or be cleared by the tracked lorry. *Channel*: one whole elevation band goes to zero (dead_band=1) with no near excess and no scene explanation—this is an internal detector/TDC/readout or connector fault signature, so route it to a hardware DTC path rather than a cleaning prompt. *Thermal*: far ratio stays near 1 while temperature rises; noise-floor/histogram features (not in the sector counts shown) would rise with temperature and should be monitored separately so bias regulation faults are caught before sensitivity collapses.
**Calibration and thresholds.** Do not pick thresholds on the synthetic generator alone. Build a labelled fleet dataset: service records of cleaning/repair (blockage, film), collision/repair events (mount shifts), supplier RMA records (channel/thermal faults), weather and traffic logs (negatives: lorry following, rain, garage), and deliberate test injections (partial tape/mud masks, reference targets). Use per-sensor baselines because window geometry and mounting differ; normalize for speed, scene density (e.g. open highway vs urban), temperature, and frame time. Tune with a cost model: missed blockage vs false alarm (service visit, driver annoyance) and require bounded time-to-detect for safety-relevant sectors (e.g. forward long-range) while allowing longer for side/rear. Evaluate with per-mode detection latency, false alarms per 1000 vehicle-hours, precision/recall by blockage size/position, robustness to rain (must not flood alarms), and drift/seasonal stability. Persistence (N-of-M), hysteresis (separate onset/clear thresholds), and cross-sensor corroboration cut false alarms; a shadow mode can run candidate thresholds across the fleet before enabling interventions.
**Integration.** Output a structured health state per sensor—{normal, degraded-coverage, obstructed, misaligned-suspect, internal-fault, unknown} with confidence, affected sector/ring, and time stamp—to the fusion/planner health layer. Health state must trigger DTCs, degraded-mode/redundancy fallback, cleaning prompts/actuation, and data capture for fleet mining. Port the scorer to fixed-point/embedded C++ with deterministic memory, and validate on replay logs, HIL fault injection (mask sectors, kill rings, inject noise/temperature), and on-vehicle tests with safe partial masks.` ,
    checklist: [
      'Implements a per-sector monitor comparing far returns to a learned clean baseline, plus near-window excess, spatial contiguity, and temporal persistence',
      'Masks tracked/other-sensor scene occlusion and separately identifies whole-ring/channel dropout (hardware fault) and temperature/noise-floor drift',
      'Runs all synthetic modes and reports detection latency and false alarms rather than just a single alert',
      'Explains fleet-data calibration/labelling, threshold trade-offs using a cost model, hysteresis, per-sensor baselines and shadow-mode validation',
      'Defines structured health outputs consumed by DTC/degraded-mode/fusion and embedded port plus HIL validation',
    ],
    terms: ['return-rate-map', 'blockage', 'scene-occlusion', 'fdiir', 'dtc', 'degraded-mode', 'water-film', 'sensor-health-diagnostics', 'ring', 'thermal-drift'],
    refs: ['fdiir', 'phm-failure', 'lidar-review'],
    figures: ['fig-blockage-signals', 'fig-window-contamination', 'fig-fault-taxonomy'],
    promptFigure: 'fig-blockage-signals',
    tags: ['code', 'sensor-health', 'monitoring'],
    rubric: [
      ['Implements the sector-based baseline ratio, contiguity/persistence scoring, scene-occlusion masking and channel/temperature diagnostics; simulates fault modes and reports latency/false alarms', 'Explains calibration from labelled fleet data, cost-based threshold selection, shadow mode and integration with DTC/degraded-mode and embedded constraints'],
      ['Flags every frame whose return count is low without baseline, contiguity or persistence', 'Ignores scene occlusion or treats all ring dropouts and thermal drift as window dirt'],
    ],
  }),

  lab({
    id: 'lab-interview-debug-ambiguous-report',
    family: 'interview',
    kind: 'diagnostic',
    level: 4,
    title: 'Interview: debug the vague report “our LiDAR is flaky—things vanish, ghosts appear, and it brakes at night”',
    scenario:
      'You are in a senior technical interview for a perception/sensor lead role. The interviewer slides over a bug report from a pilot fleet: “Since the last two OTA releases, the front LiDAR is flaky. Sometimes objects disappear from the point cloud, sometimes there are extra ghost objects, and last week a car braked hard at night for no reason. Supplier says the LiDAR is healthy. Please walk us through how you would debug this.” You have no logs in the room—only the ability to ask questions and reason aloud.',
    prompt:
      'Structure your spoken answer as you would in the interview: clarify the problem and scope, build a symptom-to-hypothesis matrix, specify the evidence and discriminating tests, quantify what matters, choose containment and root-cause fixes, and explain how you would prevent recurrence. Show how you handle the supplier’s “sensor is healthy” statement.',
    hints: [
      'Ask clarifying questions first: which vehicles, roads, weather, time of day, speeds, sensor positions, software/hardware versions, recent repairs, and whether the three symptoms co-occur or are separate clusters.',
      'Three symptoms have different leading hypotheses: vanishing objects → occlusion/blockage, dropout, heavy weather, timestamp/deskew or health-state fallback; ghosts → multipath/glass/reflections, interference, blooming, afterpulsing/crosstalk, misalignment or tracking duplication; night hard brake → ghost/uncertain obstacle + planner threshold, sun/headlight/glare saturation, camera-fusion pollution, or stale calibration.',
      'Handle “sensor healthy” by separating the supplier’s internal diagnostics (temperature, bias, emitter monitors) from system-level observability: blockage, calibration, time sync, and scene-dependent artifacts are not covered by a simple DTC. Ask for raw data and a joint reproduction.',
      'Do not commit to one cause; state what evidence would confirm or reject each hypothesis, the cheapest test first, and the quantitative yardstick (events per 1000 km, recall at range, px or m residual, TTC).',
    ],
    modelAnswer: `**1. Clarify and frame (before theorizing).** “Let me first check whether this is one problem or several.” Ask: Is the issue one vehicle, one route, or fleet-wide since the OTA? Which LiDAR(s), mount position, hardware/firmware/calibration versions? Do vanish, ghosts, and night braking occur together or on different trips? What weather/lighting/road (tunnels, glass façades, wet roads, low sun, night headlights)? Were there recent repairs, windscreen/bumper work, or cleaning events? Driver/operator reports and DSSAD logs? What is the baseline event rate before the OTA? Set success criteria: root cause(s) with evidence, safe containment, fix gated by regression, and monitoring.

**2. Symptom → hypothesis matrix.** *Vanishing objects:* (a) sensor blockage/contamination (fixed dead sector, near ring, no DTC); (b) scene occlusion (explained by lead vehicle, recovers with motion); (c) weather backscatter/attenuation (fleet-wide, reversible, diffuse near clutter); (d) timestamp/deskew regression or frame drop in the OTA (objects smear/disappear, error scales with speed/yaw rate); (e) health-monitor false trigger causing degraded mode or gating; (f) detector/TDC channel dropout or noise floor rise. *Ghost objects:* (a) multipath/glass/specular reflection (geometry behind surface, fixed in world, correlated with glass/tunnel); (b) mutual LiDAR interference (range changes with other vehicle, PRF-dependent, pulse coding helps); (c) blooming/crosstalk halo around retroreflectors or afterpulsing tail; (d) calibration/misalignment projecting LiDAR boxes into wrong image/lane or duplicating tracks; (e) temporal aggregation/tracker duplicating moving objects on bad flow/deskew; (f) camera-fusion injecting reflection/wiper artifacts. *Night hard brake:* (a) ghost cluster + tracker persistence + lowered planner threshold; (b) low-sun/headlight/streetlamp saturation or SPAD pile-up causing range bias/noise and false near objects; (c) night-time camera underexposure/noise polluting early fusion; (d) stale calibration causing adjacent-lane or overhead signs to project into ego path; (e) true VRU misclassified or false negative elsewhere. Note the OTA timeline: two releases giving a natural A/B comparison, and ask what changed (timestamp handling, temporal aggregation, camera fusion, planner thresholds, calibration tables).

**3. Evidence to pull and discriminating tests (cheapest/most informative first).** *Fleet/time-space analysis:* cluster events by vehicle, route, time, weather, software version, sensor serial/batch, service history; compare against the pre-OTA baseline and against vehicles not yet updated. *Raw data around events:* per-point range/intensity/ring/time, raw histogram or noise floor, multi-echo, health-monitor state, calibration residuals, temperature/bias, camera/radar frames, planner detections/tracks and threshold config, DSSAD and driver torque. *Replay and shadow mode:* replay logs through the old vs new software; A/B one component at a time (timestamp, aggregation, fusion, planner). *Reflexive tests on a vehicle:* parked covered-aperture noise/temperature test; fixed reference target at 5/10/30 m and across FoV; static vs straight vs turning vs figure-eight (separates lever-arm/extrinsic from timing); clean vs deliberately partially masked window (blockage monitor); following a lorry and driving through rain (scene/weather); glass shopfront at dusk and tunnel exit into sun (multipath/saturation). *Swap tests:* swap sensor head/ECU or reference unit; inspect mounts/connectors and cleaning response. *Supplier dispute:* ask for their internal logs and limits, then measure system-level evidence they do not cover—return-rate map vs baseline, reprojection residual, time sync, and a jointly witnessed reproduction.

**4. Quantify.** For vanishing: per-range/per-class recall and points-on-target, event rate per 1000 km, health-state timeline. For ghosts: false detections per frame and per km, ghost cluster range/angle signature relative to glass/other LiDAR, track duration. For night braking: TTC at brake onset, deceleration, number of false positives vs true positives, latency from trigger to brake, whether other sensors corroborated. Compute physical plausibility: e.g. a 0.4° yaw error shifts points 0.7 m at 100 m; a 4-frame occlusion at 24 m/s is a 9.6 m jump; an attenuation budget explains weather range loss; 6 cm fixed shift in histogram suggests walk/TDC. These numbers distinguish classes and set acceptance thresholds.

**5. Containment and communication.** Preserve data immediately; geofence/restrict speed or disable the affected feature for suspect software/vehicles if safety-relevant; roll back the OTA or revert the specific change (e.g. planner threshold) if the risk is unacceptable; notify safety/quality and supplier; give clear status to leadership with known scope (vehicles, releases, event count), uncertainty, and next checkpoints. Do not hide behind “supplier says healthy.”

**6. Root cause and permanent fix.** Choose the cause(s) supported by evidence and fix at the right layer: e.g. timestamp semantics + unit/regression test; sensor blockage health monitor + cleaning design; calibration protocol and online misalignment monitor; multipath/ghost filter with scene consistency and sensor/camera fusion gating; planner corroboration and threshold change control; update training data/augmentation and SOTIF known-unsafe scenarios. Validate with held-out logs, fault injection, shadow mode, and canary before full fleet.

**7. Prevent recurrence.** Stratified release gates (range/class/weather/night), OTA canary with automatic rollback, field KPI dashboards and data mining, supplier joint health reporting, calibration-version tracking tied to repairs, SOTIF/regression scenario updates, and a closed-loop data pipeline from field events to tests. Close by summarizing: “Given what we find, here is how I would know we fixed it and how I would know it never comes back silently.”

**Interview signal.** The best answers ask questions before diagnosing, keep multiple hypotheses alive with explicit discriminating evidence, handle ambiguity and supplier friction, use back-of-envelope numbers to choose tests, prioritize safety containment, and connect code-level fixes to system/process prevention. Avoid: declaring “LiDAR noise” and proposing only a statistical outlier filter; accepting a DTC as proof of health; or promising a fix before seeing data.`,
    checklist: [
      'Clarifies scope first (one vs many problems, vehicles/routes/weather/OTA/repairs, co-occurrence, baseline event rate, definitions of success)',
      'Builds a multi-hypothesis matrix for vanish, ghosts, and night braking, including blockage, scene occlusion, weather, timing/deskew, multipath/interference/blooming, calibration, fusion, tracking, and planner interaction',
      'Specifies cheap-to-expensive discriminating tests and raw evidence (fleet clustering, raw histograms, health state, reprojection residuals, replay/shadow, static/turning/figure-eight, covered aperture, glass/tunnel tests)',
      'Quantifies plausibility and impact (points-on-target, px/m errors, event rates, TTC) and handles the supplier claim with system-level observability and joint reproduction',
      'Gives containment, cause-specific layered fixes, and recurrence prevention (release gates, canary/rollback, field KPIs, data loop, SOTIF/regression, supplier collaboration)',
    ],
    terms: ['blockage', 'ghost', 'multipath', 'weather-filtering', 'scene-occlusion', 'reprojection-error', 'fdiir', 'data-loop', 'sotif', 'failure-analysis', 'shadow-mode'],
    refs: ['fdiir', 'ghosts-2026', 'calib-survey-2024', 'phm-failure', 'lidar-review'],
    figures: ['fig-fault-taxonomy', 'fig-end-to-end-stack', 'fig-blockage-signals'],
    promptFigure: 'fig-fault-taxonomy',
    tags: ['interview', 'debugging', 'failure-analysis', 'communication'],
    rubric: [
      ['Starts by clarifying scope and builds a structured symptom-to-hypothesis matrix spanning sensor, timing, calibration, weather/artifacts, fusion, tracking and planner', 'Specifies discriminating evidence and tests with physical/quantitative plausibility checks, handles the supplier “healthy” claim, and frames containment plus layered fixes and prevention'],
      ['Jumps to a single cause or generic “filter the points” answer without clarifying questions or data', 'Treats a supplier DTC/health claim as conclusive or ignores safety containment and validation'],
    ],
  }),

  lab({
    id: 'lab-l3-fail-operational-design',
    family: 'adas-safety',
    kind: 'design',
    level: 4,
    title: 'Design fail-operational sensing for an L3 highway pilot: how much redundancy buys what fallback time?',
    scenario:
      'You are the sensor-systems architect for an L3 highway pilot (hands-off, eyes-off inside a defined ODD: divided multi-lane highways, dry/wet roads, daylight and lit night, up to 130 km/h; traffic-jam stop-and-go at low speed is also in scope). The current concept has one front long-range LiDAR behind the grille, one front radar, one windscreen camera, corner radars, and a driver-monitoring camera. A functional-safety review asks: if the front LiDAR becomes blocked (mud, snow, water film), loses data, or develops a calibration fault while the car is at 120 km/h with a lead vehicle 2 s ahead, what happens? The team proposes a minimal-risk maneuver (MRM) to a safe stop in the current lane within 10 s of detecting a severe sensing fault, and asks whether a second, diverse front LiDAR is worth the cost. Vehicle motion is controlled by redundant braking and steering; the driver may be asleep or out of position and cannot be relied on as a fallback.',
    prompt:
      'Design the sensing architecture and fail-operational/degraded-mode strategy. Quantify the available time and distance at 120 km/h and 60 km/h, define the fault detection and confirmation budget, propose the MRM and redundancy concept, and argue whether the second front LiDAR is justified (compare a fail-safe single-LiDAR MRM architecture vs a fail-operational dual-LiDAR architecture). Cover HARA/ASIL considerations, SOTIF triggering conditions, and validation/fault-injection tests.',
    hints: [
      'Stopping distance at constant deceleration a from speed v is v²/(2a); at 120 km/h (33.3 m/s) with comfort deceleration 2 m/s² that is ~278 m and ~16.7 s, with 3 m/s² ~185 m and ~11.1 s. The 2 s lead-vehicle gap at 120 km/h is ~67 m—far less than any full stop, so MRM must preserve a safe trajectory relative to traffic, not just brake hard.',
      'Time budget = detection latency + confirmation/debounce + health-state communication + planner decision + actuator delay. At 10 Hz a 20-frame persistence monitor costs 2 s; 33.3 m/s × 2 s = 67 m. Specify budgets per stage and remember worst-case, not nominal.',
      'Redundancy is not only a second identical LiDAR: diverse sensing (radar/camera/corner LiDARs), spatial overlap, different mounting/blockage exposure, cleaning/heating, and analytic redundancy (model-based plausibility checks) can provide fail-operability. But cameras/radar have their own weather/night weaknesses.',
      'For SOTIF, think of triggering conditions with no sensor “fault”: mud blocking the grille in slush, low sun in a dirty windscreen, a reflective lorry side, roadworks dust, spray from a truck, snow build-up; these are performance limitations, not hardware failures.',
      'For ASIL, state that assignment is item-specific: HARA derives safety goals from hazardous events (unintended braking, loss of obstacle detection, loss of lateral control); braking/steering path is typically ASIL D, while perception elements may be decomposed/qualified with safety mechanisms—avoid claiming a universal ASIL for “the LiDAR”.',
    ],
    modelAnswer: `**1. Time and distance budget.** At 120 km/h (33.3 m/s), a deceleration of 2 m/s² takes 16.7 s and 278 m to stop; 3 m/s² takes 11.1 s and 185 m. At 60 km/h (16.7 m/s), 2.5 m/s² takes 6.7 s and 56 m. A 2 s gap to a lead vehicle travelling at the same 120 km/h is only ~67 m, so a 10 s, 2 m/s² MRM to a complete stop does **not** fit inside that gap if the lead brakes too or is actually stationary. Relative speed is what matters: if the lead vehicle keeps 120 km/h, decelerating smoothly in lane preserves the gap (and the lead recedes); if the lead is slower or stopped with 2 s TTC, full emergency braking is needed immediately and there is no 10 s for fault confirmation. That is why detection latency must be short and why degraded sensing must keep enough capability to detect the lead vehicle during the MRM. **Budget example:** health detection ≤0.3 s (3 frames for severe blockage/no-data), confirmation/debounce ≤1.0 s (N-of-M plus cross-sensor corroboration), health state to planner ≤0.1 s, planner/actuation ≤0.2 s → ~1.6 s worst case (≈53 m at 120 km/h). A 2 s persistence monitor alone consumes 67 m; never set persistence longer than the safety concept allows for the forward long-range zone. During that 1.6 s, the primary LiDAR is still producing degraded or missing data, so the system remains safe with nominal sensing until transition or immediately restricts reliance on the suspect unit via plausibility checks.

**2. Architecture comparison.**
- *(A) Single front LiDAR + radar + camera + corners, fail-safe to MRM.* On detection of a severe front LiDAR fault (no data, blocked sector, health state), the L3 function immediately transitions to a **minimal-risk maneuver** (controlled deceleration in lane, hazard lights, steering to keep lane, stop where safe), using radar and camera (and corner LiDARs if present) for lead-vehicle following and rear monitoring during the deceleration, with a short hands-on takeover request to the driver as an optional parallel path (not relied upon). This is fail-safe/degraded, not fail-operational for continued L3 driving. Strength: lowest cost; weakness: radar/camera alone are weaker in cut-in detection, stationary objects at long range, and night/rain; fault rate × exposure drives availability; any blockage forces mission termination. MRM time budget must fit the traffic situation (safe to decelerate in lane; if following closely, use lead-vehicle gap and controlled deceleration, not full 2 m/s² immediately).
- *(B) Dual diverse front LiDARs (second unit with different mount, e.g. roof vs grille, different wavelength/scanning or at least non-identical window/cleaning exposure) + radar + camera + corner LiDARs, fail-operational.* If one front LiDAR degrades/is blocked/miscalibrated, the health layer isolates it and the remaining diverse LiDAR + radar/camera keeps L3 engaged long enough to complete the trip or perform a planned stop (fail-operational; the second unit is not just a hot spare if the failure cause is correlated). Redundancy must be **independent**: separate power/data, separate windows/heaters/cleaners, separated fields of view so a single mud splash or snow patch cannot blind both, different failure modes (e.g. 905 nm SPAD + 1550 nm scanner or different optical path), plausibility cross-checks, and independent health monitors. A second identical LiDAR behind the same grille does not protect against mud, snow, or debris—it is correlated failure.
- *Middleware option:* dual front long-range LiDARs with different mounting plus corner LiDARs and radar/camera. Cost is materials, power, cleaning, calibration, compute (~2× front point processing), and service complexity.

**3. Recommendation.** For an L3 eyes-off highway pilot where unplanned MRM events at 120 km/h are safety-relevant and availability/consumer trust matters, **dual diverse forward sensing is justified**, but only with true diversity: e.g. a grille-mounted front long-range LiDAR plus a roof/windscreen-top long-range LiDAR (different exposure/height/window/cleaner), radar as an independent modality, camera, corner LiDARs/radars for surrounding coverage, and redundant cleaning/heating. Justify against the single-unit baseline with a quantified fault-tree/availability calculation: if front LiDAR blockage rate is λ_b per hour (measure it in fleet/weather tests), mission-abort rate and MRM exposure drop substantially with independent units; include residual correlated risks (both windows covered by freezing rain, snow build-up) handled by cleaning, ODD restriction, and driver escalation. A **fail-safe single-LiDAR** design is defensible only for a limited ODD with low-speed jam pilot where a controlled MRM in lane is low-risk, where radar/camera can reliably follow lead traffic, and where cost/availability trade-offs are explicitly accepted.

**4. Fault detection, isolation, and degraded modes.** Health layer (per lab-return-rate-health): per-sector return-rate baseline, near-window contamination, histogram noise floor/DC, temperature/bias, per-ring/TDC channel diagnostics, point-to-point time sync and calibration residual monitors. Fusion layer: cross-sensor plausibility (LiDAR vs radar detections/free-space vs camera projection), expected-return checks, track corroboration. Fault classification: *obstructed/contaminated* (cleaning attempt, degraded coverage, MRM if forward zone lost), *no-data/corrupted* (DTC, switch to redundant unit), *misaligned* (exclude sensor, use other), *internal noise/timing fault* (exclude). Degraded-mode ladder: (1) full L3; (2) L3 on remaining diverse sensors if capability validated; (3) planned MRM in lane within validated deceleration profile; (4) after stop, safe-state/parking and driver/service recovery. Never silently continue with unvalidated sensing; the planner must receive sensor-health states and calibration uncertainty, and HMI must announce takeover/MRM with sufficient lead time. Driver monitoring provides an additional escalation/fallback path for L2/transition phases but is not assumed for L3 fail-operational sensing.

**5. Safety standards and SOTIF.** HARA (ISO 26262) starts from hazardous events: unintended deceleration/braking at highway speed, loss of forward obstacle detection, undetected blockage causing delayed MRM, loss of lateral control, failure to hand over. Severity/exposure/controllability at 120 km/h usually lead to high ASIL safety goals for braking/steering functions; perception elements get allocated requirements/ASIL through item-specific analysis, safety mechanisms (diverse redundancy, plausibility, health monitoring, timing watchdog), and potential ASIL decomposition where independence is demonstrated. SOTIF (ISO 21448) addresses performance limitations without a hardware fault: triggering conditions such as mud/slush occlusion of a grille LiDAR, snow/ice on the roof window, low sun/glare with dirty windscreen, roadworks dust, heavy spray behind a truck, glass/tunnel multipath ghost clusters, reflective lorry sides causing false detections, and sensor misalignment after minor impacts. For each, define scenario, required performance (detection range, false-positive rate, health detection latency, MRM behavior), validation tests, field monitoring, and ODD restrictions. This includes unknown-unsafe scenarios—test tracks/fleets may reveal new triggering conditions (e.g. a specific ink or salt pattern) that the monitor must catch generically.

**6. Validation.** Fault-injection on HIL/vehicle: block/contaminate sectors and whole windows (mask, mud, water film), disconnect data/power, inject calibration offsets (0.1–0.5°), timing offsets, noise/dark-count rise, thermal drift, and correlated faults (both LiDARs covered); verify detection latency, isolation, degraded-mode transition, MRM trajectory and comfort, HMI; measure false alarm rate under rain/snow/spray, lorry following, glass façades, and tunnel exits. Scenario library: cut-in at 120 km/h during sensor fault, stationary vehicle ahead at 100 m, lead braking while MRM, rear-end risk during deceleration, low-sun tunnel exit, blocked grille after slush, night unlit object. Prove worst-case latency and actuator delays; validate on target SoC with p99 budgets and thermal load. Field data loop: log health states and MRM events, mine interventions/near-misses, update monitors/scenarios, track safety KPIs.`,
    checklist: [
      'Quantifies stopping distances/times and MRM/timing budgets at 120 and 60 km/h, noting relative-speed/lead-gap effects and worst-case detection latency',
      'Compares fail-safe single-LiDAR MRM vs fail-operational diverse dual-LiDAR (independent mounts/windows/cleaners, redundant power/data, health isolation) and makes a defensible recommendation',
      'Defines health monitors, fault isolation, cross-sensor plausibility, and a degraded-mode ladder ending in a validated MRM with HMI/driver procedures',
      'Covers item-specific ISO 26262 HARA/ASIL reasoning and ISO 21448 SOTIF triggering conditions (mud, snow, sun, dust, spray, multipath)',
      'Specifies fault-injection and scenario validation, worst-case latency on target hardware, and field monitoring/feedback',
    ],
    terms: ['l3', 'fail-operational', 'redundancy', 'degraded-mode', 'sae-levels', 'un-r157', 'iso-26262', 'asil', 'sotif', 'odd', 'odd-monitor', 'triggering-condition', 'unknown-unsafe', 'sensor-fusion', 'blockage', 'dtc', 'latency-budget'],
    refs: ['un-r157', 'iso-26262', 'iso-21448', 'sae-j3016', 'innoviz-l3', 'fdiir'],
    figures: ['fig-fail-operational', 'fig-adas-levels', 'fig-sotif-odd', 'fig-latency-budget'],
    promptFigure: 'fig-fail-operational',
    tags: ['design', 'adas', 'l3', 'functional-safety', 'redundancy'],
    rubric: [
      ['Computes time/distance budgets and derives detection/confirmation/MRM timing, then compares single-LiDAR fail-safe MRM with dual diverse fail-operational sensing and recommends with justification', 'Defines independent redundancy (mounts/cleaners/power/data/plausibility), health isolation and degraded-mode ladder through MRM/HMI, and covers item-specific ASIL, SOTIF triggering conditions and fault-injection/scenario validation'],
      ['Adds a second identical LiDAR behind the same grille and calls the system fail-operational', 'Ignores detection latency or assumes the driver is always available; asserts a universal ASIL for LiDAR without HARA reasoning'],
    ],
  }),
];
