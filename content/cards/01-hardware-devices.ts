import { c } from './helpers';

/** Phase 2–3: emitters (6) and detectors/electronics (10). 16 cards. */
export const hardwareDeviceCards = [
  // ── emitters (6) ────────────────────────────────────────────────────────
  c({
    id: 'emit-requirements', family: 'emitters', step: 1, level: 1,
    title: 'What must a LiDAR emitter deliver beyond wavelength?',
    problem: 'Choosing an emitter from a wavelength alone ignores the pulse, beam, thermal, and reliability requirements that make a LiDAR work.',
    question: 'List the key performance requirements an automotive LiDAR emitter must satisfy.',
    answer: `Beyond wavelength, the emitter must deliver: (1) **pulse energy and peak power** high enough for the link budget, with pulse widths from a few nanoseconds (or sub-ns) to tens of nanoseconds; (2) **beam quality/divergence** that matches the transmit optics and supports the angular resolution; (3) **high pulse repetition frequency** and fast rise/fall times for point rate and timing precision; (4) **efficiency and thermal handling**—wall-plug efficiency determines heat and package size, and wavelength/energy drift with temperature affects range and filter alignment; (5) **reliability and lifetime** across temperature, vibration, and many billions of pulses; (6) **eye safety** under IEC 60825-1; and (7) **cost and supply at automotive volume**. The emitter also constrains detector choice and interference/eye-safety strategy.`,
    terms: ['laser', 'pulse-energy', 'peak-power', 'beam-divergence', 'pulse-repetition-frequency', 'eye-safety', 'thermal-drift'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['lists at least pulse energy/power, beam quality, PRF, efficiency/thermal, reliability, eye safety, and cost', 'connects emitter requirements to system-level range, resolution, or safety'], ['mentions only wavelength or power', 'ignores thermal or lifetime constraints']],
    tags: ['emitters', 'requirements', 'hardware'],
  }),
  c({
    id: 'emit-eel-vcsel', family: 'emitters', step: 2, level: 2, type: 'contrast',
    title: 'Edge-emitting laser or VCSEL: which fits which LiDAR?',
    problem: 'One team proposes a single high-power edge emitter; another proposes a VCSEL array. Both claim 905 nm and automotive grade.',
    question: 'Compare EELs and VCSELs on beam shape, power scaling, array integration, and reliability.',
    answer: `**Edge-emitting lasers (EELs)** emit from a cleaved facet: high single-emitter power (tens of watts peak), oval/astigmatic beam needing fast-axis collimation, mature and relatively low cost, but testing/cleaving and catastrophic optical damage at high power are concerns. They suit single-channel or small-array long-range 905 nm designs.
**VCSELs** emit perpendicular to the wafer: circular, low-divergence beams, easy 2D arrays and wafer-level test, excellent reliability and low cost per emitter, and wavelength stability. But single-emitter power is lower, so long range uses many emitters/multi-junction VCSELs or larger arrays. Thermal density and array yield matter. VCSELs are attractive for solid-state/flash, short/medium range, and addressable array scanning; EELs or fiber lasers remain strong for high pulse-energy long-range.`,
    terms: ['edge-emitting-laser', 'vcsel', 'pulse-energy', 'beam-divergence', 'thermal-drift', 'laser'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['contrasts EEL high single-emitter power/elliptical beam with VCSEL circular beam/arrays/wafer test', 'links each to suitable LiDAR architecture and notes VCSEL power scaling via arrays'], ['claims VCSELs have higher single-emitter power than EELs', 'ignores beam shape or array integration']],
    tags: ['eel', 'vcsel', 'comparison'],
  }),
  c({
    id: 'emit-fiber-1550', family: 'emitters', step: 3, level: 3,
    title: 'Why do 1550 nm systems often use fiber lasers or amplifiers, and what does that cost?',
    problem: 'A 1550 nm design needs high pulse energy and excellent beam quality, but direct 1550 nm diode lasers are relatively low power.',
    question: 'Explain the role of fiber lasers/amplifiers at 1550 nm and the associated system costs.',
    answer: `At 1550 nm, erbium-doped fiber amplifiers (EDFA) and fiber lasers (often seeded by a semiconductor laser and amplified in fiber) provide high pulse energy with near-diffraction-limited beam quality and stable wavelength. Fiber gain media have large surface-to-volume ratio, good thermal handling, and can be spliced into robust all-fiber paths, which suits master-oscillator power-amplifier (MOPA) architectures for long-range eye-safer LiDAR.
Costs: fiber components (isolators, combiners, EDFAs), high-speed modulators/seed lasers, and 1550 nm optics are more expensive than 905 nm silicon/EEL equivalents; pulse energy is limited by nonlinear effects (stimulated Brillouin scattering, self-phase modulation) and fiber damage; acousto-optic or electro-optic modulators add size/power; and alignment/packaging must survive automotive vibration and temperature. Detector choice also shifts to InGaAs/Ge or upconversion, adding cost and noise.`,
    terms: ['fiber-laser', '1550-nm', 'pulse-energy', 'beam-divergence', 'laser', 'eye-safety'],
    refs: ['lidar-review', 'spie-concepts', 'siphotonics-lidar'],
    rubric: [['describes seed + fiber amplifier/laser for high-energy good-beam 1550 nm pulses', 'names cost/complexity and nonlinear or modulator limits'], ['says 1550 nm emitters are just scaled 905 nm diodes', 'ignores nonlinear limits or receiver material change']],
    tags: ['fiber-laser', '1550nm', 'emitters'],
  }),
  c({
    id: 'emit-pulse-thermal', family: 'emitters', step: 4, level: 2, type: 'calculation',
    title: 'Pulse energy, PRF, and thermal load: what limits average power?',
    problem: 'A laser can deliver 10 µJ pulses at 20 kHz in a lab, but inside a sealed automotive housing it overheats.',
    question: 'Compute average optical power and heat load for 10 µJ at 20 kHz with 20% wall-plug efficiency.',
    answer: `Average optical power $P_{avg} = E_p f_{PRF} = 10\\,\\mu\\text{J}\\times20{,}000\\,\\text{Hz} = 0.2\\,\\text{W}$. At 20% electrical-to-optical efficiency, electrical input is $0.2/0.2 = 1.0\\,\\text{W}$, so about $0.8\\,\\text{W}$ becomes heat (assuming driver losses included). At 100 kHz the same pulse energy would need 1 W optical and 5 W electrical, so waste heat is 4 W—heat rises from 0.8 W to 4 W, 5×, not 4×.
Thermal limits come from laser efficiency, driver losses, thermal resistance of package/housing, ambient temperature (engine bay or roof in sun), and allowable junction temperature for wavelength stability and lifetime. High PRF and multi-return therefore force trade-offs among pulse energy, duty cycle, cooling, and size.`,
    terms: ['pulse-energy', 'pulse-repetition-frequency', 'average-power', 'duty-cycle', 'thermal-drift', 'laser'],
    refs: ['spie-concepts'], formula: 'P_{avg} = E_p\\,f_{PRF},\\qquad P_{heat} = P_{avg}\\left(\\frac{1}{\\eta}-1\\right)',
    rubric: [['computes 0.2 W average optical power and about 0.8 W waste heat at 20% efficiency, then 1 W optical/5 W electrical/4 W heat (5×) at 100 kHz', 'explains thermal resistance/ambient limits and PRF–pulse-energy trade-off'], ['multiplies pulse energy by pulse width instead of PRF', 'ignores efficiency or treats heat as negligible']],
    tags: ['thermal', 'calculation', 'emitters'],
  }),
  c({
    id: 'emit-beam-quality', family: 'emitters', step: 5, level: 3,
    title: 'Why does beam quality matter more for long range than raw laser power?',
    problem: 'A multimode laser with higher raw power can put less usable energy on a 200 m target than a lower-power diffraction-limited source.',
    question: 'Explain beam quality (M², etendue) and why it limits how tightly a high-power beam can be collimated.',
    answer: `Beam quality describes how close a beam is to the diffraction limit, often via $M^2$ (1 for ideal TEM₀₀; larger for multimode). A high-$M^2$ beam has larger beam parameter product (waist × divergence), so it cannot be both narrow at the aperture and low-divergence far away: optics that try to collimate it produce a large, fast-diverging spot, and much energy misses a small target or falls outside the receiver’s instantaneous FoV.
By contrast, a diffraction-limited beam can be expanded to a large collimated aperture and still stay narrow at range, putting energy on a small target. This is why fiber lasers and good spatial-mode diodes are valued for long-range LiDAR, why VCSEL arrays need lenslet/beam combining, and why simply adding raw power to a poor beam can increase eye-safety hazard and thermal load without improving range.`,
    terms: ['beam-divergence', 'collimation', 'etendue', 'beam-footprint', 'fiber-laser', 'pulse-energy', 'eye-safety'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['explains M²/beam parameter product and inability to collimate high-order modes into a narrow long-range spot', 'connects beam quality to energy on target and receiver FoV match'], ['equates raw power with irradiance at range', 'ignores mode quality and aperture expansion']],
    tags: ['beam-quality', 'optics', 'emitters'],
  }),
  c({
    id: 'emit-diagnosis', family: 'emitters', step: 6, level: 3, type: 'diagnostic',
    title: 'Range drops on all channels while detector noise is normal. What emitter evidence do you request?',
    problem: 'A field unit loses about 35% range uniformly across all rings. Detector dark-count and readout tests pass, and optics look clean.',
    question: 'What emitter-side measurements would you request, and what failure mechanisms would you test for?',
    answer: `Request: laser pulse energy and pulse shape (photodiode + oscilloscope) versus temperature and PRF; average power and driver current/voltage; emission spectrum/wavelength drift (filter alignment matters); beam profile/focus; duty-cycle and trigger timing; thermal telemetry (case, laser submount, ambient); and lifetime counters. If multiple units fail similarly, compare production lots and operating conditions.
Candidate mechanisms: **thermal rollover/drift**—efficiency drops or wavelength shifts out of the filter passband when hot; **driver degradation** reducing current or slowing edges; **fiber/optical coupling misalignment** from vibration or thermal expansion; **pulse broadening** lowering peak power; **window/cover contamination** (check separately with transmission measurement); or laser ageing/COD. A uniform, temperature-correlated loss points to emitter/thermal or optical train rather than per-channel detectors.`,
    promptFigure: 'fig-emitter-families',
    terms: ['laser', 'pulse-energy', 'thermal-drift', 'average-power', 'range-accuracy', 'signal-to-noise-ratio'],
    refs: ['phm-failure', 'spie-concepts'],
    rubric: [['requests pulse energy/shape, wavelength, thermal telemetry, and driver evidence across temperature', 'separates emitter/thermal/coupling causes from detector noise and proposes a discriminating test'], ['replaces the detector because range is low', 'adjusts software thresholds without checking optical power']],
    tags: ['diagnostic', 'emitters', 'thermal'],
  }),

  // ── detectors-electronics (10) ──────────────────────────────────────────
  c({
    id: 'det-receiver-job', family: 'detectors-electronics', step: 1, level: 1,
    title: 'What must the receiver front end do with a returning pulse?',
    problem: 'A return may contain a handful of photons at 200 m or saturate a receiver at 5 m, and it arrives on top of sunlight and noise.',
    question: 'List the functions of the receiver chain from optics to digital timing.',
    answer: `The receiver must: (1) collect photons with optics and focus them onto the detector; (2) convert photons to charge with useful quantum efficiency at the laser wavelength; (3) amplify or otherwise register the event (TIA for linear detectors, avalanche gain for APD, Geiger avalanche for SPAD/SiPM); (4) reject out-of-band light and manage dynamic range so weak returns are detectable while strong ones do not blind later channels; (5) preserve timing with low jitter and known delay; and (6) digitise: comparator/TDC for pulse arrival or ADC for waveform/histogram. It must do this across temperature with known gain, offset, and noise, and flag saturation/fault states.`,
    terms: ['photon', 'pin-photodiode', 'avalanche-photodiode', 'spad', 'tia', 'tdc', 'adc', 'readout-ic', 'dynamic-range'],
    refs: ['spie-concepts', 'ieice-dtof'],
    rubric: [['names collection, photon conversion/QE, gain, light rejection, dynamic range, low-jitter timing, digitisation', 'mentions the need to handle both weak and strong returns across temperature'], ['says the receiver just measures time with a photodiode', 'ignores dynamic range, noise, or timing jitter']],
    tags: ['receiver', 'detectors', 'fundamentals'],
  }),
  c({
    id: 'det-pin-apd-spad-sipm', family: 'detectors-electronics', step: 2, level: 2, type: 'contrast',
    title: 'PIN, APD, SPAD, or SiPM: how do the detector families compare?',
    problem: 'Four detector technologies all turn 905 nm light into electrical signals, but they need different circuits and fail differently.',
    question: 'Compare PIN, APD, SPAD, and SiPM on gain, linearity, noise, timing, and typical role.',
    answer: `**PIN photodiode:** gain 1, excellent linearity and low excess noise, fast, needs a low-noise TIA; good for strong returns and waveform/ADC LiDAR, weaker for single-photon sensitivity.
**APD:** internal avalanche gain ~10–100 (linear mode), fast and linear, good sensitivity; excess noise grows with gain and depends on ionisation ratio; needs bias compensation over temperature.
**SPAD:** Geiger-mode avalanche, single-photon sensitivity, digital output, picosecond timing, but binary (saturates on one photon), dead time, dark counts, afterpulsing, and crosstalk; needs quenching and TDCs/histogramming.
**SiPM:** many SPAD microcells in parallel, quasi-analogue output proportional to fired cells until saturation; high gain and fast, good timing, but limited dynamic range and correlated noise/crosstalk.`,
    terms: ['pin-photodiode', 'avalanche-photodiode', 'spad', 'sipm', 'gain', 'dark-count', 'saturation', 'tia'],
    refs: ['spie-concepts', 'spad-sipm-review'],
    rubric: [['assigns gain regimes 1, 10–100, Geiger single-photon, and parallel microcell array', 'contrasts linearity/saturation, timing, and noise/crosstalk for each'], ['describes SPAD as a linear amplifier', 'ignores dead time or saturation differences']],
    tags: ['detectors', 'comparison', 'spad'],
  }),
  c({
    id: 'det-pde-qe', family: 'detectors-electronics', step: 3, level: 2, type: 'calculation',
    title: 'Why can an 80% quantum-efficiency SPAD have only 8% photon detection efficiency?',
    problem: 'A SPAD datasheet lists 80% QE at 905 nm, yet the module’s effective sensitivity is far lower.',
    question: 'Compute PDE if QE is 80%, fill factor is 15%, and avalanche triggering probability is 70%. What else reduces it?',
    answer: `$PDE = QE \\times FF \\times P_{av} = 0.80\\times0.15\\times0.70 = 0.084$, about **8.4%**. Fill factor is the fraction of pixel area that is photosensitive; the rest holds quenching, routing, and TDC circuitry. Avalanche triggering probability is the chance a photogenerated carrier initiates a detectable avalanche, which depends on bias, wavelength, and where the photon is absorbed.
Additional losses: optical transmission of the window and microlens, and—at the histogram level—dead time/pile-up and thresholding that reject valid detections. So PDE, not QE, should enter the link budget for a SPAD array.`,
    terms: ['photon-detection-efficiency', 'quantum-efficiency', 'spad', 'dead-time', 'pile-up'],
    refs: ['spad-sipm-review', 'ieice-dtof'], formula: 'PDE = QE \\times FF \\times P_{av}',
    rubric: [['computes 8.4% and explains fill factor and avalanche triggering probability', 'distinguishes QE from PDE and names at least one additional optical/readout loss'], ['equates QE with PDE', 'ignores fill factor']],
    tags: ['pde', 'spad', 'calculation'],
  }),
  c({
    id: 'det-dark-afterpulse', family: 'detectors-electronics', step: 4, level: 3,
    title: 'How do dark counts and afterpulsing limit weak-signal performance?',
    problem: 'At long range, a histogram shows random counts even when the laser is blocked, and extra counts shortly after every strong return.',
    question: 'Explain dark counts and afterpulsing, how they appear in data, and how you would mitigate them.',
    answer: `**Dark counts** are avalanches triggered without photons—thermal generation, tunnelling, or trapping—producing a count rate that rises with temperature and bias. They fill the histogram with a roughly uniform or exponentially decaying baseline, raising the detection threshold and reducing SNR for weak far returns.
**Afterpulsing** is a spurious avalanche shortly after a real one, caused by carriers trapped during the earlier avalanche and released later. It creates a correlated cluster of counts delayed by nanoseconds to microseconds after strong returns, which can be misread as a multi-echo or close object. Mitigations: lower temperature or cooling, optimise bias and dead time/hold-off (too short increases afterpulsing, too long increases pile-up), guard-ring and process improvements, multi-pixel coincidence/voting to reject isolated dark counts, and histogram post-processing that models dead-time and afterpulse tails.`,
    promptFigure: 'fig-spad-histogram-tdc',
    terms: ['dark-count', 'afterpulsing', 'spad', 'histogram', 'dead-time', 'multi-echo'],
    refs: ['spad-sipm-review', 'ieice-dtof'],
    rubric: [['differentiates random thermal dark counts from correlated post-detection afterpulses', 'describes histogram signatures and practical mitigation/bias trade-offs'], ['treats afterpulsing as a second real target return', 'says cooling fixes pile-up and dead time too']],
    tags: ['noise', 'spad', 'afterpulsing'],
  }),
  c({
    id: 'det-spad-deadtime', family: 'detectors-electronics', step: 5, level: 3,
    title: 'Why is dead time a double-edged parameter in SPAD LiDAR?',
    problem: 'Shortening dead time improves high-flux handling, but the same change increases afterpulsing and correlated noise.',
    question: 'Explain the trade-off between dead time, pile-up, and afterpulsing.',
    answer: `After an avalanche the SPAD must be quenched and recharged before it can detect again. During **dead time** (plus any hold-off), arriving photons are missed. If dead time is long relative to photon arrival rates from a near bright target, the histogram suffers **pile-up**: early counts dominate, far returns are suppressed, and measured range biases short.
Shortening dead time reduces pile-up and increases maximum count rate, improving strong-target recovery and dynamic range. But shorter recovery means carriers trapped by the previous avalanche have less time to release before the diode is armed, so the next count is more likely to be an **afterpulse**—correlated noise that mimics extra returns. There is also a trade-off with quenching circuitry area, power, and readout bandwidth. Practical designs use multiple SPAD pixels per macro-pixel, per-pixel TDCs, or adaptive hold-off to share the flux.`,
    terms: ['dead-time', 'spad', 'pile-up', 'afterpulsing', 'dynamic-range', 'histogram'],
    refs: ['spad-sipm-review', 'ieice-dtof'],
    rubric: [['explains dead time misses photons and long dead time causes pile-up/range shortening', 'explains shorter dead time lowers pile-up but increases afterpulsing/correlated noise'], ['says shorter dead time is always better', 'confuses dead time with laser pulse width']],
    tags: ['dead-time', 'spad', 'tradeoffs'],
  }),
  c({
    id: 'det-crosstalk', family: 'detectors-electronics', step: 6, level: 2,
    title: 'How does detector crosstalk create false points, and when is it optical versus electrical?',
    problem: 'A bright return on one channel appears as small clusters of extra points on neighbouring rings and azimuths.',
    question: 'Distinguish optical and electrical crosstalk, and explain how each produces false returns near a strong target.',
    answer: `**Optical crosstalk:** a photon emitted by one SPAD during its avalanche (secondary photons) travels to a neighbouring pixel and triggers it; or stray/scattered light from a strong return spills onto nearby receiver channels. **Electrical crosstalk:** fast current/voltage transients from one channel couple capacitively or inductively into neighbouring comparators, TDCs, or detector bias lines.
In both cases a strong return (often a retroreflector) produces “extra” detections in neighbouring channels around the same time/range, appearing as haloing or blooming points around the bright target, or as correlated counts between channels. Discriminating test: mask the neighbouring channel’s optics. If extra counts remain, the coupling is electrical; if they vanish, it is optical (secondary photons/stray light). Mitigations include guard rings, trench isolation, shielding/differential readout, separate power domains, spatial filtering, and software neighbourhood/clipping filters.`,
    terms: ['crosstalk', 'spad', 'sipm', 'blooming', 'retroreflector', 'ghost'],
    refs: ['spad-sipm-review', 'crosstalk-spie', 'nchrp-748'],
    rubric: [['distinguishes secondary-photon/stray-light coupling from electrical signal coupling and gives the mask-the-neighbour test', 'links crosstalk to haloing/blooming clusters around strong returns and suggests shielding/isolation plus filter'], ['calls every extra point multipath ghosting', 'ignores physical isolation differences']],
    tags: ['crosstalk', 'detectors', 'artifacts'],
  }),
  c({
    id: 'det-saturation-dynamic-range', family: 'detectors-electronics', step: 7, level: 3,
    title: 'Why does the brightest target set receiver requirements?',
    problem: 'A receiver designed for a 10% target at 200 m clips on a retroreflective sign at 20 m, creating halo points and blind time.',
    question: 'Explain receiver saturation and why dynamic range must handle the strongest plausible return without losing weak far targets.',
    answer: `Scene returns span many orders of magnitude. A retroreflector at 20 m can return orders of magnitude more photons than a dark pedestrian at 150 m. If the detector, TIA, comparator, ADC, or SPAD dead time saturates on the strong return, effects include intensity clipping, pulse stretching (walk/range bias), optical/electrical **blooming** into neighbouring channels, dead time that blinds later far returns, and TDC/ADC overflow.
The receiver therefore needs high dynamic range—low noise floor for weak targets and graceful handling of strong ones. Techniques: multiple gain channels, logarithmic/auto-gain TIA, HDR pixels or multi-exposure, spatial attenuation, fast quenching with short dead time, dual thresholds, per-channel saturation flags, and software that down-weights clipped clusters. Requirements must be set by the brightest realistic retroreflector at the shortest range, not by average reflectivity.`,
    terms: ['saturation', 'dynamic-range', 'retroreflector', 'intensity-clipping', 'blooming', 'dead-time', 'tia'],
    refs: ['nchrp-748', 'spad-sipm-review'],
    rubric: [['explains strong near returns overload receiver and list clipping, stretching, blooming, dead time', 'derives dynamic-range requirement from brightest target vs weakest target and gives mitigation'], ['designs only for average reflectivity', 'says saturation only affects the strong target itself']],
    tags: ['saturation', 'dynamic-range', 'receiver'],
  }),
  c({
    id: 'det-tia-readout', family: 'detectors-electronics', step: 8, level: 2,
    title: 'What does the TIA do, and which noise and bandwidth terms matter?',
    problem: 'A PIN or APD delivers a small current pulse; the voltage seen by the timing comparator depends on the amplifier that follows.',
    question: 'Explain the transimpedance amplifier and the trade-offs among gain, bandwidth, and noise.',
    answer: `A **transimpedance amplifier** converts detector photocurrent into a voltage with a feedback resistor $R_f$: $V_{out} \\approx -I_{ph} R_f$ (with compensation for detector capacitance). Higher $R_f$ gives more gain and lower input-referred current noise from the feedback resistor ($i_n \\propto 1/\\sqrt{R_f}$), but reduces bandwidth because the feedback RC time constant grows, and it limits the maximum current before output swing saturates.
Key trade-offs: (1) **bandwidth** must preserve pulse rise time for low timing jitter, but wider bandwidth admits more noise; (2) **input capacitance** of a large detector interacts with $R_f$ to limit bandwidth and stability; (3) **output swing/dynamic range** limits strong-pulse handling; (4) voltage noise becomes relevant with high detector capacitance. TIA design therefore starts from pulse width, detector capacitance, and required SNR/dynamic range.`,
    terms: ['tia', 'pin-photodiode', 'avalanche-photodiode', 'signal-to-noise-ratio', 'timing-jitter', 'dynamic-range'],
    refs: ['spie-concepts', 'lidar-review'],
    rubric: [['explains current-to-voltage conversion with feedback resistor and gain–bandwidth trade-off', 'mentions detector capacitance/noise and output swing/dynamic-range limits'], ['says larger feedback resistor is always better', 'ignores bandwidth or detector capacitance']],
    tags: ['tia', 'analog', 'receiver'],
  }),
  c({
    id: 'det-spad-vs-adc', family: 'detectors-electronics', step: 9, level: 3, type: 'contrast',
    title: 'SPAD/TDC histogramming or ADC waveform capture: how do receivers differ?',
    problem: 'One LiDAR architecture streams full return waveforms; another uses SPAD arrays with per-pixel time-to-digital converters and histograms.',
    question: 'Compare ADC waveform-capture and SPAD/TDC histogram receivers on information, sensitivity, and complexity.',
    answer: `**ADC/waveform receivers** use a linear detector (PIN/APD) and a high-speed ADC to sample the full return waveform. They preserve pulse shape and multiple echoes, are highly linear, and can resolve overlapping returns, but need high sample rates, large data bandwidth, and low-noise analogue chains; weak-signal sensitivity is limited by detector/readout noise rather than single-photon statistics.
**SPAD/TDC histogram receivers** detect single photons and accumulate time-correlated counts. They offer extreme sensitivity and digital, scalable array integration with CMOS, but produce binary/counting output with dead time, pile-up, dark counts, afterpulsing, and crosstalk; full-waveform amplitude is lost or approximated by counts. Histogram memory and processing are substantial, but on-chip accumulation shrinks data rates. Choice depends on range/reflectivity targets, multi-echo needs, and CMOS cost.`,
    terms: ['adc', 'spad', 'tdc', 'histogram', 'multi-echo', 'pin-photodiode', 'avalanche-photodiode', 'readout-ic', 'soc'],
    refs: ['ieice-dtof', 'spad-sipm-review', 'lidar-review'],
    rubric: [['contrasts linear full-waveform capture with single-photon histogram accumulation', 'links each to sensitivity, multi-echo/linearity, data rate, and noise artifacts'], ['says SPAD receivers give exact waveform amplitude', 'thinks ADC receivers are strictly more sensitive']],
    tags: ['receiver', 'adc', 'spad', 'comparison'],
  }),
  c({
    id: 'det-readout-triage', family: 'detectors-electronics', step: 10, level: 3, type: 'diagnostic',
    title: 'Extra returns always appear about one microsecond after strong detections. What is happening?',
    problem: 'A SPAD array log shows clusters of detections roughly 1 µs after every bright retroreflector return while the laser is firing; with the laser shuttered, no events appear.',
    question: 'Identify the likely mechanism and the experiments that separate afterpulsing, crosstalk, and pile-up.',
    answer: `A fixed ~1 µs delay after a strong detection strongly suggests a detector/readout correlated-noise mechanism rather than a real target: **afterpulsing** (trapped carriers released with a characteristic lifetime) or a digital/readout artifact (e.g. histogram bin wrap, TDC re-arm, or multiplexed channel bleed). Multipath would track scene geometry and laser pulses, and would disappear when the scene changes, not follow detector events with a fixed delay. **Pile-up** is different: at high photon flux, earlier arrivals bias occupancy/timing and mask or distort later returns (shortened apparent range/missed echoes), but it does not create an isolated cluster 1 µs after each individual detection.
Experiments: (1) with the laser firing, vary return intensity/rate with neutral-density attenuation and controlled targets—afterpulsing scales with prior avalanche rate and shows a decaying tail; (2) mask neighbouring pixels and compare optical vs electrical crosstalk; (3) vary dead time/hold-off and temperature—afterpulsing decreases with longer hold-off and lower temperature; (4) vary flux/reflection to test pile-up (histogram bias/occupancy distortion) and change histogram binning/clock to rule out digital aliasing. Also check whether the delay corresponds to a fixed TDC offset or readout slot.`,
    promptFigure: 'fig-spad-histogram-tdc',
    terms: ['afterpulsing', 'crosstalk', 'dead-time', 'spad', 'tdc', 'histogram'],
    refs: ['spad-sipm-review', 'ieice-dtof', 'phm-failure'],
    rubric: [['identifies correlated post-detection mechanism (afterpulsing/readout) over scene multipath', 'proposes tests varying input rate, masking neighbours, hold-off/temperature, and clock/binning'], ['declares it a multipath ghost from the scene', 'ignores the fixed relationship to strong detections only']],
    tags: ['diagnostic', 'spad', 'afterpulsing'],
  }),
];
