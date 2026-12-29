import { c } from './helpers';

/** Phases 0–2: photon-to-point, optics/link budget, ranging, scanning. 40 cards. */
export const hardwareCoreCards = [
  // ── photon-to-point (8) ────────────────────────────────────────────────
  c({
    id: 'chain-photon-to-point', family: 'photon-to-point', step: 1, level: 1,
    title: 'What are the stages from an emitted pulse to a labelled 3D point?',
    problem: 'A point cloud arrives as xyz triples, and it is tempting to treat the sensor as a black box that “outputs geometry”.',
    question: 'Name the stages that turn one emitted pulse into a labelled 3D point.',
    answer: `**Emit → propagate → reflect → collect → detect → time/phase → range → project → label.**
A controller triggers a laser (or modulator) to emit a pulse. The pulse expands with beam divergence, reflects from a surface with some reflectivity, and a fraction returns through the receiver optics to a detector (PIN, APD, SPAD/SiPM). The receiver converts photons to an electrical event and timestamps it (TDC) or samples its waveform (ADC).
The time or phase difference gives range; azimuth/elevation from the scan position plus range gives xyz in the sensor frame; extrinsic calibration maps it into the vehicle frame. Intensity, ring, timestamp, and return index are added as labels. Every artifact enters somewhere in this chain—knowing where is how you debug it.`,
    terms: ['lidar', 'photon', 'time-of-flight', 'direct-tof', 'point-cloud', 'spherical-coordinates'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['lists emit, propagation/reflection, receive/detect, timing, range, projection, and labelling', 'connects each stage to a physical or computational failure point'], ['treats the LiDAR as a black box producing clean xyz', 'confuses detection time with range without the factor of two']],
    tags: ['signal-chain', 'fundamentals', 'hardware'],
  }),
  c({
    id: 'chain-range-from-time', family: 'photon-to-point', step: 2, level: 1, type: 'calculation',
    title: 'Why is range half the speed of light times round-trip time?',
    problem: 'A pulse travels from the sensor to the target and back, but the receiver only measures a single time interval.',
    question: 'Derive $R = c\\Delta t/2$ and compute range for a 500 ns round trip.',
    answer: `The light travels to the target and back to the receiver—two one-way paths of the same length $R$—so the round-trip distance is $2R = c\\Delta t$. Dividing by two gives the range equation. For $\\Delta t = 500\\,\\text{ns}$, $R = (3\\times10^8 \\times 500\\times10^{-9})/2 = 75\\,\\text{m}$.
The factor of two also explains timing sensitivity: 6.7 ps of timing error is about 1 mm of range error, because $\\sigma_R = c\\sigma_t/2$. Every timing-chain error (laser trigger delay, TDC binning, threshold walk) maps directly into range bias or noise.`,
    terms: ['time-of-flight', 'direct-tof', 'timing-jitter', 'range-precision', 'tdc'],
    refs: ['lidar-review'], formula: 'R = \\frac{c\\,\\Delta t}{2}',
    rubric: [['uses round-trip distance 2R and shows the factor 1/2', 'obtains 75 m for 500 ns and relates timing error to range error'], ['forgets the return path and reports 150 m', 'uses 1 ns ≈ 1 m without scaling to the round trip']],
    tags: ['range-equation', 'calculation', 'fundamentals'],
  }),
  c({
    id: 'chain-spherical-to-cartesian', family: 'photon-to-point', step: 3, level: 1, type: 'calculation',
    title: 'How does a spherical LiDAR sample become (x, y, z)?',
    problem: 'A scanning LiDAR naturally measures range, azimuth, and elevation, while perception consumes Cartesian coordinates.',
    question: 'Convert $r = 40\\,\\text{m}$, azimuth $30^\\circ$, elevation $-5^\\circ$ into sensor-frame xyz.',
    answer: `With azimuth $\\theta$ measured from forward x toward left y and elevation $\\phi$ from the horizontal plane, $x = r\\cos\\phi\\cos\\theta$, $y = r\\cos\\phi\\sin\\theta$, $z = r\\sin\\phi$. Here $\\cos\\phi\\cos\\theta \\approx 0.9962\\times0.8660 = 0.863$, so $x \\approx 34.5\\,\\text{m}$; $y \\approx 19.9\\,\\text{m}$; $z = 40\\sin(-5^\\circ) \\approx -3.49\\,\\text{m}$.
Sign and axis conventions differ between sensors (x forward vs right, y left vs forward), so always read the frame definition. Most implementation bugs are convention mismatches, not trigonometry.`,
    terms: ['spherical-coordinates', 'cartesian-coordinates', 'azimuth', 'elevation', 'sensor-frame'],
    refs: ['lidar-review'], formula: 'x=r\\cos\\phi\\cos\\theta,\\quad y=r\\cos\\phi\\sin\\theta,\\quad z=r\\sin\\phi',
    rubric: [['applies the spherical-to-Cartesian projection with the stated axis convention', 'gets approximately (34.5, 19.9, −3.49) m'], ['swaps azimuth and elevation or ignores the frame convention', 'forgets that z uses sin(elevation) without the cos(elevation) factor on xy']],
    tags: ['geometry', 'calculation', 'coordinates'],
  }),
  c({
    id: 'chain-photon-budget', family: 'photon-to-point', step: 4, level: 2, type: 'calculation',
    title: 'Why is a long-range LiDAR return a photon-counting problem?',
    problem: 'A 1550 nm pulse carries about a microjoule, yet only a vanishing fraction returns from a dark car at 200 m.',
    question: 'Estimate the returned pulse energy at 200 m for a 1 µJ pulse, 10% reflectivity, and a 25 mm aperture in both the beam-filling and small-target regimes.',
    answer: `Separate the two regimes before doing arithmetic. Let $\\rho=0.1$, $A_r=\\pi(0.0125)^2\\approx4.9\\times10^{-4}\\,\\text{m}^2$, $R=200\\,\\text{m}$, and $P_t=1\\,\\mu\\text{J}$.
**A. Extended target larger than the beam footprint (beam-filling).** The target intercepts the whole pulse, so reflected power is $\\rho P_t$; a Lambertian target spreads it over a hemisphere, and the receiver captures a fraction $A_r/(\\pi R^2)\\approx4.9\\times10^{-4}/(\\pi\\cdot4\\times10^4)\\approx3.9\\times10^{-9}$, including $\\rho$: total fraction $\\approx3.9\\times10^{-10}$. Returned energy is $\\approx3.9\\times10^{-10}\\times1\\,\\mu\\text{J}=3.9\\times10^{-16}\\,\\text{J}$, about **3,000 photons at 1550 nm** ($hc/\\lambda\\approx1.28\\times10^{-19}\\,\\text{J}$). Return scales as **1/R²** because the geometry dilution from the target back to the aperture grows with $R^2$ while the intercepted beam power stays constant.
**B. Small target smaller than the beam footprint.** Suppose a 2 mrad full-angle beam has a $0.4\\,\\text{m}$ diameter spot at 200 m, area $A_{spot}\\approx0.126\\,\\text{m}^2$, and the target is a $0.1\\,\\text{m}\\times0.1\\,\\text{m}$ debris patch ($A_t=0.01\\,\\text{m}^2$) at normal incidence. Only $A_t/A_{spot}\\approx0.08$ of the pulse is intercepted. The returned energy is therefore $3.9\\times10^{-16}\\times0.08\\approx3.1\\times10^{-17}\\,\\text{J}$, about **240 photons at 1550 nm**—an order of magnitude weaker. Because the spot area itself grows as $R^2$ while the geometric return also falls as $1/R^2$, the small-target return scales as **1/R⁴** (16× weaker when range doubles). At 200 m the dark car is already photon-starved; small debris at 200 m demands more aperture, tighter beam/ROI, higher pulse energy within eye safety, or pulse stacking.
**Why it matters.** At both 200 m regimes the receiver is counting hundreds to thousands of photons per pulse, so detector PDE, background light, aperture, and noise dominate design. State the regime and target size whenever quoting a range; do not apply the 1/R² beam-filling formula to a sub-footprint target.`,
    terms: ['photon', 'pulse-energy', 'receiver-aperture', 'lambertian-surface', 'link-budget', 'signal-to-noise-ratio', 'beam-footprint'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['distinguishes the beam-filling extended-target return (∝1/R², fraction ρA_r/(πR²)) from the sub-footprint small-target return (extra A_target/A_spot, ∝1/R⁴)', 'computes both worked photon counts at 200 m with hc/λ and states assumptions and levers'], ['applies one fixed fraction or R² scaling regardless of target size vs footprint', 'confuses joules with photons without dividing by hc/λ']],
    tags: ['photon-budget', 'calculation', 'link-budget'],
  }),
  c({
    id: 'chain-point-attributes', family: 'photon-to-point', step: 5, level: 2,
    title: 'What does a LiDAR point carry besides x, y, and z?',
    problem: 'Two point clouds can look identical in shape yet behave very differently in a detector because of the extra per-point fields.',
    question: 'Which per-point attributes matter for perception and health, and what does each one tell you?',
    answer: `A production point typically carries **xyz** (sensor or vehicle frame), **intensity/reflectivity**, **ring/channel**, a **timestamp**, a **return index** (single, first, last, strongest), and sometimes **velocity**, **calibrated reflectivity**, or a **confidence/noise flag**.
Intensity helps separate lane paint, signs, and metal but is range- and angle-dependent. Ring encodes elevation sampling and is useful for ground segmentation. Timestamp is required for deskewing and fusion. Return index distinguishes foliage canopies and glass layers. Velocity (FMCW) supports tracking. Losing these attributes in a file conversion can silently degrade a model even though xyz is unchanged.`,
    terms: ['point', 'intensity', 'calibrated-reflectivity', 'ring', 'timestamp', 'dual-return', 'doppler-velocity'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['names xyz plus at least intensity, ring, timestamp, and return information', 'explains one perception or diagnostic use for an attribute'], ['lists only xyz and treats attributes as decorative', 'claims raw intensity is a direct material property independent of range']],
    tags: ['point-attributes', 'data-model', 'pointcloud'],
  }),
  c({
    id: 'chain-accuracy-precision', family: 'photon-to-point', step: 6, level: 2, type: 'contrast',
    title: 'Can a LiDAR have centimetre precision but decimetre accuracy?',
    problem: 'A sensor repeats the same measurement within 2 cm, yet the object is consistently reported 30 cm too close.',
    question: 'How do accuracy and precision differ, and what causes a tight but biased cloud?',
    answer: `**Precision** is repeatability—how tightly repeated measurements cluster—and is governed mainly by random noise: photon shot noise, timing jitter, TDC binning, and averaging. **Accuracy** is closeness to truth and is limited by systematic errors: timing offset, walk error, wrong extrinsic calibration, thermal drift, or an incorrect speed-of-light/refractive-index assumption.
A sensor can be precise (2 cm spread) and inaccurate (30 cm bias). Averaging and more photons improve precision; they cannot remove a constant bias. Calibration, reference targets, and controlled tests improve accuracy. In diagnosis, look at the *shape* of the error distribution and whether it changes with range, intensity, or temperature.`,
    terms: ['range-precision', 'range-accuracy', 'timing-jitter', 'walk-error', 'thermal-drift'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['defines precision as repeatability/random error and accuracy as bias/systematic error', 'gives concrete random and systematic causes and notes averaging cannot fix bias'], ['says precision and accuracy are the same thing', 'claims more averaging removes a constant range offset']],
    tags: ['accuracy', 'precision', 'metrology'],
  }),
  c({
    id: 'chain-frames', family: 'photon-to-point', step: 7, level: 2,
    title: 'How do the sensor, vehicle, and world frames relate a point to the road?',
    problem: 'The same object is described in three different coordinate frames, and fusion fails if one transform is stale or applied in the wrong direction.',
    question: 'Describe the chain from a raw LiDAR point to a map point and what each transform represents.',
    answer: `A raw point is in the **sensor frame** (x forward, y left, z up, origin at the optical centre). An **extrinsic** rigid transform $T_{veh\\leftarrow sensor}$ maps it into the **vehicle frame** (often rear-axle or IMU origin). Ego-motion from IMU/odometry/GNSS supplies the vehicle pose $T_{world\\leftarrow veh}(t)$ at the point’s timestamp, giving the **world frame**.
Formally $p_w = T_{world\\leftarrow veh}(t)\\,T_{veh\\leftarrow sensor}\\,p_s$. Time matters: using one pose for a whole scan skews the cloud; using the inverse rotation, a stale calibration, or the wrong timestamp convention puts objects in the wrong lane. Frame names and conventions must be tested, not assumed.`,
    terms: ['sensor-frame', 'vehicle-frame', 'world-frame', 'extrinsic-calibration', 'ego-motion', 'timestamp'],
    refs: ['autoware', 'lidar-review'], formula: 'p_{world} = T_{world\\leftarrow veh}(t)\\,T_{veh\\leftarrow sensor}\\,p_{sensor}',
    rubric: [['names sensor, vehicle, and world frames and the extrinsic/ego-motion transforms between them', 'notes that each point needs the pose at its own timestamp'], ['applies extrinsics in the wrong direction or ignores time', 'uses one global pose for all points in a moving scan']],
    tags: ['coordinate-frames', 'extrinsics', 'geometry'],
  }),
  c({
    id: 'chain-diagnose-range-bias', family: 'photon-to-point', step: 8, level: 3, type: 'diagnostic',
    title: 'Range bias appears only on high-reflectivity signs. Where in the chain is the fault?',
    problem: 'A test vehicle reports flat walls correctly, but retroreflective signs read 1.5 m too close. The bias scales with how bright the sign appears.',
    question: 'Which stage of the photon-to-point chain most likely causes this, and what test confirms it?',
    answer: `The range bias depends on return amplitude, which points to the **receiving/timing chain**, not the geometry. Stronger pulses cross a fixed comparator threshold earlier, so the strong sign is timestamped early: amplitude-dependent **walk error**. Other contributors can be TDC/ADC threshold settings, detector saturation stretching the pulse, or pile-up shifting histogram peaks.
Confirm by measuring the same target at varying distance with neutral-density attenuation or different reflectivity targets at equal range: a true geometric problem keeps bias constant with amplitude; walk error shrinks when the return is attenuated or when constant-fraction discrimination is used. Check per-channel calibration and saturation flags too.`,
    promptFigure: 'fig-blooming-vs-ghost',
    terms: ['walk-error', 'range-accuracy', 'saturation', 'retroreflector', 'peak-detection'],
    refs: ['nchrp-748', 'spie-concepts'],
    rubric: [['localises the fault to amplitude-dependent timing/walk error in the receive chain', 'proposes an attenuation or reflectivity-variation test to separate bias from geometry'], ['recalibrates extrinsics first because range is a geometric quantity', 'attributes every sign error to multipath without checking intensity dependence']],
    tags: ['diagnostic', 'walk-error', 'signal-chain'],
  }),

  // ── optics-link-budget (12) ────────────────────────────────────────────
  c({
    id: 'optics-why-not-power', family: 'optics-link-budget', step: 1, level: 1,
    title: 'Why doesn’t laser power alone determine LiDAR range?',
    problem: 'Two LiDARs use the same 100 W peak-power laser, yet one reaches 250 m and the other 80 m.',
    question: 'Which optical and system factors can make equal laser power give very different range?',
    answer: `Range is set by the **link budget**, not by transmitted power alone: how much of the beam hits the target, how much light the target returns toward the receiver, how much the receiver aperture collects, how efficiently optics and detector convert it, and how much noise (background light, dark counts, readout noise) competes with it.
A narrow beam puts more energy on a small target; a larger aperture collects more returning light; a low-noise detector and narrowband filter improve SNR; a larger detector FoV admits more background light. Eye-safety limits also cap usable pulse energy. Two systems with equal power can differ by orders of magnitude in all of these.`,
    terms: ['link-budget', 'signal-to-noise-ratio', 'pulse-energy', 'beam-divergence', 'receiver-aperture', 'detector', 'radiometry'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['names beam concentration, target return, aperture, detector efficiency, and noise/background as factors', 'states that range is an SNR outcome rather than a laser specification'], ['asserts range is proportional to laser power alone', 'ignores receiver aperture or detector noise']],
    tags: ['link-budget', 'range', 'fundamentals'],
  }),
  c({
    id: 'optics-fourth-power', family: 'optics-link-budget', step: 2, level: 2, type: 'calculation',
    title: 'Why does received power fall as range to the fourth power for a small diffuse target?',
    problem: 'Doubling range does not merely halve the returned signal; in the small-target regime it can fall by a factor of sixteen.',
    question: 'Derive the $1/R^4$ dependence for a target smaller than the beam footprint.',
    answer: `Two independent $1/R^2$ losses multiply. First, the emitted beam spreads: irradiance on target falls as $1/R^2$ (for a fixed beam). Second, the illuminated target scatters diffusely; treating it as a point-like Lambertian source, the fraction collected by receiver area $A_r$ falls as $A_r/(\\pi R^2)$.
Hence received power $P_r \\propto P_t\\rho A_r/(R^2 \\cdot R^2) \\propto 1/R^4$ when the target is smaller than the beam footprint (the footprint is larger than the target). For an extended target larger than the beam footprint—such as a large wall—the wall intercepts nearly all beam power and returned power falls only as $1/R^2$; this is one reason small dark objects at long range are so hard.`,
    terms: ['lidar-range-equation', 'lambertian-surface', 'beam-footprint', 'signal-to-noise-ratio', 'link-budget', 'target-cross-section', 'radiometry'],
    refs: ['lidar-review'], formula: 'P_r \\propto \\frac{P_t\\,\\rho\\,A_r}{R^2\\,R^2} = \\frac{P_t\\,\\rho\\,A_r}{R^4}',
    rubric: [['identifies two separate 1/R² factors: beam spread and diffuse return collection', 'specifies that the target is smaller than the beam footprint and contrasts an extended target such as a wall'], ['quotes 1/R⁴ without explaining the two propagation factors', 'uses 1/R⁴ for a large wall that intercepts the whole beam']],
    tags: ['range-equation', 'scaling', 'calculation'],
  }),
  c({
    id: 'optics-divergence-tradeoff', family: 'optics-link-budget', step: 3, level: 2,
    title: 'How does beam divergence trade range against angular resolution?',
    problem: 'A narrow beam reaches far on a small target but covers the field of view slowly; a wide beam covers fast but starves each pixel.',
    question: 'Explain the trade-off between beam divergence, footprint size, angular resolution, and energy per target.',
    answer: `Beam divergence $\\theta$ sets footprint diameter $D(z) \\approx D_0 + z\\theta$. A **narrow** beam concentrates energy on a small spot (good for small distant targets) and supports fine angular resolution, but needs more scan positions and channels to cover the same FoV in frame time. A **wide** beam covers more scene per pulse and is more tolerant of pointing error, but energy spreads over a larger spot, the return mixes surfaces (mixed pixels), and fine detail is lost.
For a fixed point rate, resolution and dwell time compete: scanning a 120°×25° FoV at 0.1°×0.1° requires about 1200 × 250 ≈ 300,000 directions per frame. Architectures with many channels or ROI scanning buy resolution without losing frame rate.`,
    terms: ['beam-divergence', 'beam-footprint', 'angular-resolution', 'field-of-view', 'point-rate', 'mixed-pixel'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['connects divergence to footprint via D ≈ D₀ + zθ and to energy concentration', 'explains the resolution–coverage–frame-time trade-off'], ['claims narrower divergence is always better with no cost', 'ignores footprint growth with range']],
    tags: ['optics', 'beam-divergence', 'tradeoffs'],
  }),
  c({
    id: 'optics-aperture-etendue', family: 'optics-link-budget', step: 4, level: 2,
    title: 'Why can’t you simply make the receiver aperture arbitrarily large?',
    problem: 'A larger aperture collects more photons, which seems like free range—yet automotive receivers keep apertures modest.',
    question: 'What limits receiver aperture size, and where does étendue enter?',
    answer: `Signal grows with aperture area, but a larger aperture brings constraints. Optically, collecting a wide bundle from a large area over the receiver FoV increases **étendue** ($G = A\\Omega$); a detector of fixed area and acceptance angle can only accept so much, so spot size, f-number, and detector area must grow together. Large optics add mass, volume, cost, aberration, and thermal focus drift.
Photons from the wider FoV also bring more **background light**, raising shot noise unless the filter and instantaneous FoV are narrow. A large aperture behind a dirty window collects more scattered veiling light too. Past a point, SNR gains shrink while vulnerability to contamination and stray light grows.`,
    terms: ['receiver-aperture', 'etendue', 'background-light', 'field-of-view', 'veiling'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['states signal scales with aperture area and explains the étendue/spot-size constraint', 'mentions background light, stray light, contamination, mass/cost as practical limits'], ['treats aperture as a free SNR multiplier', 'confuses aperture diameter with focal length only']],
    tags: ['aperture', 'etendue', 'optics'],
  }),
  c({
    id: 'optics-reflectivity-incidence', family: 'optics-link-budget', step: 5, level: 2,
    title: 'Why do dark, oblique surfaces return so much less light?',
    problem: 'A black car at 120 m gives a weak, noisy return; a white wall at the same distance looks crisp.',
    question: 'How do reflectivity and incidence angle reduce the returned signal, and why does incidence angle affect beam-filling and small targets differently?',
    answer: `Returned power scales with diffuse reflectivity $\\rho$: road paint might return 10%, dark gloss under 5%, retroreflective tape orders of magnitude more, and specular paint may send the pulse away entirely.
**Incidence angle is not simply “two cosines”.** It enters through irradiance and projected area, and the count depends on whether the target fills the beam. Let $\\alpha$ be the angle between the beam and the surface normal.
- **Beam-filling target (larger than the footprint):** the beam intercepts the whole pulse, so total intercepted power is nearly constant; the irradiance on the tilted surface falls as $\\cos\\alpha$, and for a Lambertian surface the return falls roughly as **one factor of $\\cos\\alpha$** (plus footprint stretching, mixed depths, and longer effective path at grazing angles). The return does not vanish as $\\cos^2\\alpha$.
- **Small target (smaller than the footprint):** the target’s projected intercept area also falls as $\\cos\\alpha$, adding a second factor, so the return scales roughly as **$\\cos^2\\alpha$**. Specular reflection can redirect the beam away from the receiver at any angle, creating dropouts that look like voids.
At grazing angles on rough or extended surfaces, the footprint stretches, mixes depths, and shifts some returns longer; SNR falls because signal drops while background/noise stays roughly constant.`,
    terms: ['reflectivity', 'incidence-angle', 'beam-footprint', 'lambertian-surface', 'specular-reflection', 'signal-to-noise-ratio'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['states reflectivity scales returned energy and contrasts dark paint with retroreflectors', 'separates irradiance/projected-area effects: roughly cosα for beam-filling targets and cos²α for sub-footprint targets'], ['claims incidence always reduces return by cos² regardless of target fill', 'forgets specular surfaces may return nothing']],
    tags: ['reflectivity', 'incidence-angle', 'radiometry'],
  }),
  c({
    id: 'optics-snr-equation', family: 'optics-link-budget', step: 6, level: 3, type: 'calculation',
    title: 'What dominates SNR in daytime, and how do you estimate it?',
    problem: 'A receiver works well at night but loses range in direct sun. The team argues about laser power, filter bandwidth, and detector gain.',
    question: 'Write the main SNR terms for a linear photon-counting receiver and say which term dominates in daylight.',
    answer: `For mean signal photoelectrons $\\mu_s$ and background photoelectrons $\\mu_b$ per integration time, shot-noise-limited SNR is $\\mu_s/\\sqrt{\\mu_s + \\mu_b + \\sigma_r^2}$, where $\\sigma_r$ is read/dark noise in electrons. With internal gain $M$ and excess noise factor $F$, the noise is approximately $\\sqrt{M^2F(\\mu_s+\\mu_b)+\\sigma_r^2}$ before dividing by $M$, so gain helps only until read noise is negligible.
In daytime $\\mu_b$ often dominates. Background photoelectrons scale with solar irradiance, filter bandwidth, FoV, aperture area, detector QE, and integration time. Narrowing the filter or instantaneous FoV, shortening integration, or using a detector insensitive to solar background improves SNR far more than raising laser power alone.`,
    terms: ['signal-to-noise-ratio', 'background-light', 'solar-irradiance', 'optical-filter', 'quantum-efficiency', 'gain', 'shot-noise'],
    refs: ['lidar-review', 'ieice-dtof'], formula: '\\mathrm{SNR} = \\frac{\\mu_s}{\\sqrt{\\mu_s + \\mu_b + \\sigma_r^2}}',
    rubric: [['writes signal over root-sum-square of signal shot noise, background shot noise, and read/dark noise', 'identifies background shot noise as the dominant daytime term and gives a lever to reduce it'], ['ignores background light or adds noise amplitudes instead of variances', 'claims detector gain improves SNR without bound']],
    tags: ['snr', 'calculation', 'daylight'],
  }),
  c({
    id: 'optics-background-filter', family: 'optics-link-budget', step: 7, level: 2,
    title: 'How do a narrowband filter and small instantaneous FoV improve daytime range?',
    problem: 'Sunlight entering the receiver adds noise even at wavelengths the laser does not use.',
    question: 'Why do a narrowband optical filter and a small instantaneous FoV help, and what limits how far you can tighten them?',
    answer: `A bandpass filter transmits the laser line while rejecting out-of-band sunlight; a narrower band admits fewer background photons, raising daytime SNR. A small instantaneous FoV similarly limits the solid angle of scene and sky that the detector sees at any instant—another way to cut background.
Limits: real filters shift with temperature and angle of incidence, so the passband must stay wide enough to cover laser wavelength drift and off-axis rays; very narrow filters also lose signal and are expensive. A very small instantaneous FoV demands tighter pointing stability and receiver alignment and can miss returns if the beam and receiver footprint mismatch. Filtering cannot fix in-band background or veiling from contamination.`,
    terms: ['optical-filter', 'field-of-view', 'background-light', 'signal-to-noise-ratio', 'thermal-drift'],
    refs: ['spie-concepts', 'ieice-dtof'],
    rubric: [['explains both filter bandwidth and instantaneous FoV reduce background photons', 'gives practical limits: angle/temperature shift, alignment, in-band background'], ['says an arbitrarily narrow filter is always better', 'confuses transmitted laser line bandwidth with detector bandwidth']],
    tags: ['filter', 'background-light', 'optics'],
  }),
  c({
    id: 'optics-range-scaling', family: 'optics-link-budget', step: 8, level: 2, type: 'calculation',
    title: 'If pulse energy doubles, how much range do you gain?',
    problem: 'Marketing compares a 2× pulse-energy emitter against a baseline and implies a large range jump.',
    question: 'Under the small-target $1/R^4$ regime with fixed SNR threshold, what range gain does doubling pulse energy give?',
    answer: `With $P_r\\propto P_t/R^4$ and a fixed minimum detectable SNR, doubling $P_t$ allows $R^4$ to double, so $R$ increases by $2^{1/4}\\approx1.19$—about **19% more range**, not 100%. For a large extended target in the $1/R^2$ regime, range grows by $\\sqrt{2}\\approx1.41$.
Doubling receiver aperture area (diameter ×√2) gives the same factor as doubling power. In photon-starved regimes, background noise, detector dark counts, and eye-safety limits may absorb the gain. This is why range claims must state target size, reflectivity, and ambient conditions.`,
    terms: ['lidar-range-equation', 'pulse-energy', 'receiver-aperture', 'signal-to-noise-ratio'],
    refs: ['lidar-review'], formula: 'R_{new}/R_{old} = (P_{t,new}/P_{t,old})^{1/4}',
    rubric: [['uses R ∝ P_t^(1/4) for the small-target regime and obtains ≈1.19×', 'mentions the 1/R² extended-target contrast or that assumptions matter'], ['claims doubling power doubles range', 'ignores the range scaling exponent entirely']],
    tags: ['range-equation', 'scaling', 'calculation'],
  }),
  c({
    id: 'optics-905-vs-1550', family: 'optics-link-budget', step: 9, level: 3, type: 'contrast',
    title: '905 nm or 1550 nm: what changes on each side of the choice?',
    problem: 'Two programmes pick different wavelengths for a 250 m highway LiDAR and disagree about which is “better”.',
    question: 'Compare 905 nm and 1550 nm LiDAR across detector material, eye safety, atmospheric transmission, and cost.',
    answer: `**905 nm:** silicon detectors (SPAD/APD/SiPM) have high PDE and low cost; lasers (EEL/VCSEL) are mature and efficient. But retinal absorption allows only modest pulse energy under Class 1 eye-safety limits, and solar background near 900 nm is relatively high. Water-vapour absorption bands exist but 905 nm is usable.
**1550 nm:** cornea and lens absorb light before the retina, so much higher pulse energy is allowed under MPE. Lower solar background and good atmospheric transmission help long range. Costs: InGaAs/Ge detectors are noisier, slower, and far more expensive; lasers often need fiber lasers/amplifiers or expensive silicon-photonics; optics must be IR-grade.
No universal winner: 905 nm dominates cost-sensitive mid-range; 1550 nm enables high-energy long-range.`,
    terms: ['905-nm', '1550-nm', 'eye-safety', 'mpe', 'atmospheric-transmission', 'background-light', 'spad', 'fiber-laser'],
    refs: ['spie-concepts', 'lidar-review', 'iec-60825'],
    rubric: [['contrasts silicon detectors and mature cheap lasers at 905 nm with eye-safer higher-energy 1550 nm', 'notes detector cost/performance and background-light differences, not just eye safety'], ['claims one wavelength is universally better', 'ignores MPE limits or detector material differences']],
    tags: ['wavelength', '905nm', '1550nm', 'tradeoffs'],
  }),
  c({
    id: 'optics-eye-safety', family: 'optics-link-budget', step: 10, level: 3,
    title: 'How does eye safety constrain pulse energy, and why is 1550 nm favoured?',
    problem: 'The best way to get long range is more pulse energy, but a consumer vehicle cannot rely on users wearing laser goggles.',
    question: 'Explain how IEC 60825-1 MPE limits shape automotive LiDAR design and why 1550 nm relaxes the energy constraint.',
    answer: `IEC 60825-1 sets **maximum permissible exposure** for the eye and skin as a function of wavelength, pulse duration, repetition, and apparent source size. A collimated beam entering the eye is focused onto the retina, so visible and near-IR wavelengths around 905 nm can damage the retina at low energy; MPE is small and scales with pulse duration and angular subtense.
At 1550 nm, ocular media absorb strongly before the retina, so the MPE for retinal hazard is much higher (corneal limit applies). That permits higher pulse energy—valuable for long range—within Class 1 under normal use and single-fault conditions. Designers still must manage scanning exposure, multiple pulses, failure modes (stuck beam), and window contamination that could alter beam properties. `,
    terms: ['eye-safety', 'mpe', 'laser-class', '1550-nm', '905-nm', 'pulse-energy'],
    refs: ['iec-60825', 'spie-concepts'], standard: 'IEC 60825-1:2014',
    rubric: [['explains retinal focusing at 905 nm vs absorption before retina at 1550 nm', 'ties MPE to pulse energy and Class 1 requirements including fault conditions'], ['says 1550 nm is “eye safe” at any power', 'ignores pulse duration, repetition, or fault-condition analysis']],
    tags: ['eye-safety', 'standards', 'wavelength'],
  }),
  c({
    id: 'optics-range-ambiguity', family: 'optics-link-budget', step: 11, level: 3, type: 'calculation',
    title: 'How does PRF create range ambiguity, and how do multiple PRFs help?',
    problem: 'A high-PRF pulsed LiDAR reports a 180 m vehicle at 30 m because a return from the previous pulse arrived after the next pulse was emitted.',
    question: 'Compute the unambiguous range for a 1 MHz PRF and explain how two PRFs resolve ambiguity.',
    answer: `If pulses are emitted every $T=1/f_{PRF}$, a return arriving after the next emission cannot be assigned to a pulse by time alone. The unambiguous range is $R_{max}=c/(2f_{PRF})$; for 1 MHz this is $3\\times10^8/(2\\times10^6)=150\\,\\text{m}$. A 180 m target would alias to 180 − 150 = 30 m.
Using two or more PRFs (or pulse coding) gives different alias candidates for the same target; the true range is the one consistent across all pulse intervals within a maximum range window (Chinese remainder / coincidence logic). The cost is more complex timing and processing, and targets beyond the longest unambiguous window remain ambiguous.`,
    terms: ['range-ambiguity', 'pulse-repetition-frequency', 'direct-tof', 'time-of-flight'],
    refs: ['ieice-dtof', 'lidar-review'], formula: 'R_{max} = \\frac{c}{2 f_{PRF}}',
    rubric: [['derives c/(2·PRF) and gets 150 m for 1 MHz', 'explains multi-PRF coincidence resolves aliases and notes residual limits'], ['uses c/PRF and is off by 2×', 'thinks higher PRF always increases maximum unambiguous range']],
    tags: ['prf', 'range-ambiguity', 'calculation'],
  }),
  c({
    id: 'optics-budget-diagnosis', family: 'optics-link-budget', step: 12, level: 3, type: 'diagnostic',
    title: 'Range is fine on a test target but short on a dark car at 150 m. Which budget term is suspect?',
    problem: 'A LiDAR meets its 200 m specification against a 10% reflective calibration target, yet in field tests it drops a dark car (≈5% reflectivity, oblique rear) at 150 m.',
    question: 'Rank the most likely link-budget explanations and the measurements that would separate them.',
    answer: `The test target likely had higher reflectivity, favourable incidence, and maybe a larger projected area than a dark car. Likely causes, in order: (1) **target reflectivity and incidence** cut returned photons well below the spec target; (2) **background/veiling light** or a dirty window raises noise or attenuates the beam; (3) **beam footprint** at 150 m is larger than the car’s rear (the car is smaller than the beam footprint), so energy misses or mixes with road/background; (4) receiver alignment or detector PDE has drifted, or SNR threshold/peak-detection settings reject weak peaks.
Measure per-return intensity and SNR, compare a 10% and 5% target at the same range and angle, inspect window cleanliness and background counts, and check whether the car is smaller than the beam footprint (a small target) or an extended target filling the beam. Then fix spec language or system design (aperture, energy, accumulation, ROI).`,
    terms: ['link-budget', 'reflectivity', 'incidence-angle', 'beam-footprint', 'background-light', 'signal-to-noise-ratio', 'veiling'],
    refs: ['nchrp-748', 'spie-concepts'],
    rubric: [['identifies reflectivity/incidence and the target being smaller than the beam footprint as primary differences from the test target', 'proposes controlled reflectivity/range/angle measurements and checks window/background/noise'], ['immediately blames software detection thresholds without checking radiometry', 'accepts the single spec-target number as proof of field performance']],
    tags: ['diagnostic', 'link-budget', 'range'],
  }),

  // ── ranging-principles (12) ────────────────────────────────────────────
  c({
    id: 'ranging-families', family: 'ranging-principles', step: 1, level: 1, type: 'contrast',
    title: 'dToF, AMCW/iToF, and FMCW: what is the core difference?',
    problem: 'All three are called “time of flight”, yet they use different waveforms, receivers, and failure modes.',
    question: 'Compare pulsed dToF, AMCW/iToF, and FMCW on what they measure and what each returns per point.',
    answer: `**Pulsed dToF** emits short pulses and timestamps individual returns (TDC/TCSPC or fast ADC): direct range per return, supports multi-echo, susceptible to pile-up/walk error.
**AMCW/iToF** modulates intensity continuously (often sinusoidal) and measures the phase delay of the returned envelope: range from phase, wraps at the modulation wavelength, and mixes returns if multiple paths overlap. Common in short-range depth cameras.
**FMCW** chirps optical frequency and mixes the return with a local oscillator: the beat frequency encodes range and Doppler shift, so it returns radial velocity per point and is coherent, with better interference immunity but much tighter laser phase noise, linearity, and processing requirements.`,
    terms: ['direct-tof', 'amcw', 'itof', 'fmcw', 'coherent-detection', 'doppler-velocity'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['contrasts pulse timing, modulation phase, and coherent beat frequency plus Doppler', 'states what each approach measures/returns and one key limitation'], ['describes all three as identical pulse time-of-flight', 'claims FMCW only measures range']],
    tags: ['ranging', 'contrast', 'fmcw'],
  }),
  c({
    id: 'ranging-dtof-chain', family: 'ranging-principles', step: 2, level: 2,
    title: 'Trace the timing chain of a pulsed direct-ToF LiDAR.',
    problem: 'A 2 cm range error can come from any element between the trigger command and the stored point.',
    question: 'Walk through each block from trigger to digital range and name the error source it introduces.',
    answer: `Trigger/clock → laser driver → optical pulse emission → (start reference) → target return → detector → analogue front end (TIA/comparator or ADC) → timing core (TDC or TCSPC histogram) → range computation and calibration.
Error sources: trigger-to-light delay drift and pulse width (walk error), detector jitter and time response, comparator threshold noise, TIA bandwidth, TDC binning/nonlinearity and clock jitter, histogram bin width, and reference-path delay. Temperature changes each delay; supply noise modulates them. Production sensors add a reference path or internal calibration to cancel common delay, and characterise residual walk error versus intensity.`,
    terms: ['direct-tof', 'tdc', 'adc', 'time-of-flight', 'timing-jitter', 'walk-error', 'tia'],
    refs: ['ieice-dtof', 'spie-concepts'],
    rubric: [['traces trigger, emitter, return, detector, front end, TDC/ADC, and range computation', 'assigns a timing error mechanism to several blocks and mentions calibration/reference'], ['jumps from laser to TDC with no detector/front end', 'lists blocks without connecting them to error sources']],
    tags: ['dtof', 'timing-chain', 'architecture'],
  }),
  c({
    id: 'ranging-tdc-precision', family: 'ranging-principles', step: 3, level: 2, type: 'calculation',
    title: 'How do TDC bin width and jitter set range precision?',
    problem: 'A TDC with 100 ps bins is advertised as “1.5 cm resolution”, but the module datasheet claims much better repeatability after averaging.',
    question: 'Convert 100 ps to one-way range and explain how averaging changes precision but not bin quantisation.',
    answer: `One TDC bin of $\\Delta t = 100\\,\\text{ps}$ corresponds to $\\Delta R = c\\Delta t/2 = 3\\times10^8\\times10^{-10}/2 = 0.015\\,\\text{m}$ = **1.5 cm**. A single-shot measurement is quantised to multiples of that bin (plus jitter and noise), so the raw resolution is ~1.5 cm.
Averaging $N$ independent shots with random timing noise reduces standard deviation as $1/\\sqrt{N}$ (e.g. 100 shots → 10× better). It cannot remove deterministic binning if the true range sits between bins and the estimator rounds, though interpolating the histogram peak centroid and dithering help. Calibration removes fixed offsets; temperature drift sets the residual accuracy floor.`,
    terms: ['tdc', 'range-precision', 'timing-jitter', 'histogram', 'range-accuracy'],
    refs: ['ieice-dtof'], formula: '\\sigma_R = \\frac{c\\,\\sigma_t}{2\\sqrt{N}}',
    rubric: [['converts 100 ps to 1.5 cm using the round-trip factor', 'distinguishes 1/√N averaging from quantisation/bias and mentions interpolation or drift'], ['reports 3 cm because the return factor was dropped', 'claims averaging eliminates bin quantisation and all bias']],
    tags: ['tdc', 'precision', 'calculation'],
  }),
  c({
    id: 'ranging-spad-histogram', family: 'ranging-principles', step: 4, level: 2,
    title: 'Why does a SPAD LiDAR build a histogram instead of timing one photon?',
    problem: 'SPADs can detect single photons, so one might expect each laser pulse to give an immediate, exact time.',
    question: 'Explain why SPAD direct-ToF systems accumulate photon timestamps into a histogram before estimating range.',
    answer: `A single detected photon is not necessarily a signal photon: it can be a background photon, a dark count, or an afterpulse. One timestamp therefore gives almost no range confidence. Across many pulses, true target returns arrive at a consistent round-trip delay, so their timestamps pile up in the same time bins, while background and dark counts spread roughly uniformly.
The histogram of counts versus time reveals a **peak** above the noise floor; peak detection (with centroiding/thresholding) estimates range. Averaging many cycles also improves precision. But histograms require memory and processing, and strong early returns create **pile-up**, where the detector is dead when later photons arrive, distorting or suppressing peaks.`,
    terms: ['spad', 'histogram', 'peak-detection', 'dark-count', 'afterpulsing', 'pile-up', 'photon'],
    refs: ['ieice-dtof', 'spad-sipm-review'],
    rubric: [['distinguishes signal photons from background/dark counts and explains coherent peak accumulation', 'mentions peak detection and why single-photon timing is unreliable'], ['assumes every photon detection is a true target return', 'claims histograms eliminate noise without statistics']],
    tags: ['spad', 'histogram', 'dtof'],
  }),
  c({
    id: 'ranging-amcw', family: 'ranging-principles', step: 5, level: 2,
    title: 'How does AMCW turn phase into range, and why does it wrap?',
    problem: 'A continuous-wave ToF camera reports a wall at 12 m as 3 m after the modulation frequency is changed.',
    question: 'Derive AMCW range from phase shift and explain the ambiguity.',
    answer: `Modulate emitted intensity at frequency $f_m$ with modulation wavelength $\\lambda_m = c/f_m$. The round trip delays the returned envelope by $\\tau = 2R/c$, producing a phase shift $\\Delta\\phi = 2\\pi f_m \\tau = 4\\pi f_m R/c$. Rearranging: $R = c\\Delta\\phi/(4\\pi f_m)$. Phase is only measurable modulo $2\\pi$, so range is ambiguous beyond $R_{max} = c/(2f_m)$.
To alias a 12 m wall to 3 m the unambiguous range must be $R_{max}=9\\,\\text{m}$, which needs $f_m=c/(2R_{max})\\approx16.7\\,\\text{MHz}$ (the round trip exceeds one modulation wavelength, so the 12 m return wraps to 3 m). At $f_m=12.5\\,\\text{MHz}$, $R_{max}=12\\,\\text{m}$, so the wall sits exactly at the wrap point. Multi-frequency modulation resolves ambiguity by combining phase measurements, like multi-PRF dToF. Range noise falls as $f_m$ rises (more phase cycles per metre), but $R_{max}$ shrinks; multipath mixes phases and biases range.`,
    terms: ['amcw', 'itof', 'range-ambiguity', 'photon-detection-efficiency', 'multipath'],
    refs: ['lidar-review', 'spie-concepts'], formula: 'R = \\frac{c\\,\\Delta\\phi}{4\\pi f_m},\\qquad R_{max} = \\frac{c}{2 f_m}',
    rubric: [['derives R = cΔφ/(4πf_m) and unambiguous range c/(2f_m)', 'computes $R_{max}=c/(2f_m)$ and shows 12 m aliases to 3 m at $f_m\\approx16.7$ MHz (or sits at the wrap point at 12.5 MHz), with multi-frequency unwrapping'], ['uses 2πf_m/c without round trip factor', 'claims phase has no range ambiguity']],
    tags: ['amcw', 'itof', 'calculation'],
  }),
  c({
    id: 'ranging-fmcw-beat', family: 'ranging-principles', step: 6, level: 3, type: 'calculation',
    title: 'How do FMCW range and Doppler appear in one beat frequency?',
    problem: 'An FMCW chirp contains both delay and frequency shift from a moving target. The receiver sees only one beat tone per up- and down-chirp.',
    question: 'Write the beat frequency for a linear chirp and explain how up/down chirps separate range and velocity.',
    answer: `A linear chirp sweeps bandwidth $B$ over duration $T_c$ (slope $S=B/T_c$). A stationary target at range $R$ returns after $\\tau=2R/c$, giving a beat tone $f_{beat}=S\\tau = 2BR/(cT_c)$. A moving target adds Doppler $f_D=2v_r/\\lambda$; on an up-chirp and down-chirp the signs differ: $f_{up}=|f_{range}-f_D|$ and $f_{down}=|f_{range}+f_D|$ (sign conventions vary). Measuring both gives $f_{range}=(f_{up}+f_{down})/2$ and $f_D=(f_{down}-f_{up})/2$, hence range and radial velocity.
For example, $B=1\\,\\text{GHz}$, $T_c=1\\,\\text{ms}$, $R=150\\,\\text{m}$ gives $f_{range}=2\\cdot10^9\\cdot150/(3\\times10^8\\cdot10^{-3})=1\\,\\text{MHz}$. Range resolution is $c/(2B)=15\\,\\text{cm}$; chirp linearity and laser phase noise directly limit performance.`,
    terms: ['fmcw', 'chirp', 'beat-frequency', 'doppler-velocity', 'coherent-detection'],
    refs: ['lidar-review', 'spie-concepts'], formula: 'f_{up/down} = \\left|\\frac{2BR}{cT_c} \\mp \\frac{2v_r}{\\lambda}\\right|',
    rubric: [['writes beat as chirp-slope delay term and separates Doppler via up/down chirps', 'notes range resolution c/(2B) and practical limits of chirp linearity/phase noise'], ['confuses beat frequency with pulse time-of-flight', 'claims one chirp alone unambiguously separates range and velocity']],
    tags: ['fmcw', 'beat-frequency', 'calculation'],
  }),
  c({
    id: 'ranging-fmcw-tradeoff', family: 'ranging-principles', step: 7, level: 3, type: 'contrast',
    title: 'Why doesn’t FMCW dominate automotive LiDAR if it gives velocity per point?',
    problem: 'A slide lists FMCW advantages—instant Doppler, interference immunity, coherent gain—and asks why most shipping LiDARs are still pulsed.',
    question: 'Explain the engineering reasons FMCW remains harder and costlier than pulsed dToF for automotive use.',
    answer: `FMCW offers real benefits: per-point radial velocity, coherent detection that rejects ambient light, and resistance to mutual interference because only light with the right chirp correlates. But it demands narrow-linewidth, low-phase-noise lasers and highly linear, fast chirp control; any sweep nonlinearity broadens the beat tone and degrades range resolution. Coherent receivers need precise polarisation matching and a reference local oscillator, and silicon-photonics or fiber components are more complex and thermally sensitive.
Processing is heavier (two chirps, FFTs, Doppler disambiguation), and multi-echo/occlusion handling differs from mature SPAD/ADC chains. Pulsed dToF benefits from decades of CMOS scaling, SPAD arrays, and low-cost 905 nm lasers. FMCW is advancing (e.g. silicon-photonics programmes), but cost, range, and maturity remain barriers.`,
    terms: ['fmcw', 'direct-tof', 'coherent-detection', 'doppler-velocity', 'chirp', 'thermal-drift'],
    refs: ['lidar-review', 'spie-concepts', 'siphotonics-lidar'],
    rubric: [['lists genuine FMCW advantages and specific implementation barriers (laser linewidth, chirp linearity, polarisation, complexity)', 'explains why pulsed dToF dominates on maturity/cost/CMOS scaling'], ['claims FMCW has no advantages', 'claims FMCW is already cheaper and universally dominant']],
    tags: ['fmcw', 'tradeoffs', 'ranging'],
  }),
  c({
    id: 'ranging-multi-echo', family: 'ranging-principles', step: 8, level: 2,
    title: 'When do multiple returns from one pulse help, and what do they cost?',
    problem: 'A pulse hitting a tree does not stop at the first leaf; a glass window produces returns from two surfaces and whatever lies behind it.',
    question: 'What perception problems do multi-echo returns help with, and what are the costs and pitfalls?',
    answer: `Multi-echo processing records several peaks in the return waveform/histogram from one pulse—typically first/last or strongest/second strongest. It helps see **through foliage and weather**: the first return may be a leaf, raindrop, or snowflake, while a later stronger return is the vehicle. It reveals **glass layers** (near and far surfaces, plus interior objects) and can improve ground returns under vegetation.
Costs: more data per point, more timing channels or waveform sampling, and more complex association; weak intermediate peaks may be noise or afterpulses. Multi-echo returns can also create phantom surfaces (a thin glass pane read as a wall) and confuse detectors trained on single-return clouds unless return index is provided or echoes are filtered/aggregated.`,
    terms: ['multi-echo', 'dual-return', 'glass-penetration', 'fog', 'peak-detection', 'data-void'],
    refs: ['lidar-review', 'ghosts-2026'],
    rubric: [['gives foliage/weather see-through, glass layers, and ground-under-vegetation uses', 'notes data/processing costs and risks of ghost/intermediate peaks'], ['says the strongest return is always the true target', 'ignores association and noise issues']],
    tags: ['multi-echo', 'waveform', 'pointcloud'],
  }),
  c({
    id: 'ranging-pileup', family: 'ranging-principles', step: 9, level: 3,
    title: 'How does dead time cause pile-up and bias range toward near targets?',
    problem: 'In a SPAD histogram, a strong near return suppresses a weaker farther return and shifts the measured peak earlier than truth.',
    question: 'Explain the mechanism of pile-up in SPAD histogramming and how it biases range and reflectivity.',
    answer: `After each SPAD avalanche, the diode must be quenched and recharged during a **dead time**, and many pixels also have hold-off or readout busy intervals. If a strong early return (e.g. a retroreflector or near clutter) fires the SPAD repeatedly, later-arriving photons from a farther, weaker target find the detector dead and are not recorded. Meanwhile, the first photon in each cycle is disproportionately likely to be recorded early, so the histogram peak **shifts toward shorter times** and far peaks are attenuated.
This is pile-up: it shrinks the apparent range of weak far targets behind strong near ones, biases intensity, and can hide objects. Mitigations include shorter dead time, multi-hit/parallel SPAD pixels, per-pixel TDCs, photon-flux estimation correction, spatial/ROI gating, or splitting strong returns across channels.`,
    terms: ['pile-up', 'dead-time', 'spad', 'histogram', 'range-accuracy', 'retroreflector'],
    refs: ['ieice-dtof', 'spad-sipm-review', 'nchrp-748'],
    rubric: [['explains dead time removes later photons after earlier detections and shifts peak earlier', 'notes intensity bias and concrete mitigations (shorter dead time, multi-hit, correction)'], ['confuses pile-up with multipath ghosting', 'says pile-up makes targets appear farther']],
    tags: ['pile-up', 'spad', 'histogram'],
  }),
  c({
    id: 'ranging-walk-error', family: 'ranging-principles', step: 10, level: 2, type: 'diagnostic',
    title: 'Why does a retroreflector read closer than a diffuse target at the same range?',
    problem: 'At a calibration range, a retroreflective sign reads 0.3–1 m closer than a matte board beside it.',
    question: 'What is walk error, why does intensity change the timestamp, and how do you reduce it?',
    answer: `With leading-edge detection, the receiver marks the arrival when the signal crosses a comparator threshold. A strong return has a steeper, earlier crossing; a weak return crosses later on the same pulse. So the strong sign is timestamped early and reads **closer**. This is **walk error** (time walk), amplitude-dependent timing bias. Pulse stretching from saturation can add bias too.
Mitigations: constant-fraction discrimination (trigger at a fixed fraction of peak), multiple comparators/time-over-threshold with centroiding, ADC waveform sampling and matched filtering, gain control/attenuation on strong channels, or per-intensity calibration correction. Since retroreflectors are common and safety-relevant, walk error must be characterised across intensity and temperature.`,
    promptFigure: 'fig-spad-histogram',
    terms: ['walk-error', 'retroreflector', 'peak-detection', 'saturation', 'range-accuracy', 'intensity'],
    refs: ['nchrp-748', 'spie-concepts'],
    rubric: [['defines amplitude-dependent threshold timing and strong-return-early bias', 'gives at least two mitigations such as CFD, waveform centroid, or calibration'], ['calls it a geometric calibration error only', 'thinks strong returns should read farther because of more photons']],
    tags: ['walk-error', 'diagnostic', 'retroreflector'],
  }),
  c({
    id: 'ranging-peak-threshold', family: 'ranging-principles', step: 11, level: 3,
    title: 'Why is a fixed detection threshold a bad idea in noise?',
    problem: 'At night the detector has almost no background counts; at noon the noise floor is 50× higher. One threshold cannot serve both.',
    question: 'How should peak detection choose a threshold, and what happens if it is too low or too high?',
    answer: `A **fixed absolute threshold** fails because the histogram noise floor varies with background light, dark counts, integration time, and channel gain. Too low: the detector declares noise peaks as returns, raising false points and short-range clutter. Too high: weak far targets or low-reflectivity objects fall below threshold, causing missed detections and dropouts.
Robust schemes estimate the local noise floor (e.g. median/trimmed mean of bins outside candidate windows), then require a peak to exceed it by a multiple of its statistical spread (CFAR-style), often combined with pulse-width/shape checks, multi-echo logic, and spatial consistency across neighbouring channels. Dynamic thresholding tracks ambient conditions; a confidence/SNR estimate should be stored per point so downstream filters can use it.`,
    terms: ['peak-detection', 'histogram', 'background-light', 'signal-to-noise-ratio', 'dark-count', 'multi-echo'],
    refs: ['ieice-dtof', 'spad-sipm-review'],
    rubric: [['explains noise floor varies with ambient/dark counts and why fixed threshold fails both ways', 'proposes local/adaptive CFAR-style threshold with shape/spatial checks and confidence'], ['says simply “lower the threshold” for more range', 'ignores false positives when threshold is low']],
    tags: ['peak-detection', 'noise', 'detection'],
  }),
  c({
    id: 'ranging-choose-architecture', family: 'ranging-principles', step: 12, level: 4, type: 'design',
    title: 'Design the ranging principle for 250 m highway detection with per-point velocity.',
    problem: 'A programme wants 250 m detection of a dark car, 0.1° angular resolution, and per-point radial velocity, with a path to automotive cost in three years.',
    question: 'Choose dToF, AMCW, or FMCW (or a hybrid) and defend the trade-offs in range, robustness, and manufacturability.',
    answer: `AMCW is ruled out for 250 m quantitatively: unambiguous range $R_{max}=c/(2f_m)$ requires $f_m\\le c/(2\\times250\\,\\text{m})=600\\,\\text{kHz}$, and such a low modulation frequency gives poor phase-based range precision and makes ambient/multipath rejection harder; it is a camera-style short-range tool. The real contest is coherent FMCW versus pulsed dToF with velocity from tracking or multi-static processing.
**FMCW** gives per-point Doppler and coherent ambient-light/interference rejection, valuable at 250 m, but requires low-phase-noise linear chirps, narrow-linewidth 1550 nm (or advanced 905 nm) lasers, polarisation-maintaining optics, high-speed ADCs/FFTs, and thermal control; cost and maturity are the risk. **Pulsed dToF** at 1550 nm with high pulse energy, large aperture, SPAD/ADC histogramming, and multi-echo has the mature supply chain and can reach 250 m, but it gives up native per-point velocity: velocity must come from temporal tracking or spatial consistency, and mutual interference needs mitigation.
A defensible plan might baseline 1550 nm pulsed dToF for schedule and run FMCW as a parallel research track, gated by measured chirp linearity, point rate, and BOM cost.`,
    promptFigure: 'fig-ranging-waveforms',
    terms: ['fmcw', 'direct-tof', 'amcw', 'doppler-velocity', 'coherent-detection', '1550-nm', 'eye-safety'],
    refs: ['lidar-review', 'spie-concepts', 'siphotonics-lidar'],
    rubric: [['rules out AMCW quantitatively and compares FMCW vs pulsed dToF on 250 m range and velocity needs', 'names concrete FMCW implementation barriers and proposes a risk-managed track/decision gate'], ['picks FMCW with no discussion of laser/chirp/thermal cost', 'ignores the range requirement or AMCW ambiguity']],
    tags: ['design', 'fmcw', 'ranging', 'tradeoffs'], artifact: 'design', scope: 'module',
  }),

  // ── scanning-architectures (8) ─────────────────────────────────────────
  c({
    id: 'scanning-why', family: 'scanning-architectures', step: 1, level: 1,
    title: 'Why does a LiDAR have to scan at all?',
    problem: 'A single laser and detector can measure one range very precisely, but a vehicle needs a wide field of view filled with points.',
    question: 'What does one emitter–detector channel give you, and why is scanning or a multi-channel array necessary?',
    answer: `One channel measures range along one direction at one instant (plus maybe a few echoes). A car needs angular coverage of roughly 100–120° horizontally and 20–30° vertically, sampled finely enough to resolve a pedestrian at 50 m and a vehicle at 200 m, repeated 10–20 times per second.
Without scanning, a single channel gives a pencil beam. You can add channels (a vertical stack of lasers/detectors—a “ring” pattern), steer the beam (mechanical rotation, MEMS mirror, OPA), or illuminate the whole FoV in a flash and image it with a detector array. Each approach trades field of view, angular resolution, point rate, reliability, and cost; scanning is the set of engineering answers to that coverage problem.`,
    terms: ['field-of-view', 'angular-resolution', 'point-rate', 'frame-rate', 'laser', 'ring'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['explains single-channel single-direction limit and coverage vs resolution vs frame rate', 'names scanning or multi-channel array as the solution space'], ['thinks one laser can illuminate 360° with high resolution instantly', 'ignores frame rate or angular sampling']],
    tags: ['scanning', 'fundamentals', 'coverage'],
  }),
  c({
    id: 'scanning-mechanical', family: 'scanning-architectures', step: 2, level: 2,
    title: 'How does a spinning LiDAR cover 360°, and what artifacts follow?',
    problem: 'A roof-mounted spinning sensor sees all around, but its point cloud shears when the vehicle turns and has a blind disc directly underneath.',
    question: 'Describe a mechanical spinning architecture and the motion and coverage artifacts it creates.',
    answer: `A **mechanical spinning LiDAR** rotates an emitter/detector head or a mirror assembly about a vertical axis, often with a vertical stack of channels giving elevation rings. As it spins, each channel fires repeatedly, sampling azimuth columns at the rotation period; elevation comes from the channel’s tilt.
Artifacts: (1) **motion distortion/shear**—points at different azimuths are captured at different times, so ego-translation/turn smears straight edges; per-point timestamps and deskew are required. (2) **blind zone**—the sensor housing blocks the region directly below/above, and the roof/vehicle hides returns. (3) vibration and bearing wear cause azimuth jitter and ring drift. Mechanical assemblies are mature and wide-FoV but bulky, with moving-part reliability and cleaning needs.`,
    terms: ['mechanical-spinning', 'motion-distortion', 'timestamp', 'ring', 'azimuth', 'deskew', 'occlusion'],
    refs: ['lidar-review', 'spie-concepts'],
    rubric: [['describes rotating head/mirror with stacked channels and timing of azimuth samples', 'identifies motion distortion, blind zone, and mechanical wear/vibration'], ['claims spinning gives instant 360° snapshot', 'ignores timestamp skew within a scan']],
    tags: ['mechanical', 'spinning', 'scanning'],
  }),
  c({
    id: 'scanning-mems', family: 'scanning-architectures', step: 3, level: 2,
    title: 'How does a MEMS mirror scan, and where does it trade aperture for compactness?',
    problem: 'A MEMS LiDAR fits behind a windscreen or in a mirror housing, places where a spinning turret cannot go.',
    question: 'Explain MEMS scanning and the optical and reliability trade-offs.',
    answer: `A **MEMS mirror** is a tiny silicon mirror suspended on torsion hinges and driven electrostatically, electromagnetically, or piezoelectrically to oscillate in one or two axes. A laser reflects off it to sweep a raster, Lissajous, or resonant scan pattern across the FoV. Because the mirror is small and light, it can oscillate at kHz rates with no bearings.
Trade-offs: the small mirror aperture limits the beam diameter and receiver collection aperture, so range and angular resolution suffer compared with large spinning optics; scanning is often non-uniform (fast centre, slower edges) and needs position sensing/feedback; resonant mirrors are sensitive to shock, temperature, and ageing. The scan pattern and point cloud are not organised into simple rings, requiring position decoding.`,
    terms: ['mems-mirror', 'field-of-view', 'receiver-aperture', 'beam-divergence', 'angular-resolution', 'thermal-drift'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['explains oscillating micro-mirror raster/Lissajous scan and compact solid-state-like benefits', 'identifies small aperture limiting range and shock/temperature/nonuniform scan trade-offs'], ['claims MEMS has no moving parts at all', 'ignores the aperture/range trade-off']],
    tags: ['mems', 'scanning', 'tradeoffs'],
  }),
  c({
    id: 'scanning-opa', family: 'scanning-architectures', step: 4, level: 3,
    title: 'Why is an optical phased array attractive but hard to mass-produce for automotive range?',
    problem: 'An OPA steers light electronically with no moving parts, which sounds ideal for automotive reliability.',
    question: 'Explain how an OPA steers a beam and which physical and manufacturing limits keep it from dominating automotive LiDAR.',
    answer: `An **optical phased array** splits laser light among many waveguides/emitters with controllable phase shifters. Interference of their outputs forms a beam whose direction depends on the phase gradient; changing phases steers it electronically, and no moving parts are needed.
Challenges: (1) **loss and power**—splitting light among hundreds or thousands of channels and phase-shifting it on silicon photonics loses significant power, leaving little for long range; (2) **emitter spacing** must be sub-wavelength to avoid grating lobes, which demands nanophotonic fabrication; (3) **thermal control**—phase shifters heat and drift, needing closed-loop calibration per channel; (4) **aperture and sidelobes**—silicon waveguides have low optical damage threshold and small effective aperture, while sidelobes can create false returns and eye-safety issues; (5) calibration, packaging, and cost at automotive volume. Laboratory 2D OPAs exist, but range, power efficiency, and manufacturability remain research problems.`,
    terms: ['optical-phased-array', 'siphotonics', 'lidar', 'beam-divergence', 'thermal-drift', 'eye-safety'],
    refs: ['siphotonics-lidar', 'spie-concepts'],
    rubric: [['explains programmable phase gradient steering with no moving parts', 'lists at least three real barriers: loss/power, sub-wavelength spacing/sidelobes, thermal calibration, aperture/manufacturing'], ['treats OPA as a solved drop-in scanner', 'ignores efficiency and thermal phase calibration']],
    tags: ['opa', 'photonics', 'scanning'],
  }),
  c({
    id: 'scanning-flash', family: 'scanning-architectures', step: 5, level: 2,
    title: 'Why does a flash LiDAR struggle with long range despite no moving parts?',
    problem: 'A flash sensor illuminates the whole scene like a camera flash—simple and solid-state—but its range is modest.',
    question: 'Explain the flash architecture and why energy per pixel limits range.',
    answer: `A **flash LiDAR** spreads one laser pulse (or a few) over the entire field of view and captures the returning light on a 2D detector array (SPAD or APD array with per-pixel TDCs), giving a full range image per pulse without scanning.
The key limit is energy: total pulse energy is fixed by eye safety and laser power, so spreading it over, say, 0.1 M pixels leaves very little per pixel. A scanning or ROI sensor can dwell on a small region and put orders of magnitude more photons on it. Consequently flash LiDAR typically has short-to-medium range and/or coarse angular resolution, while wide FoV is its strength. High-power illumination, large apertures, and fast, sensitive arrays are costly. Flash fits short-range robots, in-cabin, or cost-sensitive near-field automotive roles better than 250 m highway detection.`,
    terms: ['flash-lidar', 'pulse-energy', 'field-of-view', 'angular-resolution', 'spad', 'receiver-aperture'],
    refs: ['spie-concepts', 'spad-sipm-review'],
    rubric: [['describes whole-FoV illumination onto a 2D detector array without scanning', 'explains energy-per-pixel limit from fixed pulse energy spread over many pixels'], ['says flash has long range because it has no moving parts', 'ignores energy dilution across pixels']],
    tags: ['flash', 'scanning', 'energy'],
  }),
  c({
    id: 'scanning-hybrid-roi', family: 'scanning-architectures', step: 6, level: 3,
    title: 'What does ROI or hybrid scanning buy for long-range highway perception?',
    problem: 'A highway LiDAR must see a small car at 250 m straight ahead but also cover a wide field around the vehicle.',
    question: 'Explain hybrid/ROI scanning and why it is attractive for long-range ADAS.',
    answer: `A **hybrid scanner** combines a coarse wide-FoV mechanism (e.g. a spinning or MEMS mirror covering a sector) with a solid-state or electronic sweep/array in the other axis, or uses multiple subsystems for near and far fields. **ROI scanning** concentrates laser dwell time or channel count on regions that matter—typically a narrow forward cone for long-range highway detection—while sampling the periphery more sparsely at short range.
The benefit is effective range without paying the full point rate of uniformly high resolution across 120°: a far target gets more pulses and better angular sampling. Trade-offs: ROI patterns can miss objects outside the assumed region, demanding robust attention logic and validation; complexity multiplies calibration and synchronisation; and asymmetric resolution complicates representation to detectors.`,
    terms: ['hybrid-scanning', 'roi-scanning', 'field-of-view', 'angular-resolution', 'point-rate', 'frame-rate'],
    refs: ['spie-concepts', 'innoviz-l3'],
    rubric: [['explains combining wide-FoV coarse scan with dense forward/high-interest region', 'relates dwell time/point allocation to long-range detection and names validation/asymmetry risks'], ['claims ROI means the sensor ignores the rest of the FoV', 'treats hybrid scanning as just a marketing term with no allocation trade-off']],
    tags: ['roi', 'hybrid', 'long-range'],
  }),
  c({
    id: 'scanning-point-rate', family: 'scanning-architectures', step: 7, level: 2, type: 'calculation',
    title: 'Compute the point rate of a 128-channel LiDAR.',
    problem: 'A datasheet lists 128 channels, 20 kHz firing, one return per pulse, and 25% effective scan duty across the FoV.',
    question: 'What is the sustained point rate and how many points are in one 10 Hz frame?',
    answer: `Point rate $= N_{ch} \\times f_{PRF} \\times \\text{returns} \\times \\eta_{scan} = 128\\times20{,}000\\times1\\times0.25 = 640{,}000$ points/s. At 10 Hz frame rate, each frame holds $640{,}000/10 = 64{,}000$ points.
Sanity check against FoV: a 120°×25° FoV has about $3{,}000\\,\\text{deg}^2$; 64k points gives only ~21 points/deg², i.e. roughly 0.22° average spacing—not 0.1°×0.1° uniformly. ROI or uneven channel distribution concentrates points forward. Always separate **peak firing rate** from **sustained point rate** and **per-frame point count** when comparing datasheets; returns per pulse and duty losses matter.`,
    terms: ['point-rate', 'frame-rate', 'pulse-repetition-frequency', 'field-of-view', 'angular-resolution', 'multi-echo'],
    refs: ['spie-concepts'], formula: 'N_{pts/s}=N_{ch}\\,f_{PRF}\\,n_{ret}\\,\\eta_{scan}',
    rubric: [['computes 640k points/s and 64k points per 10 Hz frame', 'checks against FoV resolution and distinguishes peak firing from sustained rate'], ['multiplies by duty as a gain or ignores it', 'confuses points/s with frame rate']],
    tags: ['point-rate', 'calculation', 'scanning'],
  }),
  c({
    id: 'scanning-design-robotaxi', family: 'scanning-architectures', step: 8, level: 4, type: 'design',
    title: 'Choose a scanning architecture for a cost-sensitive urban robotaxi.',
    problem: 'A robotaxi fleet needs 360° near-field coverage for dense urban driving, 360° robustness for redundancy, and a BOM target below premium long-range highway sensors.',
    question: 'Propose an architecture (or suite) and defend its reliability, coverage, and cost trade-offs.',
    answer: `An urban robotaxi needs a 360° safety cage and dense near/mid-field geometry more than 250 m straight-ahead range, since speeds are lower and pedestrians/cyclists are close. A reasonable baseline is **multiple mid-range solid-state or hybrid LiDARs** positioned front, sides, and rear (or one or two spinning units plus short-range flash/ROI units), giving overlapping FoV and angular diversity without expensive 1550 nm long-range optics.
Rationale: solid-state/MEMS or flash units reduce moving parts and cost; multiple units provide redundancy and reduce occlusion by the vehicle body; overlapping coverage allows triangulation and blockage cross-checks. Trade-offs: more calibration (multi-LiDAR extrinsics), more compute/IO, and assembly/thermal complexity; spinning units simplify 360° coverage and are mature but have moving parts and a blind disc. Avoid betting on unproven OPA at production cost. Validate with fault-injection (block one sensor), field-of-view studies, and cost modelling.`,
    promptFigure: 'fig-scanning-architectures',
    terms: ['scanning', 'mechanical-spinning', 'mems-mirror', 'flash-lidar', 'field-of-view', 'redundancy', 'extrinsic-calibration'],
    refs: ['spie-concepts', 'innoviz-l3', 'phm-failure'],
    rubric: [['matches architecture to urban 360° dense coverage rather than 250 m highway range', 'weighs reliability (moving parts), redundancy/occlusion, calibration burden, and cost with validation ideas'], ['copies a 1550 nm highway unit onto a cost-sensitive urban fleet with no cost discussion', 'ignores multi-sensor calibration or blockage/fault requirements']],
    tags: ['design', 'robotaxi', 'scanning', 'architecture'], artifact: 'design', scope: 'vehicle',
  }),
];
