import type { VisualLesson } from '../src/types';

/**
 * Interactive visual walkthroughs. These are optional explanations layered on
 * top of existing concept families; they are not part of the card bank and
 * never feed the spaced-review scheduler.
 */
export const visualLessons: VisualLesson[] = [
  {
    id: 'photon-to-point',
    anchorCardId: 'chain-photon-to-point',
    familyId: 'photon-to-point',
    phase: 0,
    domain: 'shared',
    title: 'From photon to point',
    eyebrow: 'LiDAR · Visual walkthrough',
    blurb:
      'Follow one pulse from emission to a labelled xyz sample. Every artifact you meet later enters somewhere in this chain.',
    chapters: [
      { id: 'light-to-range', title: 'Light to range', tag: 'time · angles', steps: [0, 1, 2] },
      { id: 'energy-to-point', title: 'Energy to point', tag: 'photons · attributes', steps: [3, 4] },
      { id: 'frames-and-error', title: 'Frames and error', tag: 'bias · coordinates', steps: [5, 6, 7] },
    ],
    steps: [
      {
        id: 'overview',
        kicker: 'Foundations · 01',
        title: 'A point is the end of a chain, not a measurement',
        summary:
          'A LiDAR never observes xyz directly. It times or phase-measures a return, combines that with scan angles, then projects the result into a coordinate frame.',
        concept: 'Every xyz hides a chain',
        points: [
          'Emit → propagate → reflect → collect → detect → time/phase → range → project → label.',
          'A failure at one stage has a signature: walk error in timing, mixed pixels at the footprint, frame drift in extrinsics.',
          'Reading the chain tells you where to test instead of tuning the detector blindly.',
        ],
        models: [
          {
            label: 'The chain',
            value: '**Emit → propagate → reflect → collect → detect → time/phase → range → project → label**',
          },
          {
            label: 'Debug rule',
            value: 'Ask which stage can turn this observation into that error. Then choose a test that isolates that stage.',
          },
        ],
        takeaway: 'Debug the stage that produced the point, not the screenshot it appears in.',
        scene: 'chain-overview',
        cardIds: ['chain-photon-to-point'],
        refs: ['lidar-review', 'spie-concepts'],
      },
      {
        id: 'range-time',
        kicker: 'Foundations · 02',
        title: 'Range is round-trip time, divided by two',
        summary:
          'The pulse travels to the target and back. A 500 ns round trip is 150 m of travel, so the target is 75 m away.',
        concept: 'The factor of two is not optional',
        points: [
          'Two one-way paths of length R give 2R = cΔt.',
          'Timing error maps directly into range: about 6.7 ps per millimetre.',
          'A single missed factor of two doubles every range in the scan.',
        ],
        models: [
          { label: 'Range equation', value: String.raw`$R = \dfrac{c\,\Delta t}{2}$` },
          {
            label: 'Worked example',
            value: String.raw`$\Delta t = 500\,\text{ns} \;\Rightarrow\; R = \dfrac{3\times10^8 \times 500\times10^{-9}}{2} = 75\,\text{m}$`,
          },
          {
            label: 'Timing sensitivity',
            value: String.raw`$\sigma_R = \dfrac{c\,\sigma_t}{2}$, so $6.7\,\text{ps} \leftrightarrow 1\,\text{mm}$`,
          },
        ],
        takeaway: 'Every picosecond in the timing chain is a millimetre in the point cloud.',
        scene: 'range-time',
        cardIds: ['chain-range-from-time'],
        refs: ['lidar-review'],
      },
      {
        id: 'spherical',
        kicker: 'Foundations · 03',
        title: 'Angles and range become xyz',
        summary:
          'A scanning LiDAR naturally measures range, azimuth, and elevation. Perception consumes Cartesian coordinates, so the scan must be projected—with one consistent axis convention.',
        concept: 'Spherical to Cartesian is a convention, not a formula to guess',
        points: [
          'Azimuth θ is measured from forward x toward left y; elevation φ is measured from the horizontal plane.',
          'z uses sin(φ); the horizontal projection scales by cos(φ).',
          'Swapping axes or mixing degrees and radians creates plausible-looking, wrong geometry.',
        ],
        models: [
          {
            label: 'Projection',
            value: String.raw`$x=r\cos\phi\cos\theta,\quad y=r\cos\phi\sin\theta,\quad z=r\sin\phi$`,
          },
          {
            label: 'Worked example',
            value: String.raw`$r=40\,\text{m},\ \theta=30^\circ,\ \phi=-5^\circ \;\Rightarrow\; (x,y,z)\approx(34.5,\,19.9,\,-3.49)\,\text{m}$`,
          },
        ],
        takeaway: 'Read the sensor frame definition before trusting any coordinate.',
        scene: 'spherical',
        cardIds: ['chain-spherical-to-cartesian'],
        refs: ['lidar-review'],
      },
      {
        id: 'photon-budget',
        kicker: 'Foundations · 04',
        title: 'At long range, light becomes countable',
        summary:
          'A microjoule pulse sounds large, but only a tiny fraction returns from a small dark target. The receiver is counting a few thousand photons at best.',
        concept: 'The return is photon-starved',
        points: [
          'A small Lambertian target fills the beam; the collected fraction scales with reflectivity and aperture area over R².',
          'At 200 m, 10% reflectivity, and a 25 mm aperture, a 1 µJ pulse returns only order 10³ photons at 1550 nm.',
          'That is why detector efficiency, background light, and noise matter as much as laser power.',
        ],
        models: [
          {
            label: 'Small-target fraction',
            value: String.raw`$\eta_{\text{return}} \approx \dfrac{\rho A_r}{\pi R^2}$, with $A_r=\pi(d/2)^2$`,
          },
          {
            label: 'Worked example',
            value: String.raw`$P_t=1\,\mu\text{J},\ \rho=0.1,\ d=25\,\text{mm},\ R=200\,\text{m}$ gives $E_{rx}\approx3.9\times10^{-16}\,\text{J}$, about $3\times10^3$ photons at 1550 nm.`,
          },
        ],
        takeaway: 'At maximum range, a LiDAR link budget is a photon-counting argument.',
        scene: 'photon-budget',
        cardIds: ['chain-photon-budget'],
        refs: ['lidar-review', 'spie-concepts'],
      },
      {
        id: 'point-attributes',
        kicker: 'Foundations · 05',
        title: 'xyz is only the first field',
        summary:
          'Two clouds can have the same shape and behave differently because intensity, ring, timestamp, and return information change what a model or a diagnostic can see.',
        concept: 'A LiDAR point is a record, not a coordinate',
        points: [
          'Intensity helps separate paint, signs, and metal—but it depends on range, incidence, and detector response.',
          'Ring encodes elevation sampling; timestamp enables deskewing and fusion; return index separates foliage and glass layers.',
          'Dropping attributes during file conversion can silently degrade a detector even when xyz is untouched.',
        ],
        models: [
          {
            label: 'A production point',
            value: '**(x, y, z) + intensity + ring + timestamp + return index**, optionally velocity, calibrated reflectivity, or health flags.',
          },
          {
            label: 'Use it or lose it',
            value: 'Intensity → material cues. Ring → elevation/ground. Timestamp → motion compensation. Return index → layered surfaces.',
          },
        ],
        takeaway: 'The extra fields are the context that makes geometry usable.',
        scene: 'point-attributes',
        cardIds: ['chain-point-attributes'],
        refs: ['lidar-review', 'spie-concepts'],
      },
      {
        id: 'accuracy-precision',
        kicker: 'Foundations · 06',
        title: 'Tight clusters can still be wrong',
        summary:
          'A sensor can repeat the same measurement within two centimetres while consistently locating the object 30 cm too close. That is precision without accuracy.',
        concept: 'Random spread and systematic bias are different errors',
        points: [
          'Precision is repeatability, dominated by random noise: photon shot noise, timing jitter, and binning.',
          'Accuracy is closeness to truth, limited by systematic error: timing offset, walk error, extrinsics, or thermal drift.',
          'More averaging improves precision; it cannot remove a constant bias.',
        ],
        models: [
          { label: 'Precision', value: '**Repeatability** — width of the distribution around its own mean.' },
          { label: 'Accuracy', value: '**Closeness to truth** — offset of the mean from the true range.' },
          {
            label: 'Diagnostic question',
            value: 'Does the error change with range, intensity, or temperature, or does it look like zero-mean scatter?',
          },
        ],
        takeaway: 'Average the noise away, then calibrate the bias away—not the other way around.',
        scene: 'accuracy-precision',
        cardIds: ['chain-accuracy-precision'],
        refs: ['lidar-review', 'spie-concepts'],
      },
      {
        id: 'frames',
        kicker: 'Foundations · 07',
        title: 'One point, three coordinate frames',
        summary:
          'A raw return lives in the sensor frame. The vehicle needs it in the vehicle frame, and the map needs it in the world frame at the exact time the point was captured.',
        concept: 'Geometry only means something in a named frame',
        points: [
          'An extrinsic maps sensor → vehicle; ego-motion maps vehicle → world at the point’s timestamp.',
          'Applying the inverse transform, a stale calibration, or a single timestamp for the whole scan puts points in the wrong lane.',
          'Explore each frame to see which transform is doing the work.',
        ],
        models: [
          {
            label: 'Point to world',
            value: String.raw`$p_{\text{world}} = T_{\text{world}\leftarrow\text{veh}}(t)\,T_{\text{veh}\leftarrow\text{sensor}}\,p_{\text{sensor}}$`,
          },
          {
            label: 'Key detail',
            value: 'The world←vehicle pose is evaluated at each point’s timestamp, not once per scan.',
          },
        ],
        takeaway: 'A point without a frame and a timestamp is only a triple of numbers.',
        scene: 'frames',
        cardIds: ['chain-frames'],
        refs: ['autoware', 'lidar-review'],
      },
      {
        id: 'range-bias',
        kicker: 'Foundations · 08',
        title: 'When bright signs read too close',
        summary:
          'Flat walls measure correctly, but retroreflective signs read about 1.5 m short—and the bias grows with how bright the sign appears. The fault is in timing amplitude dependence.',
        concept: 'Walk error makes amplitude look like distance',
        points: [
          'A strong return crosses a fixed comparator threshold earlier than a weak one, so it is timestamped early.',
          'Attenuating the same target at the same range shrinks the bias; a geometric fault would not care.',
          'Per-channel checks and saturation flags separate detector behavior from calibration error.',
        ],
        models: [
          {
            label: 'Confounder',
            value: 'Range bias that tracks **return amplitude** points to the receive/timing chain, not the extrinsic geometry.',
          },
          {
            label: 'Discriminating test',
            value: 'Measure equal-range targets of different reflectivity, or attenuate one bright target. Bias that shrinks with attenuation is walk error.',
          },
        ],
        takeaway: 'If the error follows brightness, test the timing chain before touching calibration.',
        scene: 'range-bias',
        cardIds: ['chain-diagnose-range-bias'],
        refs: ['nchrp-748', 'spie-concepts'],
      },
    ],
  },
  {
    id: 'artifacts-ghosts',
    anchorCardId: 'art-what-is-artifact',
    familyId: 'artifacts',
    phase: 5,
    domain: 'pointcloud',
    title: 'Artifacts: the ghost behind the sign',
    eyebrow: 'LiDAR · Visual walkthrough',
    blurb:
      'Blooming, multipath ghosts, glass layers, and mixed pixels can all look like extra points. Trace the physical path and they stop looking alike.',
    chapters: [
      { id: 'the-extra-return', title: 'The extra return', tag: 'direct vs indirect', steps: [0] },
      { id: 'path-length', title: 'Path length', tag: 'cm vs metres', steps: [1, 2] },
      { id: 'look-alikes', title: 'Separate the look-alikes', tag: 'bloom · ghost · mixed', steps: [3, 4] },
      { id: 'diagnose-mitigate', title: 'Diagnose and mitigate', tag: 'wet road · fixes', steps: [5, 6] },
    ],
    steps: [
      {
        id: 'artifact-direct',
        kicker: 'Artifacts · 01',
        title: 'An artifact is a return the scene cannot explain',
        summary:
          'A real surface at the reported time and range would produce the return. An artifact is a false point, a displaced or broadened surface, a duplicate ghost, or a missing return created by the measurement process.',
        concept: 'Compare the measurement with the scene',
        points: [
          'Artifacts come from measurement physics and processing—not from a real surface sitting at those coordinates.',
          'The main families have different mechanisms: receiver overload, multipath, beam mixing, and interference.',
          'The first diagnostic question is always: what path or overload could produce this return?',
        ],
        models: [
          {
            label: 'Definition',
            value: '**A return or void that misrepresents the scene at the reported time and range.**',
          },
          {
            label: 'First split',
            value: 'Is the extra return **around** a bright target, **behind** a reflective surface, **between** two depths, or **uncorrelated** with the scene?',
          },
        ],
        takeaway: 'Before naming an artifact, state what real path the scene could not have produced.',
        scene: 'artifact-direct',
        cardIds: ['art-what-is-artifact'],
        refs: ['nchrp-748', 'ghosts-2026', 'udf-denoising'],
      },
      {
        id: 'single-bounce',
        kicker: 'Artifacts · 02',
        title: 'A single short bounce adds centimetres, not metres',
        summary:
          'Light that reflects off the wet road and then the sign travels farther than the direct path. The extra distance is doubled into the apparent range—and for a short bounce near the target it is only centimetres to decimetres.',
        concept: 'Half of the excess path becomes apparent range',
        points: [
          'The receiver times the whole indirect route and places the return at the equivalent one-way range.',
          'A 20–100 cm extra one-way path shifts the ghost only 10–50 cm behind the direct return.',
          'That is not enough to explain a ghost metres behind a sign.',
        ],
        models: [
          {
            label: 'Path excess',
            value: String.raw`$\Delta R = \dfrac{L_{\text{indirect}} - L_{\text{direct}}}{2}$`,
          },
          {
            label: 'Single short bounce',
            value: 'Extra path of 20–100 cm → apparent offset of only **10–50 cm**.',
          },
        ],
        takeaway: 'A ghost metres behind a sign needs a much longer detour than one short bounce.',
        scene: 'single-bounce',
        cardIds: ['art-ghost-multipath', 'art-diagnose-ghost-behind-sign'],
        refs: ['ghosts-2026', 'nchrp-748'],
      },
      {
        id: 'multi-bounce',
        kicker: 'Artifacts · 03',
        title: 'Metre-scale ghosts require a longer detour',
        summary:
          'To place a ghost 2–4 m behind a sign, the indirect path must be 4–8 m longer than the direct route. That takes multiple bounces or a second reflecting surface—and a wet, mirror-like road makes it possible.',
        concept: 'A 2–4 m offset needs 4–8 m of extra path',
        points: [
          'The ghost is a real optical path, just not the direct one the sensor assumes.',
          'It moves with the sign and the reflecting geometry, so it can look like a coherent object for several frames.',
          'Wet asphalt changes from diffuse to specular and enables paths that disappear on a dry day.',
        ],
        models: [
          {
            label: 'Required detour',
            value: String.raw`$L_{\text{indirect}} - L_{\text{direct}} = 2\,\Delta R$`,
          },
          {
            label: 'For a 2–4 m ghost',
            value: 'The indirect path must be **4–8 m longer** than the direct path.',
          },
        ],
        takeaway: 'Wet-road multipath plus a retroreflective sign is a geometry problem before it is a filter problem.',
        scene: 'multi-bounce',
        cardIds: ['art-ghost-multipath', 'art-diagnose-ghost-behind-sign', 'art-glass-specular'],
        refs: ['ghosts-2026', 'lidar-review', 'nchrp-748'],
      },
      {
        id: 'artifact-triage',
        kicker: 'Artifacts · 04',
        title: 'Bloom, ghost, and mixed pixel look different',
        summary:
          'Extra points are not one artifact. Blooming is a halo around a saturated seed; a ghost is a detached surface behind a reflector; a mixed pixel floats between two depths at an edge.',
        concept: 'Classify by geometry relative to the real target',
        points: [
          '**Blooming / saturation:** high-intensity seed, extra points at adjacent angles, usually similar range.',
          '**Multipath ghost:** detached duplicate at greater range, linked to a strong reflector and its geometry.',
          '**Mixed pixel:** flying point between near and far surfaces when one footprint straddles a depth edge.',
          '**Crosstalk / interference:** sparse points near strong returns or correlated with another emitter, not a coherent surface.',
        ],
        models: [
          {
            label: 'Triage question',
            value: 'Where is the extra point **relative to the real return**, and what seed or reflector is it attached to?',
          },
          {
            label: 'Do not blur them',
            value: 'One intensity threshold will not fix all four because each has a different physical cause.',
          },
        ],
        takeaway: 'Name the geometry first; the mechanism and mitigation follow from it.',
        scene: 'artifact-triage',
        cardIds: ['art-bloom-vs-ghost-figure', 'art-blooming', 'art-saturation', 'art-mixed-pixels'],
        refs: ['nchrp-748', 'ghosts-2026', 'crosstalk-spie'],
      },
      {
        id: 'glass-layers',
        kicker: 'Artifacts · 05',
        title: 'Glass adds real returns, just not at one range',
        summary:
          'Each air–glass interface reflects a few percent of the pulse while most of the light transmits. A storefront can therefore return the pane, an interior surface, and a ghost layer from internal reflections.',
        concept: 'A transparent surface is a stack of paths',
        points: [
          'The outer surface is often detectable from the small Fresnel reflection.',
          'Transmitted light returns from interior objects at their true longer range; multiple panes add more layers.',
          'Absence of points behind or from a surface is not proof of free space—specular and absorbing surfaces create voids too.',
        ],
        models: [
          {
            label: 'Glass',
            value: '**Surface return + interior returns + inter-pane ghosts.** Each is a different optical path.',
          },
          {
            label: 'Void warning',
            value: 'A void can be free space, occlusion, a specular miss, absorption, a blind zone, or a fault. Never treat it as free space from absence alone.',
          },
        ],
        takeaway: 'Glass does not hide the scene; it layers several scenes into one point cloud.',
        scene: 'glass-layers',
        cardIds: ['art-glass-specular', 'art-data-voids'],
        refs: ['lidar-review', 'ghosts-2026', 'nchrp-748'],
      },
      {
        id: 'ghost-diagnose',
        kicker: 'Artifacts · 06',
        title: 'Wet-weather ghost behind a sign: two artifacts at once',
        summary:
          'In rain, a sign has a bright halo at its own range and a detached cluster 2–4 m behind it. Only the detached cluster disappears on a dry day. The halo is blooming; the cluster is multipath.',
        concept: 'Separate the near halo from the far duplicate',
        points: [
          'The halo shares the sign’s range and sits at adjacent angles: overload and blooming.',
          'The detached cluster moves with the sign but only appears when the road is wet: a longer indirect path.',
          'A single short road–sign bounce cannot explain 2–4 m. It needs multiple bounces or a secondary reflector.',
        ],
        models: [
          {
            label: 'Near artifact',
            value: '**Bloom:** high-intensity seed + adjacent-angle halo at about the sign’s range.',
          },
          {
            label: 'Far artifact',
            value: '**Ghost:** detached component, 2–4 m behind, wet-day only → longer indirect path.',
          },
        ],
        takeaway: 'Diagnose the components separately: one is overload, the other is path geometry.',
        scene: 'ghost-diagnose',
        cardIds: ['art-diagnose-ghost-behind-sign', 'art-blooming'],
        refs: ['ghosts-2026', 'nchrp-748', 'udf-denoising'],
      },
      {
        id: 'ghost-mitigate',
        kicker: 'Artifacts · 07',
        title: 'Treat the mechanism, not the intensity threshold',
        summary:
          'Sensor and software mitigations attack different parts of the problem. Multi-echo can separate paths, HDR and saturation flags reduce overload, and geometry tests reject coherent-looking ghosts that a threshold would keep.',
        concept: 'Choose a mitigation that matches the mechanism',
        points: [
          '**Sensor:** HDR/anti-blooming, multi-echo/waveform processing, saturation flags, and mounting choices that avoid grazing angles.',
          '**Software:** ray consistency against the reflecting plane, detached-component geometry, temporal checks, and multi-echo cues.',
          'Intensity-only thresholds are brittle: real signs and bright surfaces are not noise.',
        ],
        models: [
          {
            label: 'Bloom → sensor first',
            value: 'HDR / attenuation / anti-blooming isolation + saturation flags, then neighbour-aware filtering.',
          },
          {
            label: 'Ghost → geometry first',
            value: 'Multi-echo / waveform cues, ray consistency, and temporal geometry—not “delete all high-intensity points.”',
          },
        ],
        takeaway: 'A mitigation that ignores the physical path will either miss ghosts or delete real bright objects.',
        scene: 'ghost-mitigate',
        cardIds: ['art-bloom-vs-ghost-figure', 'art-diagnose-ghost-behind-sign', 'art-retroreflectors'],
        refs: ['ghosts-2026', 'udf-denoising', 'nchrp-748'],
      },
    ],
  },
  {
    id: 'motion-deskew',
    anchorCardId: 'preprocess-pipeline',
    familyId: 'preprocessing',
    phase: 6,
    domain: 'pointcloud',
    title: 'Motion distortion and deskew',
    eyebrow: 'LiDAR · Visual walkthrough',
    blurb:
      'A 100 ms scan is not an instant. Translation shears the scene, turns fan it out, and the order of preprocessing decides whether later stages can recover.',
    chapters: [
      { id: 'a-scan-in-time', title: 'A scan takes time', tag: '100 ms · 2.5 m', steps: [0, 1, 2] },
      { id: 'one-frame', title: 'Put every point in one frame', tag: 'timestamps · order', steps: [3, 4] },
      { id: 'prove-it', title: 'Diagnose and prove it', tag: 'turns · A/B replay', steps: [5, 6] },
    ],
    steps: [
      {
        id: 'scan-timeline',
        kicker: 'Preprocessing · 01',
        title: 'A 10 Hz scan lasts 100 ms',
        summary:
          'At 90 km/h a vehicle covers 25 m each second—2.5 m during one 100 ms scan. Points from different azimuths are captured at different poses, so a scan is a moving strip of measurements.',
        concept: 'Every scan has an exposure time',
        points: [
          '90 km/h = 25 m/s; over 100 ms the vehicle travels 2.5 m.',
          'Each point has its own timestamp. Pose is needed at the point’s time, not just at scan start.',
          'A 100 Hz IMU/odometry provides a pose every 10 ms—an order of magnitude coarser than the point stream.',
        ],
        models: [
          { label: 'Travel during one scan', value: String.raw`$\Delta s = v\,\Delta t = 25\,\text{m/s}\times0.1\,\text{s} = 2.5\,\text{m}$` },
          {
            label: 'Pose sampling',
            value: '100 Hz pose = 10 ms spacing. Linear interpolation between poses still has residual error under acceleration and yaw rate.',
          },
        ],
        takeaway: 'A scan is a short trajectory, not a snapshot.',
        scene: 'scan-timeline',
        cardIds: ['preprocess-deskew', 'preprocess-pipeline', 'pca-timestamps'],
        refs: ['lidar-review', 'autoware', 'nuscenes'],
      },
      {
        id: 'translation-shear',
        kicker: 'Preprocessing · 02',
        title: 'Translation turns a wall into a ramp',
        summary:
          'If every point is placed using one scan-start pose, points captured later in the scan are placed behind where the vehicle actually was. A flat wall acquires a range ramp proportional to speed.',
        concept: 'One pose for the whole scan shears every surface',
        points: [
          'The error grows along the scan direction from 0 to vΔt across the sweep.',
          'At 25 m/s over 100 ms the far end is misplaced by up to 2.5 m.',
          'The cloud looks plausible on straight driving because the shear is systematic, not noisy.',
        ],
        models: [
          { label: 'Maximum shear', value: String.raw`$\Delta s_{\max} = v\,\Delta t$` },
          {
            label: 'Example',
            value: '90 km/h over 100 ms → **2.5 m** end-to-end placement error before deskewing.',
          },
        ],
        takeaway: 'A rigid scene sheared by a ramp is the signature of using a single pose.',
        scene: 'translation-shear',
        cardIds: ['preprocess-deskew'],
        refs: ['lidar-review', 'autoware'],
      },
      {
        id: 'yaw-shear',
        kicker: 'Preprocessing · 03',
        title: 'A turn fans the scene outward',
        summary:
          'During a turn the vehicle heading changes while the scan is still being collected. Points at different azimuths come from different headings, so walls rotate and the ground twists into a surface no flat plane fits.',
        concept: 'Yaw during the scan bends straight geometry',
        points: [
          'The rotation error depends on azimuth: points collected late in the turn are rotated relative to early ones.',
          'Ground segmentation fitted to the twisted cloud tilts the plane; wall residuals grow.',
          'The effect is strongest on turns and nearly absent on straight segments—that contrast is diagnostic.',
        ],
        models: [
          { label: 'Cause', value: 'Heading changes during the scan → each azimuth needs the pose at its own capture time.' },
          {
            label: 'Illustration',
            value: 'A few degrees of yaw over 100 ms is enough to produce a visible fan in far walls. The exact value depends on speed and steering.',
          },
        ],
        takeaway: 'If the defect only appears in turns, suspect time-dependent rotation before blaming the ground model.',
        scene: 'yaw-shear',
        cardIds: ['preprocess-deskew', 'preprocess-order-bug'],
        refs: ['lidar-review', 'autoware'],
      },
      {
        id: 'deskew-transform',
        kicker: 'Preprocessing · 04',
        title: 'Deskew every point at its own timestamp',
        summary:
          'Deskewing transforms each point from the sensor pose at capture time into one common reference time. The quality of that transform is limited by pose interpolation and LiDAR–pose time synchronization.',
        concept: 'One reference time, one pose per point',
        points: [
          'Use the point timestamp to interpolate the ego pose, then map sensor → vehicle → world → reference.',
          'Coarser pose interpolation leaves residual error from acceleration and yaw rate.',
          'A constant clock offset between LiDAR and pose looks exactly like a systematic skew or misalignment.',
        ],
        models: [
          {
            label: 'Per-point transform',
            value: String.raw`$p_{\text{veh}}(t_{\text{ref}}) = T_{\text{veh}(t_{\text{ref}})\leftarrow\text{world}}\,T_{\text{world}\leftarrow\text{veh}(t_i)}\,T_{\text{veh}\leftarrow\text{sensor}}\,p_{\text{sensor}}$`,
          },
          {
            label: 'Interpolation matters',
            value: '10 ms pose spacing can leave residual error under yaw rate/acceleration. Check synchronization before tuning the pose filter.',
          },
        ],
        takeaway: 'Deskewing is a timestamp problem before it is a math problem.',
        scene: 'deskew-transform',
        cardIds: ['preprocess-deskew', 'chain-frames'],
        refs: ['autoware', 'lidar-review'],
      },
      {
        id: 'pipeline-order',
        kicker: 'Preprocessing · 05',
        title: 'Deskew before geometry-dependent stages',
        summary:
          'Cropping, outlier removal, ground segmentation, and voxelisation all make geometric decisions. If they see points from different poses in one scan, those decisions are made on distorted geometry—and later deskewing cannot undo lost information.',
        concept: 'Order protects the geometry later stages depend on',
        points: [
          '**Defensible order:** decode/validate → deskew → ROI + ego mask → weather/outlier removal → ground segmentation → downsample/representation → aggregate.',
          'Ego clutter skews neighbour statistics; skew makes ground fitting tilt; voxelisation before deskew loses centroids.',
          'Exceptions exist (e.g., raw-frame static masks), but they must be stated and tested.',
        ],
        models: [
          {
            label: 'Pipeline',
            value: 'decode → **deskew** → ROI/ego → outlier/weather → ground → downsample → aggregate',
          },
          {
            label: 'Why early',
            value: 'Ground and voxel stages cannot recover geometry that was fitted or merged in a distorted frame.',
          },
        ],
        takeaway: 'The cheapest fix for turn-dependent geometry bugs is usually moving deskew earlier.',
        scene: 'pipeline-order',
        cardIds: ['preprocess-ego-weather', 'preprocess-order-bug', 'preprocess-pipeline'],
        refs: ['autoware', 'patchworkpp', 'ghosts-2026'],
      },
      {
        id: 'motion-symptoms',
        kicker: 'Preprocessing · 06',
        title: 'Turns expose late deskew',
        summary:
          'A pipeline that crops, voxelises, and grounds before deskewing can look acceptable on straight roads. On turns the ground tilts and far walls shear—because those stages saw a stationary vehicle that was actually yawing.',
        concept: 'Read the symptom in the geometry',
        points: [
          'Turn-dependent ground tilt and wall shear point to pose variation within the scan.',
          'Voxelisation before deskew blurs the fan into smeared obstacles.',
          'Log the timestamp and pose used for each point: a single global pose or wrong pose-time association confirms the bug.',
        ],
        models: [
          { label: 'Smoking gun', value: 'Defect present in turns, absent on straight segments.' },
          {
            label: 'Mechanism',
            value: 'Late deskew means ground/voxel stages fit and merge points from different true poses.',
          },
        ],
        takeaway: 'When geometry is wrong only while turning, suspect time before suspecting thresholds.',
        scene: 'motion-symptoms',
        cardIds: ['preprocess-order-bug', 'preprocess-deskew'],
        refs: ['autoware', 'lidar-review'],
      },
      {
        id: 'motion-test',
        kicker: 'Preprocessing · 07',
        title: 'Prove the ordering with an A/B replay',
        summary:
          'The clean test runs two variants on the same recorded log: current order versus deskew-first. Compare a flat-wall residual, the ground-plane normal, and box yaw error against timestamp and pose.',
        concept: 'Change one variable and measure geometry',
        points: [
          'Variant A: current order (geometry stages before deskew). Variant B: deskew first, then crop/voxelise/ground.',
          'Measure wall residual, ground normal, and yaw error on the same segments; log the pose and timestamp used for each point.',
          'If B removes the turn-dependent error, the mechanism is confirmed—not merely correlated.',
        ],
        models: [
          { label: 'Controlled comparison', value: '**Same log · same frames · only the ordering changes.**' },
          {
            label: 'Outputs to compare',
            value: 'Flat-wall residual · ground-plane normal · box yaw error · logged timestamp/pose association.',
          },
        ],
        takeaway: 'A replay that isolates ordering is stronger evidence than a visual inspection.',
        scene: 'motion-test',
        cardIds: ['preprocess-order-bug', 'preprocess-design-small-objects'],
        refs: ['autoware', 'lidar-review'],
      },
    ],
  },
  {
    id: 'pipeline-to-adas',
    anchorCardId: 'sys-architecture-data-rate',
    familyId: 'system-design',
    phase: 9,
    domain: 'systems',
    title: 'One frame, one ADAS decision',
    eyebrow: 'End-to-end · Flagship visual walkthrough',
    blurb:
      'Follow a single LiDAR frame from raw measurements through geometry, filtering, detection, tracking, real-time delivery, and vehicle-level safety. This is the continuous system every other lesson contributes to.',
    chapters: [
      { id: 'measure-to-cloud', title: 'Measurement to point cloud', tag: 'time · frames', steps: [0, 1, 2] },
      { id: 'cloud-to-objects', title: 'Point cloud to objects', tag: 'voxels · detection', steps: [3, 4] },
      { id: 'objects-to-vehicle', title: 'Objects to vehicle action', tag: 'real-time · safety', steps: [5, 6] },
    ],
    steps: [
      {
        id: 'pipeline-story',
        kicker: 'End-to-end · 01',
        title: 'The engineering problem: turn photons into a trustworthy ADAS output',
        summary:
          'A vehicle emits pulses, receives returns, builds a point cloud, filters and represents it, detects and tracks objects, and delivers bounded-latency, health-annotated information to ADAS. Every stage can lose or corrupt information.',
        concept: 'One continuous system, not disconnected topics',
        points: [
          'The chain is: **raw measurements → timestamped point cloud → preprocessing → detection/segmentation → tracking/fusion → ADAS output**.',
          'Each stage must state its contract: units, frame, timestamp, error/uncertainty, ownership, and failure signal.',
          'A late, stale, silently degraded, or falsely confident output can be worse than no output.',
        ],
        models: [
          {
            label: 'Continuous scenario',
            value: '**Photon → point → processed cloud → object track → ADAS decision**',
          },
          {
            label: 'Design question',
            value: 'At each boundary ask: what is guaranteed, what can fail, and what evidence proves the contract holds?',
          },
        ],
        takeaway: 'Learn each topic as a stage in one production system, then defend the interfaces between stages.',
        scene: 'chain-overview',
        cardIds: ['chain-photon-to-point', 'sys-architecture-data-rate'],
        refs: ['lidar-review', 'autoware'],
      },
      {
        id: 'raw-frame-timing',
        kicker: 'End-to-end · 02',
        title: 'A scan is a time span, not an instant',
        summary:
          'A spinning LiDAR collects azimuths over ~100 ms while the vehicle moves. Each point has its own measurement time, and downstream fusion needs the same timestamp semantics from every sensor.',
        concept: 'Timing is part of the measurement',
        points: [
          'At 90 km/h a vehicle travels 2.5 m during a 100 ms scan; early and late rays see different ego poses.',
          'Distinguish acquisition/pulse time, frame completion time, packet arrival time, and processing time.',
          'A sensor-specific clock or timestamp convention creates speed-dependent errors that look like calibration bugs.',
        ],
        models: [
          { label: 'Travel during scan', value: String.raw`$d = v\,\Delta t = 25\,\text{m/s}\times 0.1\,\text{s}=2.5\,\text{m}$` },
          { label: 'Contract', value: 'Every point carries acquisition time; every frame has a clear reference time and frame ID.' },
        ],
        takeaway: 'If points do not share a time reference, geometry and fusion will disagree at speed.',
        scene: 'scan-timeline',
        cardIds: ['chain-frames', 'preprocess-deskew', 'sys-architecture-data-rate'],
        refs: ['autoware', 'lidar-review'],
      },
      {
        id: 'motion-compensation',
        kicker: 'End-to-end · 03',
        title: 'Deskew before geometry-dependent processing',
        summary:
          'Motion compensation transforms each point using the ego pose at that point’s timestamp into one reference frame. If left until after cropping, ground fitting, or voxelisation, those stages make decisions on skewed geometry.',
        concept: 'Correct time before fitting geometry',
        points: [
          'Interpolate the ego pose at each point timestamp, not once per scan.',
          'A clock offset between LiDAR and pose looks like a turn-dependent shear or misalignment.',
          'Prove the fix with A/B replay: same log, only ordering or timestamp changes.',
        ],
        models: [
          {
            label: 'Per-point deskew',
            value: String.raw`$p_{\text{ref}} = T_{\text{ref}\leftarrow w}(t_{\text{ref}})\,T_{w\leftarrow v}(t_i)\,T_{v\leftarrow s}\,p_s(t_i)$`,
          },
          { label: 'Order', value: '**decode → deskew → ROI/ego mask → outlier/weather → ground → downsample → annotate**' },
        ],
        takeaway: 'Motion compensation is a timestamp problem before it is a transform problem.',
        scene: 'deskew-transform',
        cardIds: ['preprocess-deskew', 'preprocess-pipeline', 'sys-architecture-data-rate'],
        refs: ['autoware', 'lidar-review'],
      },
      {
        id: 'voxel-tradeoff',
        kicker: 'End-to-end · 04',
        title: 'Voxel size trades compute against small-object survival',
        summary:
          'Downsampling makes processing tractable, but a distant pedestrian may occupy only a handful of points. Change voxel size and watch retained detail, cost, and small-object cells bend against each other.',
        concept: 'Compression is a safety-relevant decision',
        points: [
          'Finer voxels preserve sparse far objects but explode cell count, memory, and compute.',
          'Coarser voxels reduce cost but merge nearby surfaces and can collapse a far VRU to one or two cells.',
          'Choose resolution by target size and range, or use range-adaptive/ROI representations instead of one global grid.',
        ],
        models: [
          { label: 'Cell scaling', value: 'Halving voxel edge length multiplies 3D cell count by **8** for the same volume.' },
          { label: 'Test', value: 'Measure points-on-target and recall per range band, not just average mAP.' },
        ],
        takeaway: 'Do not tune voxel size on visual neatness; tune it on small-object recall and worst-case compute.',
        scene: 'voxel-scale',
        cardIds: ['sys-architecture-data-rate', 'preprocess-pipeline', 'preprocess-design-small-objects'],
        refs: ['centerpoint', 'pointpillars', 'autoware'],
      },
      {
        id: 'objects-and-uncertainty',
        kicker: 'End-to-end · 05',
        title: 'Detection, tracking, and uncertainty feed the ADAS decision',
        summary:
          'Boxes are not the final product. The vehicle needs tracks with velocity, age, class, calibrated confidence, and availability. Heavy rain adds clutter and reduces range; a blocked LiDAR must change what the system trusts.',
        concept: 'Publish health and uncertainty with every object',
        points: [
          'Detection answers “what is here in this scan?”; tracking adds temporal identity, velocity, and persistence across frames.',
          'False positives can trigger phantom braking; false negatives remove a real hazard. Both matter, stratified by range and weather.',
          'Fusion should know each sensor’s health and timing; it should not silently trust a degraded or uncalibrated source.',
        ],
        models: [
          { label: 'Output contract', value: '**boxes + class + confidence + track ID/velocity + age + source health + timestamp**' },
          { label: 'Failure lens', value: 'Ask: how would this output look under rain, blockage, occlusion, or timestamp offset?' },
        ],
        takeaway: 'Perception quality is a claim about failure modes and uncertainty, not just a bounding-box picture.',
        scene: 'adas-output',
        cardIds: ['sys-benchmarks-limits', 'int-spec-lidar-highway-l3', 'sys-data-loop'],
        refs: ['nuscenes', 'ghosts-2026', 'iso-21448'],
      },
      {
        id: 'realtime-delivery',
        kicker: 'End-to-end · 06',
        title: 'Meet the frame deadline with bounded worst-case latency',
        summary:
          'A pipeline that averages 70 ms but spikes to 130 ms on a 100 ms frame interval will grow queues or deliver stale detections. Explore the overload policies and what must be measured and fixed.',
        concept: 'Latency, freshness, and WCET are system contracts',
        points: [
          'Average throughput does not protect the deadline. Measure p99/max/WCET and monitor queue depth and frame age.',
          'Unbounded queues convert overload into stale safety-critical data. Define an explicit drop/back-pressure policy.',
          'Profile CPU, memory bandwidth, synchronisation, and shared SoC contention before adding threads or GPUs.',
        ],
        models: [
          { label: 'Utilisation', value: String.raw`$U = C/T = 130/100 = 1.30$ (sustained overload; a queue grows without bound)` },
          { label: 'Senior answer', value: 'Profile → define acceptable frame age → bound queues/policy → optimise bottleneck → verify WCET under worst-case load.' },
        ],
        takeaway: 'A late frame is a different measurement; bound queues and measure worst-case deadlines.',
        scene: 'frame-budget',
        cardIds: ['sys-architecture-data-rate', 'int-spec-lidar-highway-l3'],
        refs: ['realtime-linux', 'autoware'],
      },
      {
        id: 'vehicle-level',
        kicker: 'End-to-end · 07',
        title: 'Connect a perception failure to vehicle-level safety and degraded operation',
        summary:
          'When one sensor degrades, the vehicle-level answer is not “the detector should be better.” Health monitoring, fusion corroboration, degraded-mode logic, driver/HMI, diagnostics, and validation evidence must contain the failure.',
        concept: 'Perception is only safe inside a system-level response',
        points: [
          'Detect degradation at sector/range level, distinguish it from scene occlusion, and report availability/confidence.',
          'Define degraded modes tied to ODD and safety requirements: reduced speed/ODD, corroboration, driver request, or MRM.',
          'Validate with fault injection, HIL, real fatigue/weather scenarios, and field monitoring; update the data loop and safety case.',
        ],
        models: [
          { label: 'Safety questions', value: '**ISO 26262** malfunction safety · **ISO 21448** performance/SOTIF limits · **SAE J3016 / UN rules** automation scope.' },
          { label: 'Closure', value: 'Field incident → evidence → containment → root fix → regression/SIL/HIL → shadow/canary → monitoring.' },
        ],
        takeaway: 'A production LiDAR engineer defends the interface from perception failure to safe vehicle behaviour.',
        scene: 'adas-output',
        cardIds: ['int-spec-lidar-highway-l3', 'sys-data-loop', 'sys-benchmarks-limits'],
        refs: ['iso-26262', 'iso-21448', 'un-r157', 'un-r171'],
      },
    ],
  },
];

export const visualLessonsById = new Map(visualLessons.map((lesson) => [lesson.id, lesson]));
export const visualLessonsByFamily = new Map(visualLessons.map((lesson) => [lesson.familyId, lesson]));
export const visualLessonsByAnchor = new Map(visualLessons.map((lesson) => [lesson.anchorCardId, lesson]));
