import type { AtlasEntry } from '../src/types';

/**
 * LiDAR artifact atlas: 12 field-observed artifact classes with their
 * symptoms, mechanisms, detection clues, and sensor/software mitigations.
 */
export const atlas: AtlasEntry[] = [
  {
    id: 'blooming-halo',
    name: 'Blooming and saturation halo',
    aliases: ['blooming', 'saturation halo', 'detector crosstalk halo', 'retroreflector bloom'],
    symptom:
      'A dense halo or spray of extra returns appears around a very bright target such as a retroreflective sign, licence plate, or safety vest. Returns may sit slightly in front of and behind the target, and sensitivity nearby can drop for a short time.',
    mechanism:
      'A retroreflector returns orders of magnitude more light than diffuse paint. The receiver detector or amplifier saturates, charge spills to neighbouring SPAD/SiPM microcells or readout channels (optical and electrical crosstalk), and slow recovery prolongs the apparent pulse. The result is a cluster of near-range or spread returns around the true target, not a second physical object.',
    detection: [
      'Halo surrounds a cluster with near-saturated intensity and sits at similar or slightly shorter range than the bright target.',
      'Artifact grows with target brightness/retroreflectivity and repeats across frames from the same viewing geometry.',
      'Multi-echo or waveform data show one very strong return with ringing or delayed secondary pulses; independent sensors may disagree about the halo.',
    ],
    sensorMitigation: [
      'Higher dynamic range receiver, anti-blooming SPAD/SiPM structures, active quenching and hold-off, and controlled optical attenuation for strong returns.',
      'Multi-echo or full-waveform capture so the true first return is not lost in saturation; better baffling and optical isolation to cut scatter and crosstalk.',
    ],
    softwareMitigation: [
      'Detect high-intensity target clusters and flag/exclude their near-neighbour halo using multi-echo, intensity, and spatial-spread features.',
      'Use temporal consistency and other sensors to separate thin real objects behind a sign from saturation artifacts; never delete all points near retroreflectors blindly.',
    ],
    figureId: 'fig-blooming-vs-ghost',
    cardIds: ['art-blooming', 'art-saturation', 'art-retroreflectors', 'art-bloom-vs-ghost-figure', 'chain-diagnose-range-bias'],
    labIds: ['lab-artifact-triage'],
    terms: ['blooming', 'saturation', 'crosstalk', 'retroreflector', 'retroreflector-saturation', 'dynamic-range'],
  },
  {
    id: 'multipath-ghost',
    name: 'Multipath ghost (specular reflection)',
    aliases: ['ghost', 'mirror ghost', 'reflected path echo', 'double bounce'],
    symptom:
      'A duplicate of real scene geometry appears farther away than expected, typically behind a smooth reflecting surface such as a polished wall, tunnel lining, wet road, or glass façade. Ghost points often form plausible walls or object shapes but are faint and geometrically inconsistent.',
    mechanism:
      'Part of the emitted pulse reflects specularly one or more times before returning to the receiver. The extra path length is measured as extra range, so the return is plotted behind the reflecting surface along the apparent direction. Grazing incidence and smooth surfaces increase the effect.',
    detection: [
      'Duplicate surface sits far behind a reflective plane with intensity decaying with extra bounces; symmetric wall spacing often appears in tunnels.',
      'Geometry violates free-space or ray-consistency checks and other sensors or views do not confirm it; ghost changes with viewing angle.',
      'Multi-echo or waveform data may separate the true and reflected pulses; polarisation can change on specular reflection.',
    ],
    sensorMitigation: [
      'Multi-echo and waveform capture to resolve separate paths; shorter pulses improve range separation.',
      'Polarisation-resolved receivers and better baffling/stray-light design; high-dynamic-range detection for grazing-angle returns.',
    ],
    softwareMitigation: [
      'Ray/geometry consistency checks against the reflecting surface, free-space reasoning, and ghost-background filters that use multi-echo and intensity.',
      'Temporal and multi-view consistency: reject returns not supported by another angle, frame, or sensor; map occupancy provides a prior for static reflections.',
    ],
    figureId: 'fig-ghost-multipath',
    cardIds: ['art-ghost-multipath', 'art-bloom-vs-ghost-figure', 'art-diagnose-ghost-behind-sign'],
    labIds: ['lab-artifact-triage', 'lab-incident-museum-glass-ghost'],
    terms: ['ghost', 'multipath', 'specular-reflection', 'transparent-surface'],
  },
  {
    id: 'glass-transmission-ghost',
    name: 'Glass penetration and transparent-surface ghosts',
    aliases: ['glass ghost', 'shopfront ghost', 'window transmission', 'transparent obstacle'],
    symptom:
      'Returns appear behind a glass pane or bus shelter: glass-surface reflections plus objects inside or behind the glass (mannequins, displays, interior walls) form clusters that look like obstacles behind the façade. Some views may lose returns from objects really behind the glass while showing interior contents, or show both.',
    mechanism:
      'A glass-air-glass pane both reflects a fraction of the pulse and transmits the rest. Transmitted light reflects from interior objects and returns after an extra path through the glass, while internal reflections add further delayed pulses. Dirty or wet glass increases scattering. The result is a mix of true returns from the pane, interior returns, and multipath ghosts, all of which are geometrically real paths but visually confusing.',
    detection: [
      'Clusters lie just behind a planar glass surface and align with interior displays/furniture seen by camera; points from the pane itself may show low or varying intensity.',
      'Ghost geometry changes with traffic/lighting behind the glass (interior lights, reflections of ego headlights, moving people/reflections) and may vanish or intensify at dusk.',
      'LiDAR/camera consistency checks show the apparent obstacle has no free-space support or conflicts with the glass-plane model; radar may see no obstacle if it is small or lightweight.',
    ],
    sensorMitigation: [
      'Multi-echo/waveform detection to separate glass-surface and interior returns; polarisation can distinguish specular reflection from diffuse scattering.',
      'Higher range resolution and receiver sensitivity to weak returns; roof/side sensor placement can gain geometry with a different viewing angle.',
    ],
    softwareMitigation: [
      'Detect planar transparent surfaces and model returns behind them as uncertain; use camera–LiDAR fusion consistency for transmission/reflection cues.',
      'Mine glass-fronted dusk/night scenarios as hard negatives, add SOTIF scenarios and geofenced caution, and require corroboration before hard braking on uncertain clusters behind glass.',
    ],
    figureId: 'fig-glass-multipath',
    cardIds: ['art-glass-specular', 'art-ghost-multipath'],
    labIds: ['lab-artifact-triage', 'lab-incident-museum-glass-ghost'],
    terms: ['glass-penetration', 'ghost', 'multipath', 'transparent-surface', 'specular-reflection'],
  },
  {
    id: 'mixed-pixel',
    name: 'Mixed pixel at depth discontinuities',
    aliases: ['mixed pixel', 'edge effect', 'partial return'],
    symptom:
      'At object edges the measured range is neither foreground nor background: points float in the gap, or a single return is split/broadened. Thin poles, sign edges, and leaf/foliage boundaries show fuzzy or intermediate returns; multi-return receivers may report two echoes instead.',
    mechanism:
      'The laser footprint has finite width and pulse duration. When it straddles two surfaces at different ranges, the return is a superposition of their echoes. A threshold or single-return receiver reports an intermediate (intensity-weighted) range or picks one echo arbitrarily, producing a point that lies in empty space.',
    detection: [
      'Intermediate-range points appear only at object edges or thin structures and move with the footprint/viewing geometry.',
      'Waveform or multi-echo data show two peaks or a broadened shoulder; intensity drops near partial coverage.',
      'Range uncertainty/width features, dual-return flags, or comparing neighbouring pixels/rings can flag ambiguous edge returns.',
    ],
    sensorMitigation: [
      'Shorter pulses and tighter beam divergence shrink the footprint; smaller range bins reduce the mixed zone.',
      'Multi-echo/full-waveform receivers and dual-/multi-return detection resolve two surfaces instead of merging them.',
    ],
    softwareMitigation: [
      'Propagate range uncertainty or remove isolated edge-spurious points during filtering; use dual-return flags and echo-width features as model inputs.',
      'Spatial regularization/semantic context and multi-frame consistency keep object boundaries clean; do not hard-filter all boundary points if thin obstacles (poles, cyclists) must be detected.',
    ],
    figureId: 'fig-mixed-pixel-edge',
    cardIds: ['art-mixed-pixels', 'pca-dual-return', 'preprocess-outlier'],
    labIds: ['lab-artifact-triage'],
    terms: ['mixed-pixel', 'edge-effect', 'dual-return', 'multi-echo', 'walk-error'],
  },
  {
    id: 'mutual-interference',
    name: 'Mutual LiDAR interference',
    aliases: ['cross-LiDAR interference', 'other LiDAR ghost ring', 'interference dots'],
    symptom:
      'Sparse random dots or a uniform ring/arc of returns at a fixed range appear when another LiDAR with a similar wavelength and/or PRF is nearby. The ghost range changes with the other vehicle’s distance or PRF; patterns may be periodic or dotted in azimuth.',
    mechanism:
      'Another LiDAR’s pulses enter this receiver at times unrelated to our own emission. If the other PRF is close or harmonically related, the time offset between pulse trains folds into a stable or slowly moving apparent range, forming a ring or structured ghost. Randomly timed pulses from an asynchronous LiDAR appear as sparse false alarms.',
    detection: [
      'Fixed-range ring/arc not tied to any surface, strongest in overlap direction; position moves as the other emitter’s range/PRF changes.',
      'Appears only with specific nearby vehicles/sensors and disappears when they leave or change PRF; raw timing shows returns without a matching own-pulse return window.',
      'Time-correlation with own emission window, pulse encoding, or polarisation/wavelength filters can statistically separate genuine returns.',
    ],
    sensorMitigation: [
      'Pulse coding and random/dithered/staggered PRF to decorrelate from other LiDARs; azimuth/elevation time gating keyed to own pulse.',
      'Narrowband filters and wavelength separation where architectures differ; polarisation discrimination; co-ordinated fleet/regional PRF patterns when possible.',
    ],
    softwareMitigation: [
      'Time-coincidence acceptance windows tied to own pulse code; reject returns lacking proper code/phase or appearing at a non-physical range ring.',
      'Spatial/temporal outlier filtering, cross-sensor consistency checks, and flagging during multi-LiDAR field tests; avoid treating a structured ring as an obstacle.',
    ],
    figureId: 'fig-interference-crosstalk',
    cardIds: ['weather-mutual-interference', 'art-crosstalk-interference'],
    labIds: ['lab-artifact-triage'],
    terms: ['interference', 'crosstalk', 'ghost', 'false-alarm', 'pulse-repetition-frequency', 'range-ambiguity'],
  },
  {
    id: 'crosstalk-afterpulsing',
    name: 'Internal crosstalk and afterpulsing tails',
    aliases: ['afterpulse tail', 'pixel crosstalk', 'delayed bump', 'afterpulsing'],
    symptom:
      'A small secondary bump appears at a short, roughly fixed delay (often tens of nanoseconds) after a strong return, typically on the same or adjacent pixels/channels. It can bias histogram centroid/range and create spurious close-range or duplicate returns.',
    mechanism:
      'After a SPAD avalanche, trapped carriers released later trigger a delayed afterpulse; optical or electrical coupling between neighbouring pixels/channels produces a prompt crosstalk pulse. Both appear time-locked to a bright return and scale with excess bias, temperature, and count rate.',
    detection: [
      'Fixed-delay bump after strong peaks, repeating on adjacent channels; stronger for high-intensity targets and high excess bias/temperature.',
      'Covered-aperture or single-pixel tests separate internal crosstalk/afterpulsing from scene multipath; the bump persists without scene reflectors.',
      'Time-of-flight trace/histogram tails and channel correlation matrices reveal coupled channels and dead-time effects.',
    ],
    sensorMitigation: [
      'Tune excess bias and temperature; active quenching and longer hold-off/dead time reduce afterpulsing.',
      'Isolation structures/trenches, optical baffles, and lower fill-factor crosstalk design; cooled or screened detector arrays.',
    ],
    softwareMitigation: [
      'Ignore a fixed ring of early bins or apply afterpulsing-aware peak/centroid estimation (leading-edge or matched-filter peak rather than tail-pulled centroid).',
      'Flag fixed-delay bumps and per-channel baseline offsets; temperature compensation and TDC delay calibration; separate crosstalk calibration table per array.',
    ],
    figureId: 'fig-spad-histogram-tdc',
    cardIds: ['art-crosstalk-interference', 'det-dark-afterpulse', 'det-readout-triage'],
    labIds: ['lab-detector-fault-signature', 'lab-spad-histogram-code'],
    terms: ['crosstalk', 'afterpulsing', 'dead-time', 'spad', 'pile-up', 'cfar'],
  },
  {
    id: 'weather-backscatter',
    name: 'Weather backscatter and attenuation',
    aliases: ['rain clutter', 'fog veiling', 'spray cloud', 'weather attenuation'],
    symptom:
      'Far-return counts and intensities fall across the whole FoV, while diffuse low-intensity returns fill near ranges (metres to tens of metres). In rain, spray, fog, or snow the cloud moves with the weather/lead vehicle and recovers when conditions clear.',
    mechanism:
      'Droplets, ice crystals, or dust scatter and absorb the beam (Beer–Lambert extinction exp(−2βR)) and scatter light back into the receiver before it reaches the target (backscatter/veiling). The added near-range clutter raises the noise floor and can trigger false objects, while the R⁻⁴ link-budget baseline turns modest extinction into a steep usable-range loss.',
    detection: [
      'Fleet/location/time correlation with weather; diffuse near-range cloud across many sectors versus a fixed sensor-frame sector.',
      'Far intensities fall uniformly while raw histogram background/veiling rises; returns recover after leaving rain/fog or behind a covered parking area.',
      'Spray behind a specific lorry moves with gap/vehicle and vanishes when changing lane; fog/rain affects all nearby vehicles together.',
    ],
    sensorMitigation: [
      'Design weather margin: more pulse energy where eye-safe, larger aperture, ROI/stacking, 1550 nm where justified; receiver dynamic range to tolerate near-field scatter.',
      'Window heating/hydrophobic coating/washer to stop droplets/film; radar/camera fusion which are less affected by optical extinction; ODD speed/visibility limits.',
    ],
    softwareMitigation: [
      'Weather filtering: range-dependent thresholds, near-field clutter suppression, intensity/width/ring features, dual-return handling, and temporal consistency.',
      'Cross-sensor and map-consistency checks; use radar to maintain lead-vehicle awareness; escalate to degraded mode/ODD restriction when range drops below the safety threshold.',
    ],
    figureId: 'fig-weather-attenuation',
    cardIds: ['weather-attenuation-backscatter', 'weather-veiling', 'weather-window', 'weather-diagnose-spray'],
    labIds: ['lab-weather-range-drop', 'lab-incident-fleet-ota-rain'],
    terms: ['backscatter', 'fog', 'rain-attenuation', 'dust', 'snow', 'atmospheric-transmission', 'weather-filtering', 'detection-range'],
  },
  {
    id: 'window-contamination',
    name: 'Window contamination and water film',
    aliases: ['dirty window', 'water film', 'mud blockage', 'snow cover', 'washer smear'],
    symptom:
      'A persistent sensor-fixed degradation: a dense near-window ring of returns, one or more dead sectors, or a general drop in far returns. It does not clear with vehicle motion and returns only partly or not at all after a washer cycle; repeated across frames and not explained by overlapping sensors or the scene.',
    mechanism:
      'Dust, mud, salt, oil, insects, snow, or a thin water film on the exit/entry window scatters or absorbs the beam and adds stray light. A thin film/water sheen raises near returns and reduces two-way transmission; thick mud/snow blocks sectors entirely. The washer may spread the film if fluid/nozzle/heater performance is inadequate.',
    detection: [
      'Sensor-frame-fixed dead sector or near-window ring that persists with driving; overlap LiDAR/camera sees the same scene normally.',
      'Sector return-rate map shows low far-return ratio, high near-window energy, and no relation to tracked scene occluders; washer response recorded.',
      'Reference-target test and visual inspection confirm; per-channel dead rings or noise-floor anomalies instead point to internal faults.',
    ],
    sensorMitigation: [
      'Effective washer/wiper/heater system with nozzle coverage, heated fluid, hydrophobic coating, and aerodynamic window shaping; cleaning verification sensor/feedback.',
      'Redundant sensors with separated windows/exposure and different mounting heights so one splash/mud event cannot blind all coverage.',
    ],
    softwareMitigation: [
      'Blockage health monitor uses per-sector return-rate baselines, near-window energy, contiguity, and persistence to raise DTC/degraded mode and a cleaning request.',
      'Fusion/planner gates the affected sensor or switches to redundant coverage; data capture for fleet mining and service dispatch; validate recovery after cleaning.',
    ],
    figureId: 'fig-window-contamination',
    cardIds: ['weather-window', 'health-blockage-materials', 'health-return-rate-map'],
    labIds: ['lab-blockage-vs-scene-diag', 'lab-return-rate-health-code', 'lab-incident-fleet-ota-rain'],
    terms: ['water-film', 'dirt-contamination', 'blockage', 'return-rate-map', 'fdiir', 'sensor-health-diagnostics'],
  },
  {
    id: 'intensity-clipping',
    name: 'Intensity clipping and uncalibrated reflectivity',
    aliases: ['saturated intensity', 'intensity bias', 'uncalibrated intensity'],
    symptom:
      'Raw intensity values saturate on bright targets or vary strongly with range and incidence angle on the same material. A classifier trained on raw intensity overfits to proximity and sensor settings and fails to recognize lane paint or retroreflectors consistently at other ranges.',
    mechanism:
      'Intensity is measured received power/amplitude, which depends on pulse energy, target reflectivity, range (R⁻² and footprint), incidence angle, atmospheric transmission, receiver gain, and ADC saturation. Without calibration/normalization, intensity mixes geometry and sensor response with material properties.',
    detection: [
      'Same material shows a systematic intensity–range or intensity–angle trend; saturation plateau at ADC max near retroreflectors.',
      'Cross-sensor or multi-range comparisons disagree; calibrated reflectance references show offset/gain drift.',
      'Feature importance/slice analysis shows detection/segmentation relying on range-correlated intensity rather than shape.',
    ],
    sensorMitigation: [
      'Higher ADC dynamic range or HDR combination; calibrated emitter monitor and receiver gain/temperature telemetry for normalization.',
      'Radiometric calibration using reference targets at multiple ranges/angles; stable pulse energy and temperature compensation.',
    ],
    softwareMitigation: [
      'Model-based intensity normalization using range, incidence, and sensor gain; preserve/saturate flags and propagate confidence into features.',
      'Train with range/incidence augmentation and intensity dropout to avoid spurious shortcuts; use multi-range/multi-sensor calibration and calibrated reflectivity for lane/retroreflector cues.',
    ],
    figureId: 'fig-intensity-normalization',
    cardIds: ['pca-intensity-reflectivity', 'repr-intensity-features', 'pca-what-encodes'],
    labIds: ['lab-representation-stack-design'],
    terms: ['intensity', 'calibrated-reflectivity', 'intensity-clipping', 'dynamic-range', 'intensity-normalization'],
  },
  {
    id: 'motion-distortion',
    name: 'Motion distortion and timestamp/deskew errors',
    aliases: ['deskew error', 'rolling scan distortion', 'motion distortion', 'timestamp mismatch'],
    symptom:
      'Walls lean or curve, lanes rotate, and point clouds smear or split between sensors especially at speed or during turns. Static checks may look fine; error grows with speed × scan duration or yaw rate × lever arm, and can be mistaken for calibration drift.',
    mechanism:
      'A spinning or raster LiDAR captures points at different times across a scan (often 50–100 ms). If per-point timestamps are missing, wrong (units, epoch, scan-start vs firing time), or the wrong ego pose is used, moving points are placed in a single vehicle frame using inconsistent poses. Lever-arm errors between pose reference and sensor couple yaw rate into apparent translation.',
    detection: [
      'Error scales with speed and yaw rate; straight constant-speed or stationary tests may hide it. Fixed target appears at different positions across rings/azimuth.',
      'Compare new/old software or sensor timestamp conventions; inspect per-point timestamps, pose latency, and scan-motion phase.',
      'Monitor reprojection/registration residuals versus vehicle speed/yaw rate and reference-target benchmarks; turning tests excite the problem.',
    ],
    sensorMitigation: [
      'Hardware timestamping/PTP/gPPS with per-point or per-block timestamps and low-latency pose; IMU with accurate time sync; encoder index signals.',
      'Well-defined mounting/lever arm and mechanical stability; consistent scan pattern documentation from the supplier.',
    ],
    softwareMitigation: [
      'Per-point motion compensation (deskew) using interpolated ego pose at each firing time; verify timestamp units, epoch, and reference (scan start vs firing) with unit tests.',
      'Estimate lever arm and time offset as part of calibration; add synthetic motion regression tests and validate on figure-eight, ramp, and turn maneuvers.',
    ],
    figureId: 'fig-pointcloud-anatomy',
    cardIds: ['pca-timestamps', 'pca-anatomy-diagnose', 'calib-observability'],
    labIds: ['lab-pca-frame-mismatch'],
    terms: ['motion-distortion', 'deskew', 'timestamp', 'ego-motion', 'time-synchronization', 'extrinsic-calibration'],
  },
  {
    id: 'occlusion-shadow',
    name: 'Occlusion shadow, data void, and ego-hood returns',
    aliases: ['data void', 'occlusion shadow', 'blind zone', 'ego-hood noise'],
    symptom:
      'A wedge devoid of points sits behind a nearer object (or behind the sensor body/wiper), while dense returns from the ego vehicle’s own hood, roof, mirrors, or cleaning system appear at very close range. The void moves with the occluder in world coordinates; ego returns stay fixed in the sensor frame.',
    mechanism:
      'LiDAR is line-of-sight: a foreground object blocks beams so no range data exist behind it (data void). Separately, beams hitting the ego vehicle body or sensor housing create fixed near-range returns (ego-hood/static mask). Thick spray/fog or a lowered/averaged detector can widen voids, while naive point removal can fill false free space behind thin objects.',
    detection: [
      'Void geometry aligns exactly with the occluder’s shadow and moves with it; other sensors or temporal views may see around it. Not a sensor fault if overlap coverage exists.',
      'Ego returns are fixed in the sensor frame at short constant range and angular region; static-mask calibration identifies them.',
      'Occupancy/free-space reasoning and ray casting show whether unsensed space is labelled unknown rather than free.',
    ],
    sensorMitigation: [
      'Multi-position/multi-sensor coverage (roof, corners, side) reduces blind wedges; sensor placement and cleaning-system design keep ego-body returns out of the FoV.',
      'Narrower beams/ROI scanning can concentrate on gaps; higher mounting reduces occlusion by nearby traffic.',
    ],
    softwareMitigation: [
      'Static ego mask suppresses own-body returns without deleting nearby real obstacles; ray-casting builds occupancy with explicit unknown space behind occluders.',
      'Fusion/temporal aggregation cautiously sees around transient occluders; health monitors must not misreport scene occlusion as sensor blockage.',
    ],
    figureId: 'fig-pointcloud-anatomy',
    cardIds: ['art-data-voids', 'art-ego-hood', 'pca-occlusion-shadow', 'health-blockage-vs-occlusion'],
    labIds: ['lab-blockage-vs-scene-diag', 'lab-return-rate-health-code'],
    terms: ['occlusion', 'data-void', 'ego-hood', 'static-mask', 'scene-occlusion', 'blockage'],
  },
  {
    id: 'misalignment-ghost',
    name: 'Calibration misalignment and projection ghosting',
    aliases: ['yaw offset', 'extrinsic drift', 'reprojection error', 'lane-shift ghost'],
    symptom:
      'LiDAR geometry looks normal alone, but when projected into the camera or fused with other sensors, boxes and edges land offset by pixels or tens of centimetres at range. A vehicle in the adjacent lane can appear in the ego lane, or a pedestrian appears shifted; errors grow with range for rotation and are worst near-range for translation.',
    mechanism:
      'Extrinsics (rotation and translation between LiDAR, camera, IMU, and vehicle frames), intrinsics/distortion, lever arm, and time synchronization together define the projection. A yaw/pitch error Δθ shifts projected points by f·Δθ pixels uniformly and by R·Δθ metres at range; translation error gives near-field parallax f·Δt/R; rolling-shutter/time offset adds motion-dependent error. Repair, thermal/mechanical stress, or software conventions can introduce or reveal drift.',
    detection: [
      'Held-out calibration targets or natural-edge alignment residuals across FoV and ranges; error pattern separates uniform rotation (constant pixels, growing metric with R), radial distortion/intrinsics (grows toward edges), near-field parallax (translation), and motion-dependent timing.',
      'Compare LiDAR box/free-space against camera and radar in adjacent-lane and cross-modal consistency checks; track calibration residual online.',
      'Service/repair history or impact event tied to sudden residual step; static 3 m target checks lack sensitivity for rotation (0.4° is only ~2 cm at 3 m but 0.7 m at 100 m).',
    ],
    sensorMitigation: [
      'Rigid, protected mounts with repeatable locating features; service procedures requiring recalibration after windscreen/bumper/bracket work and capable multi-range/multi-FoV target equipment.',
      'Redundant/diverse sensing and reference targets; temperature/mechanical design to limit drift; hardware timestamping/PTP for time alignment.',
    ],
    softwareMitigation: [
      'Multi-range, multi-pose target calibration and bundle adjustment; validate on held-out boards/FoV/range bins; version calibration tied to VIN and part changes.',
      'Online targetless/learned misalignment monitoring with observability/confidence; propagate calibration uncertainty and gate/robustify fusion; trigger DTC/degraded mode and post-repair regression tests.',
    ],
    figureId: 'fig-reprojection-error',
    cardIds: ['calib-online-misalignment-loop', 'calib-targetless', 'calib-learned', 'calib-observability', 'calib-diagnose-repair-shift'],
    labIds: ['lab-incident-calib-after-repair', 'lab-reprojection-calibration-calc', 'lab-pca-frame-mismatch'],
    terms: ['misalignment', 'extrinsic-calibration', 'intrinsic-calibration', 'reprojection-error', 'observability', 'calibration', 'time-synchronization'],
  },
];

export const atlasById = new Map(atlas.map((entry) => [entry.id, entry]));
