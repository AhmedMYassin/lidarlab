import { lab } from './labs-helpers';

/** Labs part A: 15 labs across photon-to-point → detection. */
export const labsPartA = [
  lab({
    id: 'lab-photon-energy-chain',
    family: 'photon-to-point',
    kind: 'calculation',
    level: 2,
    title: 'Follow the photons: from a 1 µJ pulse to detected returns at 60 m',
    scenario:
      'A 905 nm LiDAR emits 1 µJ in a 2 mrad (full-angle) pulse. A pedestrian-sized target at 60 m is roughly Lambertian with 10% diffuse reflectivity and is larger than the beam footprint. The receiver has a 30 mm aperture, 10% photon detection efficiency and 5% round-trip optical/atmospheric transmission loss. The team claims “we get plenty of photons back, so range should be easy”.',
    prompt:
      'Compute the photon energy at 905 nm, photons per pulse, time of flight, footprint size at 60 m, collected signal photons and detected photons. State every assumption and say which loss term you would attack first.',
    hints: [
      'Photon energy is hc/λ; 1 eV ≈ 1.602 × 10⁻¹⁹ J and hc ≈ 1240 eV·nm.',
      'For a Lambertian target larger than the footprint, the fraction collected is roughly ρ × A_r / (π R²), before transmission losses.',
      'Time of flight is round-trip: 2R/c.',
    ],
    modelAnswer: `**1. Photon energy.** $E_{ph}=hc/\\lambda=(6.626\\times10^{-34})(2.998\\times10^{8})/(905\\times10^{-9})\\approx2.195\\times10^{-19}\\,\\text{J}\\approx1.37\\,\\text{eV}$. At 1550 nm the same pulse holds ~1.7× more photons (1.28 × 10⁻¹⁹ J each).
**2. Photons per pulse.** $N_0=E_p/E_{ph}=10^{-6}/2.195\\times10^{-19}\\approx4.56\\times10^{12}$ photons.
**3. Time of flight.** $t=2R/c=120/(2.998\\times10^{8})=400\\,\\text{ns}$. A 1 ns timing error is 15 cm of range, so 400 ns is measurable with ~100 ps-class TDCs.
**4. Footprint.** Full-angle divergence 2 mrad at 60 m gives diameter ≈ 0.12 m, radius 0.06 m, area ≈ π(0.06)² ≈ 0.0113 m² (113 cm²). The pedestrian is larger, so the beam is fully intercepted; for sub-footprint debris, multiply the return by $\\min(1, A_{target}/A_{spot})$.
**5. Collected signal photons.** For a Lambertian target larger than the footprint, the fraction of reflected energy reaching the receiver is $$\\eta_{geo}\\approx\\frac{\\rho\\,A_r}{\\pi R^2}=\\frac{0.10\\times\\pi(0.015)^2}{\\pi(60)^2}=\\frac{0.10\\times7.07\\times10^{-4}}{1.131\\times10^{4}}\\approx6.25\\times10^{-9}.$$ The scenario states a **5% loss**, so the round-trip transmission is $0.95$, not $0.05$: $N_{rx}=4.56\\times10^{12}\\times6.25\\times10^{-9}\\times0.95\\approx2.7\\times10^{4}$ photons, about 5.9 × 10⁻¹⁵ J. At PDE 10% that is roughly **2.7 × 10³ detected photons per pulse** (assuming no saturation/dead-time loss and the whole return falls inside the detector gate). Caveat: a single SPAD with a ~20 ns dead time can register at most one detection per dead-time interval, so it cannot output 2.7 × 10³ counts from a 5 ns pulse; the number is the incident photon budget, realised by a SiPM/macro-pixel array with many microcells in parallel, or by accumulating thousands of lower-flux pulses across many detector channels/pixels. State that receiver assumption explicitly.
**Interpretation / what to attack first.** Detection at 60 m is photon-rich per pulse, so the design margin is generous—but for a target that fills the beam the return falls as 1/R² (about 11× less at 200 m). Once the target is smaller than the footprint—say 0.1 m debris at 200 m where the spot is 0.4 m across—only ~6% of the beam is intercepted, adding another 1/R² and giving the harsh 1/R⁴ regime. Attack, in order: (1) target reflectivity and incidence (10% dark clothing is already low; wet/dirty targets lower); (2) receiver aperture and transmission (quadratic in aperture diameter); (3) beam divergence vs target size (only if the target is smaller than the footprint); (4) detector PDE; (5) weather/veiling losses. The chain to present: photons out → atmosphere → target interception → Lambertian spread → aperture capture → optics/filter → detector PDE → counts.`,
    checklist: [
      'Uses hc/λ and reports 2.195 × 10⁻¹⁹ J (about 1.37 eV)',
      'Reports ~4.56 × 10¹² photons per microjoule at 905 nm',
      'Computes round-trip time 400 ns and notes 1 ns ≈ 15 cm',
      'Derives footprint ≈ 0.12 m diameter and Lambertian collection fraction',
      'Applies the 5% loss as 0.95 transmission and arrives at roughly 2.7 × 10⁴ collected photons and ~2.7 × 10³ detected photons',
      'Identifies the 1/R² (beam-filling) vs 1/R⁴ (underfilled small-target) regimes and the dominant loss terms',
    ],
    terms: ['photon', 'pulse-energy', 'wavelength', 'time-of-flight', 'beam-footprint', 'beam-divergence', 'receiver-aperture', 'link-budget', 'quantum-efficiency', 'photon-detection-efficiency', 'reflectivity'],
    refs: ['lidar-review', 'spie-concepts'],
    figures: ['fig-photon-to-point', 'fig-range-equation'],
    tags: ['calculation', 'photon-budget', 'fundamentals'],
    rubric: [
      ['Computes photon energy ≈ 2.2 × 10⁻¹⁹ J, photons/pulse ≈ 4.6 × 10¹², ToF 400 ns, footprint ≈ 0.12 m, Lambertian collection ≈ ρA/(πR²), and a detected-count estimate with explicit assumptions', 'Explains R⁴ range scaling and ranks loss terms rather than declaring “plenty of photons”'],
      ['Drops the factor of 1/2 in time of flight or confuses round-trip with one-way', 'Treats return fraction as constant with range or ignores target area vs footprint'],
    ],
  }),

  lab({
    id: 'lab-link-budget-snr',
    family: 'optics-link-budget',
    kind: 'calculation',
    level: 3,
    title: 'Link-budget triage: can a 10% target be seen at 200 m in daylight?',
    scenario:
      'A 905 nm pulsed LiDAR uses 0.8 µJ, 5 ns pulses, a 30 mm receiver aperture, a 10 nm bandpass filter, total optical/atmospheric round-trip transmission 0.8, and a receiver with 1 mrad × 1 mrad instantaneous field of view (1 × 10⁻⁶ sr). Daylight spectral irradiance at 905 nm is about 0.8 W/m²/nm. The target is a 10% Lambertian surface at 200 m that fills the beam footprint. The detector has 10% PDE, 5 kHz dark count rate, and roughly a factor-2 excess-noise penalty (F ≈ 2).',
    prompt:
      'Build the received-signal and background-power budget, convert both to photons per pulse, compute the photon-limited and detected SNR, and decide whether a 10σ detection is credible for a single pulse and for a 20-pulse dwell. Show how range changes the answer.',
    hints: [
      'Received energy = E_p × ρ × A_r/(πR²) × T_rt. Peak signal power ≈ energy / pulse width.',
      'Background power = E_sun × (ρ/π) × Δλ × A_r × Ω_FoV × T_optics: use the target’s reflected radiance L_b = E_sun(ρ/π), not solar irradiance directly, and Ω = 1 × 10⁻⁶ sr.',
      'Photon-counting SNR ≈ N_s/√(N_s + N_b); apply PDE and excess noise honestly, and remember stacking N pulses improves SNR by √N.',
    ],
    modelAnswer: `**Signal.** With $A_r=\\pi(0.015)^2=7.07\\times10^{-4}\\,\\text{m}^2$: $$E_{rx}=0.8\\times10^{-6}\\times\\frac{0.10\\times7.07\\times10^{-4}}{\\pi(200)^2}\\times0.8\\approx3.6\\times10^{-16}\\,\\text{J}.$$ Photons at 905 nm: $N_s=3.6\\times10^{-16}/2.195\\times10^{-19}\\approx1640$ photons per pulse. Averaged over the 5 ns pulse, peak received power is only about $3.6\\times10^{-16}/5\\times10^{-9}\\approx72\\,\\text{nW}$—photon counting, not power detection.
**Background.** Use reflected target radiance, not solar irradiance directly: $L_b=E_{sun}\\rho/\\pi=(0.8\\times10\\,\\text{W/m}^2)\\times(0.10/\\pi)\\approx0.255\\,\\text{W/m}^2/\\text{sr}$. Then $P_b=L_b\\,A_r\\,\\Omega\\,T=0.255\\times7.07\\times10^{-4}\\times1\\times10^{-6}\\times0.8\\approx1.44\\times10^{-10}\\,\\text{W}$ (equivalently $P_b=E_{sun}\\times(\\rho/\\pi)\\times\\Delta\\lambda\\times A_r\\times\\Omega\\times T$). Over 5 ns that is $N_b=P_b\\tau/E_{ph}\\approx1.44\\times10^{-10}\\times5\\times10^{-9}/2.195\\times10^{-19}\\approx3.3$ background photons per pulse (about 0.2% of the signal).
**Ideal photon-limited SNR.** $\\text{SNR}_{ideal}=1640/\\sqrt{1640+3.3}\\approx40.5$ (32 dB). This assumes every photon is detected and counted with Poisson statistics.
**Realistic detector.** With PDE 10%: $N_s'=164$, $N_b'=0.33$. Dark counts over 5 ns are 5000 × 5 × 10⁻⁹ ≈ 2.5 × 10⁻⁵, negligible per pulse (but they matter when integrating long windows). Ideal binary counting gives $164/\\sqrt{164.3}\\approx12.8$ (22 dB); with excess noise F ≈ 2 it falls to $164/\\sqrt{2\\times164.3}\\approx9.1$ (19 dB). A single pulse against a 10σ threshold is therefore **marginal / not credible**; 20-pulse accumulation improves SNR by √20 ≈ 4.5× to about **41** (with F = 2) or 57 (ideal), which is credible if the target stays within the beam and the dwell fits the scan budget (20 pulses at 1 MHz = 20 µs, during which a 36 m/s vehicle moves 0.7 m).
**Range sensitivity.** For a target that fills the 0.2 m beam footprint at 200 m, received photons scale as R⁻²: moving to 400 m cuts them 4× to ~410 photons, so single-pulse SNR falls to ~4.5 (F = 2) and 20-pulse SNR to ~20—before rain/fog, dirty windows or lower-reflectivity paint. If instead the target is smaller than the footprint, beam dilution adds a second 1/R² factor (overall R⁻⁴) and 400 m becomes far harder without more aperture/energy/stacking or a tighter beam. At 100 m the resolved-target signal rises 4×.
**Design levers, ranked by budget.** (1) Increase aperture (signal ∝ D²), with etendue/size/thermal trade-offs; (2) narrow the spectral filter (background ∝ Δλ) and keep iFoV small; (3) raise pulse energy within eye-safety limits or lengthen integration/stacking; (4) increase PDE (single-photon detector array); (5) reduce excess noise; (6) reduce divergence/ROI steering to keep energy on the target. Report the result as SNR at a stated range, reflectivity, background, and probability of detection—never as a bare range number.`,
    checklist: [
      'Computes received energy ≈ 3.6 × 10⁻¹⁶ J and ~1640 signal photons per pulse',
      'Computes reflected-radiance background with 1 × 10⁻⁶ sr and 0.8 transmission: ≈0.14 nW, ~3.3 background photons per pulse',
      'Reports ideal SNR ≈ 40, then applies PDE (and excess noise) to get single-pulse SNR ≈ 9–13',
      'Concludes a single pulse is marginal at 10σ and shows √N gain for 20 pulses (with dwell/motion caveat)',
      'Distinguishes R⁻² (resolved target) from R⁻⁴ (underfilled target) scaling and gives budget-ranked levers with trade-offs',
    ],
    terms: ['link-budget', 'signal-to-noise-ratio', 'pulse-energy', 'receiver-aperture', 'optical-filter', 'background-light', 'photon-noise', 'photon-detection-efficiency'],
    refs: ['spie-concepts', 'lidar-review', 'ieice-dtof'],
    figures: ['fig-range-equation', 'fig-photon-to-point'],
    promptFigure: 'fig-range-equation',
    tags: ['calculation', 'link-budget', 'snr'],
    rubric: [
      ['Builds signal and background power/photon budgets from stated assumptions, computes ideal and detector-limited SNR, and concludes single-pulse vs stacked detectability from the 10σ requirement', 'Shows R⁴ scaling and ranks aperture, filter/iFoV, pulse energy/stacking, and PDE levers'],
      ['Adds signal and background powers directly instead of treating shot noise', 'Ignores PDE or excess noise, uses irradiance as radiance with 4×10⁻⁶ sr, or treats 20-pulse averaging as improving range by 20× in power'],
    ],
  }),

  lab({
    id: 'lab-ranging-ambiguity-precision',
    family: 'ranging-principles',
    kind: 'calculation',
    level: 3,
    title: 'Decode a 220 m target: PRF ambiguity, dual-PRF, and TDC precision',
    scenario:
      'A pulsed dToF LiDAR switches between two pulse repetition frequencies, 1.0 MHz and 0.8 MHz, to extend its unambiguous range. It reports apparent ranges of 70.1 m at 1.0 MHz and 32.6 m at 0.8 MHz. Its TDC has 50 ps bins and the receiver chain adds ~100 ps RMS timing jitter. The pulse has a ~2 ns rise time, and a fixed leading-edge threshold detects returns from targets spanning a 10:1 reflectivity range.',
    prompt:
      'Compute the unambiguous range of each PRF, reconstruct the true range, calculate range quantization and jitter, and explain how leading-edge detection contributes walk error. Why must the two PRFs be coprime/staggered?',
    hints: [
      'Unambiguous range for a simple pulse train is c/(2·PRF); a return beyond that folds modulo R_u.',
      'Range coefficient: 1 ns round trip ≈ 15 cm; use the Chinese remainder idea on the two candidate sets.',
      'Quantization error is uniform within ±bin/2; jitter and quantization add in variance; walk error comes from threshold crossing on a varying-amplitude leading edge.',
    ],
    modelAnswer: `**Unambiguous range.** $R_u=c/(2\\,\\text{PRF})$: for 1.0 MHz, $R_{u1}=2.998\\times10^8/(2\\times10^6)\\approx149.9\\,\\text{m}$; for 0.8 MHz, $R_{u2}\\approx187.4\\,\\text{m}$.
**Resolve the fold.** The measured 70.1 m and 32.6 m are aliases. Candidate ranges for PRF1 are 70.1 + k·149.9 = 70.1, 220.0, 369.9, …; for PRF2 they are 32.6 + m·187.4 = 32.6, 220.0, 407.4, …. The common candidate is **220.0 m**. The combined unambiguous range is lcm(149.9, 187.4) ≈ **750 m**. Using 1.0 and 0.8 MHz works because the ratio 5:4 is coprime (staggered pulses); if the second PRF were 0.5 MHz (a harmonic), both measurements would fold identically and add no ambiguity resolution. Staggered PRFs also decorrelate range ambiguity from an interfering LiDAR at one PRF.
**TDC quantization and jitter.** Bin width 50 ps → $\\Delta R_{bin}=c\\,\\Delta t/2\\approx7.5\\,\\text{mm}$. Uniform quantization standard deviation is $50/\\sqrt{12}\\approx14.4\\,\\text{ps}$ → ~2.2 mm. Jitter 100 ps RMS dominates: $\\sigma_R=3\\times10^8\\times100\\times10^{-12}/2=15\\,\\text{mm}$. Combined $\\sqrt{15^2+2.2^2}\\approx15.2\\,\\text{mm}$ RMS per return. Raw time of flight for 220 m is $2R/c=1.468\\,\\mu\\text{s}$; the unambiguous window is 1 µs and 1.25 µs respectively, so the return genuinely falls between the pulse periods.
**Walk error.** A leading-edge comparator fires when the rising pulse crosses a fixed voltage. A strong return crosses earlier than a weak one, so measured time is too small—range reads short. With ~2 ns rise time and a 10:1 amplitude span, the crossing can move by tenths of a nanosecond to >1 ns → **several centimetres to ~15 cm** of amplitude-dependent bias, much larger than the 15 mm jitter floor. Echoes from mixed pixels or retroreflectors make it worse. Fixes: constant-fraction discriminator (CFD), multi-threshold/leading-edge compensation, ADC waveform fitting over the full pulse, or calibrating threshold-crossing bias against intensity.
**Design lesson.** Quote range precision only together with calibration/walk-error bounds, and choose PRFs whose ambiguity range exceeds the maximum possible target range (or resolve with staggered PRFs and/or coarse AMCW/phase ranging). The 7.5 mm bin looks excellent; the realistic error budget is set by jitter and walk, not bin size.`,
    checklist: [
      'Computes R_u1 ≈ 150 m and R_u2 ≈ 187 m from c/(2·PRF)',
      'Reconstructs 220 m from both candidate sets and notes combined unambiguous range ~750 m',
      'Explains why coprime/staggered PRFs are required and why PRF interference/ambiguity decorrelates',
      'Converts 50 ps bin and 100 ps jitter to 7.5 mm bin, ~2.2 mm quantization σ, and 15 mm jitter σ',
      'Quantifies leading-edge walk error (tens of cm) and names CFD/waveform-fitting mitigation',
    ],
    terms: ['pulse-repetition-frequency', 'range-ambiguity', 'time-of-flight', 'tdc', 'range-precision', 'walk-error', 'timing-jitter', 'background-light'],
    refs: ['spie-concepts', 'ieice-dtof', 'lidar-review'],
    figures: ['fig-ranging-waveforms', 'fig-range-equation'],
    tags: ['calculation', 'ranging', 'ambiguity'],
    rubric: [
      ['Computes both unambiguous ranges, solves the Chinese-remainder/staggered-PRF fold to 220 m, and explains coprime PRF choice', 'Separates TDC quantization, timing jitter, and amplitude-dependent walk error with correct conversions (1 ns ≈ 15 cm)'],
      ['Assigns 220 m directly to the 1 MHz channel without acknowledging it exceeds 150 m', 'Claims bin size sets accuracy or ignores walk error'],
    ],
  }),

  lab({
    id: 'lab-spad-histogram-code',
    family: 'ranging-principles',
    kind: 'code',
    level: 3,
    title: 'Code a TCSPC/SPAD histogram peak finder and expose its failure modes',
    scenario:
      'You inherit a 128-bin SPAD histogram (1 ns bins, 19.2 m window) from a direct-ToF receiver. Signals sit on a flat background, strong targets add afterpulsing tails, and in sunlight the background count rate rises enough that early-arriving photons saturate the TDC/SPAD (pile-up). A naive argmax once produced a 0.8 m range jump when the threshold was added.',
    prompt:
      'Write a small Python simulator and peak estimator: synthesize signal + background + afterpulsing, smooth with a matched/boxcar kernel, set a CFAR-style threshold from median/MAD, and estimate range by centroid around the peak. Then test: (a) background ×5, (b) strong peak with afterpulsing tail, (c) pile-up model that suppresses late bins. Report bias and what estimator change fixes it.',
    code: {
      language: 'python',
      caption: 'Starter: synthetic SPAD histogram and a robust peak estimator',
      content: `import numpy as np

rng = np.random.default_rng(7)
BIN_S = 1e-9                 # 1 ns bin -> 0.15 m per bin
N = 128                      # 19.2 m window
C = 3e8

def simulate(true_bin=40.0, sigma_bins=0.9, n_sig=800, bg_per_bin=2.0,
             ap_frac=0.0, ap_tau_bins=4.0, pileup=False, raises=1.0):
    bins = np.arange(N)
    sig = n_sig * np.exp(-0.5 * ((bins - true_bin) / sigma_bins) ** 2)
    rate = sig + rng.poisson(bg_per_bin * raises, N)
    if ap_frac > 0:          # afterpulsing tail after the main peak
        tail = ap_frac * n_sig * np.exp(-(bins - true_bin) / ap_tau_bins) * (bins >= true_bin)
        rate = rate + rng.poisson(tail)
    if pileup:               # simplistic: early flux suppresses later bins
        surv = np.exp(-np.cumsum(rate) / 40.0)
        rate = rate * surv
    return rng.poisson(rate)

def estimate_range(counts):
    k = np.array([1, 2, 3, 2, 1], float); k /= k.sum()
    sm = np.convolve(counts, k, mode='same')
    med = np.median(sm)
    mad = np.median(np.abs(sm - med)) + 1e-6
    floor = med + 5.0 * 1.4826 * mad
    i = int(np.argmax(sm))
    if sm[i] < floor:
        return None, 0.0
    lo, hi = max(0, i - 4), min(N, i + 5)
    w = np.clip(sm[lo:hi] - floor, 0, None)
    centroid = (w * np.arange(lo, hi)).sum() / (w.sum() + 1e-9)
    return centroid * BIN_S * C / 2, sm[i] / (floor + 1e-9)

for label, kw in [('clean', {}), ('bg x5', {'raises': 5.0}),
                  ('afterpulse 20%', {'ap_frac': 0.2}),
                  ('pile-up', {'pileup': True, 'n_sig': 3000})]:
    h = simulate(**kw)
    r, snr = estimate_range(h)
    print(f'{label:16s} range={r if r is None else round(r, 2)} m  peak/floor={snr:.1f}')
`,
    },
    hints: [
      'Test the estimator against known ground truth; log range error and detection outcome for each stress case.',
      'A pure argmax is biased by afterpulsing tails and noise spikes; centroid need not be symmetric when a tail is present.',
      'Pile-up is a first-photon effect: at high flux the histogram envelope shifts earlier, so correction needs flux estimation or lower per-pulse flux/more pulses.',
    ],
    modelAnswer: `**What the starter does.** It builds a Gaussian return around bin 40 (6.0 m) on a flat background, optionally adds a Poisson afterpulsing tail after the signal and a crude pile-up survival factor that suppresses later bins, then estimates the peak. The estimator uses a 5-bin smoothing kernel, a robust threshold $\\text{median}+5\\times1.4826\\,\\text{MAD}$ (MAD = median absolute deviation), and a threshold-subtracted centroid over ±4 bins. That avoids one-bin noise spikes and gives sub-bin range when SNR is good.
**Expected behaviour on the four cases.** (1) *Clean*: recovers ≈6.0 m with high peak/floor. (2) *Background ×5*: median/MAD threshold rises automatically, but a weak return can drop below threshold (missed detection) and background spikes can cross it; at very high light levels, detector dead time/pile-up matters more than the threshold. (3) *Afterpulsing*: the delayed exponential tail pulls the centroid to a **longer** apparent range and can create a spurious second “return” behind the true target; a matched-filter peak (local maximum near the rising edge) or multi-echo model, plus afterpulsing-aware deconvolution, reduces bias. (4) *Pile-up*: early photons are preferentially detected; later bins are suppressed exponentially, so the peak shifts toward nearer range and the pulse shape distorts. With per-pulse flux kept low (attenuation/ND filter/ROI, higher PRF with lower energy) and pile-up correction $N_{true}\\approx N_{meas}/(1-N_{meas}\\tau_d)$ applied using measured flux, the bias is bounded.
**Engineering-quality answer.** A candidate should: (a) report ground-truth error and detection rate rather than only printing numbers; (b) replace the crude threshold with a CFAR/OS-CFAR or matched-filter statistic normalised by background estimate; (c) find peaks on the leading edge/half-maximum to resist tails; (d) model afterpulsing and pile-up explicitly or validate that the operating flux keeps bias under the budget; (e) clip/ignore the first few bins (window/afterpulse ring) and the last bins (wrap); (f) test with real captured histograms (dark, retroreflector, rain, sun) and per-bin flux. Sub-bin precision claims must be separated from pile-up/walk bias, which can be tens of centimetres even when the estimator is precise.`,
    checklist: [
      'Simulates signal, background, afterpulsing and pile-up separately and runs a ground-truth error check',
      'Uses a robust threshold (median/MAD or CFAR) and a smoothed matched/boxcar filter rather than raw argmax',
      'Explains afterpulsing tail bias and pile-up-induced early shift quantitatively',
      'Reports miss rate / false-alarm rate as background and flux increase, not just a single range',
      'Describes a correction or operating-point change (lower flux, multi-pulse, deconvolution, leading-edge fit)',
    ],
    terms: ['histogram', 'spad', 'afterpulsing', 'pile-up', 'dead-time', 'tdc', 'range-precision', 'cfar'],
    refs: ['ieice-dtof', 'spad-sipm-review', 'lidar-review'],
    figures: ['fig-spad-histogram', 'fig-spad-histogram-tdc'],
    promptFigure: 'fig-spad-histogram',
    tags: ['code', 'ranging', 'spad', 'signal-processing'],
    rubric: [
      ['Implements or improves a histogram simulator and estimator with robust threshold/smoothing and tests known ground truth', 'Identifies afterpulsing tail bias toward longer range, background-driven miss/false alarms, and pile-up early shift with mitigation'],
      ['Uses np.argmax on raw counts and declares success', 'Confuses dead time with afterpulsing or claims precision implies accuracy'],
    ],
  }),

  lab({
    id: 'lab-scanning-architecture-select',
    family: 'scanning-architectures',
    kind: 'design',
    level: 4,
    title: 'Pick scanning architectures for an urban robotaxi and an L3 highway car',
    scenario:
      'Programme A is a cost-sensitive driverless urban robotaxi limited to ≤50 km/h, needing 360° coverage, close-range VRU/cyclist visibility and fail-operational redundancy. Programme B is a premium L3 highway car at up to 130 km/h needing long forward range (≥200 m), fine forward resolution, cleaning and high reliability, with surround coverage for lane changes; cost is secondary to performance. Neither team can afford a bespoke sensor; both must use automotive-grade components.',
    prompt:
      'Propose a scanning architecture (or combination) for each programme, compare spinning, MEMS, galvo, OPA and flash designs against the requirements, and quantify the point-rate/dwell argument that drives your choice. State the main technical risks and validation tests.',
    hints: [
      'Dwell time trades FoV coverage against range: energy per pixel/point drops when you divide a fixed laser budget across millions of pixels.',
      'Flash illuminates the whole scene at once (short range, simple mechanics); point-scan/ROI spends dwell where it matters; spinning gives 360° but uniform density unless ROI/hybrid.',
      'Think about moving parts, window contamination/cleaning, mounting height, interference, and fail-operational coverage.',
    ],
    modelAnswer: `**Requirements first.** Robotaxi A needs ~360° × decent vertical FoV, dense near/mid-range (≤50 m), robustness to pedestrians/cyclists appearing from the side, fail-operational coverage, low BOM, cleaning, and ruggedness. Highway car B needs a forward sector densely sampled to 200–250 m, fine vertical resolution, high frame/ROI repointing, tolerant of sun/rain/blockage, high reliability, cost secondary.
**Architecture comparison.**
- **Mechanical spinning** (one or more lasers + detector per channel, rotating head/mirror): 360° naturally, mature, high point rates with many channels, long range if aperture/power sufficient; but moving parts (bearings/motor/belt), vibration/wear, height/size, encoder drift, sealing/window, and uniform angular density means far ROI does not get extra dwell. A spinning unit gives 360° at a fixed vertical FOV; resolution at 100 m+ may be marginal unless channels are dense. Convex spinning polygon mirrors are robust variants.
- **MEMS mirror**: compact, no full rotation, 2D raster over a limited FoV, cheap at volume, good for forward/ROI or short-range; limitations: small aperture/scan angle, fragile mirror, resonance/temperature sensitivity, limited FoV (~20–120°), laser-speckle/reliability, and point rate tied to mirror frequency. Not naturally 360°; needs multiple units or hybrid.
- **Galvo scanners**: larger aperture/mirror, flexible scan patterns/ROI, good for lab/industrial or forward long-range; slower/fragile/larger than MEMS, fewer moving parts than spinning but still moving.
- **Optical phased array (OPA)**: solid-state, random-access beam steering, ideal reliability and ROI; still limited by silicon-photonics efficiency/loss, sidelobes, FoV (especially 2D), number of emitters/phase shifters, thermal tuning power, and manufacturing maturity—not yet a cheap high-volume 200 m automotive solution.
- **Flash**: no scanning, whole-FoV illumination with a 2D SPAD/SiPM array; robust, cheap mechanics, great short-range/close-vehicle blind-spot coverage; range limited because energy is spread across all pixels, ambient background is collected from the full FoV, and high-resolution large SPAD arrays are costly/hot. Cannot be the sole 200 m high-res highway sensor.
- **Hybrid/ROI solid-state**: addressable zones or slow-scan forward ROI with fast surround—good compromise; complexity is in calibration and control.
**Programme A (robotaxi).** A multi-sensor suite: 4–6 compact solid-state units (MEMS or flash) covering short/mid-range at the corners/roof plus one or two 360° spinning or hybrid LiDARs for surrounding 50 m coverage; flash/short-range around the body gives cheap close-range VRU/curb coverage and redundancy. Quantitatively, 360°×40° at 0.2°×0.2° has $(360/0.2)\times(40/0.2)=1800\times200=360{,}000$ directions; at 15 Hz that is **5.4 M points/s** for uniform full-range scanning—still a high-end multi-channel budget, so split FoV (forward long-range MEMS/spinning, sides short-range solid-state) and accept lower vertical resolution for sides. Failure of any one unit must leave 360° degraded-but-safe coverage via the others.
**Programme B (highway L3).** Forward long-range **hybrid/ROI** unit (MEMS/galvo or solid-state with ROI dwell) plus side/rear solid-state units, or a forward long-range spinning unit if roof height/cleaning is acceptable. For 250 m front coverage you need ~0.1° horizontal and 0.1–0.2° vertical in the ROI; e.g. ROI 60°×20° at 0.1°×0.15° has $(60/0.1)\times(20/0.15)=600\times133\approx80{,}000$ directions; at 15 Hz that is **1.2 M points/s** if every direction were 250 m quality. That is feasible for a dedicated forward sensor but leaves little dwell margin for multi-return/waveform processing, so the practical design uses coarse full-FoV coverage plus a dense forward ROI (~1–2 M points/s) and multi-echo/waveform while reserving power for 200 m SNR. Dwell argument: 200 m needs many photons per point (see link-budget lab), so concentrating pulses in the forward ROI and using flash only for close-range side coverage is the only affordable way to get far-field SNR. Fail-operational: independent forward coverage (dual forward units or radar/camera fallback) and diverse surround sensors.
**Risks and tests.** Spinning: bearing wear, encoder/angle drift (affects registration), vibration, cleaning/window wear; MEMS: shock/mechanical life, resonance frequency shift, temperature drift, mirror contamination; OPA: sidelobes/ghost beams, phase calibration, thermal; flash: ambient background, SPAD array yield/heat, range. Test all with temperature/vibration/shock endurance, angular accuracy registration on targets, point-on-target/SNR at rated range across reflectivity/weather, window contamination/cleaning effectiveness, sun/glare and cross-LiDAR interference, field MTBF and calibration drift.`,
    checklist: [
      'States requirements for each programme before choosing (FoV, range, resolution, frame rate, redundancy, cost)',
      'Compares spinning, MEMS/galvo, OPA, flash, and hybrid/ROI with concrete strengths and failure modes',
      'Uses a point-rate/dwell argument to select a sensible multi-sensor architecture for each programme',
      'Addresses fail-operational coverage, cleaning/contamination, interference, and validation tests',
    ],
    terms: ['scanning', 'mechanical-spinning', 'mems-mirror', 'optical-phased-array', 'flash-lidar', 'roi-scanning', 'hybrid-scanning', 'field-of-view', 'point-rate', 'siphotonics'],
    refs: ['lidar-review', 'spie-concepts', 'innoviz-l3'],
    figures: ['fig-scanning-architectures', 'fig-system-architecture'],
    promptFigure: 'fig-scanning-architectures',
    tags: ['design', 'scanning', 'architecture', 'trade-study'],
    rubric: [
      ['Compares spinning, MEMS, OPA, flash and hybrid on FoV, range/dwell, moving parts, robustness, cost and maturity', 'Selects a multi-sensor architecture for robotaxi (360° short/mid + redundant) and highway L3 (forward ROI long range + surround) with a quantitative point-rate/dwell rationale'],
      ['Picks one sensor technology for everything without coverage or dwell analysis', 'Treats OPA or flash as solving 250 m long-range today without trade-offs'],
    ],
  }),

  lab({
    id: 'lab-emitter-source-select',
    family: 'emitters',
    kind: 'design',
    level: 3,
    title: 'Choose the emitter: 905 nm EEL, addressable VCSEL array, or 1550 nm fiber MOPA?',
    scenario:
      'Three sensor concepts compete for the same L3 forward unit: (X) 905 nm edge-emitting lasers with multi-junction pulse drive and a few channels; (Y) 905 nm addressable VCSEL arrays with zone illumination; (Z) 1550 nm seed laser + fiber amplifier (MOPA) with a single scanning beam. Requirements: 220 m detection on 10% targets, 10–20 Hz effective update in the forward ROI, −40 to +85 °C ambient, Class 1 eye safety, 25 W total sensor budget and a BOM target that favours X/Y. Winter spray and low sun are in the ODD.',
    prompt:
      'Compare the three emitter paths on beam quality, available pulse energy/PRF, efficiency and thermal load, wavelength stability, eye safety, and manufacturability. Recommend an emitter for a first production unit and say what measurement would make you change your mind.',
    hints: [
      'Eye safety at 905 nm is retina-limited (~a few µJ/ns-class limits), while 1550 nm is cornea/lens-absorbed, allowing higher pulse energy at the cost of detector and laser technology.',
      'EEL = high single-emitter power and good beam quality but needs fast-axis collimation and suffers thermal drift; VCSEL = circular beam, arrays/addressability, lower power per emitter; fiber MOPA = excellent beam and eye safety, lower wall-plug efficiency and higher cost.',
      'Remember the receiver: 905 nm uses silicon APD/SPAD/SiPM; 1550 nm needs InGaAs/Ge or upconversion/SPAD with different noise/PDE.',
    ],
    modelAnswer: `**What the emitter must deliver.** Wavelength in a low-solar-background window, pulse energy/peak power high enough for the 220 m link budget, controllable pulse width/rise time (ns-class), PRF and pattern flexibility for ROI/scanning, stable spectrum/temperature so narrowband filters and timing hold, wall-plug efficiency and thermal dissipation within a sealed housing, beam quality/divergence matched to the scan optics (small etendue), robustness over −40 to +85 °C and vibration, and Class 1 eye safety under single-fault conditions (IEC 60825).
**X — 905 nm EEL.** Mature, ~30–50% wall-plug efficiency, high peak power per emitter (tens to hundreds of watts pulsed, multi-junction stacks raise power/energy), good beam quality but strongly asymmetric (fast/slow axis) so it needs fast-axis collimation/cylindrical micro-lenses or fiber coupling; thermal wavelength drift (~0.25–0.35 nm/K) and mode hops require filter bandwidth/temperature control or wavelength-stabilised design; junction temperature and thermal lensing limit PRF/energy. Silicon APD/SPAD/SiPM receivers are mature and sensitive at 905 nm. Eye-safety limits per pulse are tight (retinal hazard), so multi-junction/higher pulse energy must stay Class 1 and validate fault cases.
**Y — 905 nm addressable VCSEL array.** Circular, low-divergence beam (easier optics, good coupling), high reliability (no facet damage), testable on wafer, array/zone addressability gives electronic ROI scanning with no moving parts; wall-plug efficiency high. But peak power per emitter is much lower than a high-power EEL, so achieving 220 m requires large arrays/multi-junction VCSELs and many parallel channels; addressable zones reduce duty per zone (dwell trade); large array thermal density and driver channels are challenges, and beam quality per emitter is fine but array etendue/overlap must be managed. Good for medium range / zone scanning / hybrid; less proven at long-range 220 m today.
**Z — 1550 nm fiber MOPA.** Eye-safe band permits much higher pulse energy (∼1–5+ µJ vs sub-µJ at 905 nm), lower solar background at long wavelengths, and a diffraction-limited single-mode beam (excellent divergence/ROI focusing with a small aperture or MEMS mirror), and fiber delivery makes the transceiver layout flexible. Costs: seed + Er/Yb fiber amplifier + isolator + pump lasers are expensive and sensitive to shock/thermal management; wall-plug efficiency typically ~10–15% (or less) → more heat/power; InGaAs/Ge APD or upconversion SPAD receivers have lower maturity/noise trade-offs; fibers/amplifiers have nonlinear limits (SRS/SBS), coherence/speckle and pulse shaping issues; supply chain for automotive-grade 1550 nm fiber components is less mature than 905 nm EELs.
**1550 nm trade-offs.** Lower solar background and eye-safety margin help range, but water absorbs more strongly around 1550 nm than at 905 nm; that is a real trade-off for rain, road spray, fog and wet targets, so better spray penetration must be demonstrated, not assumed. **Recommendation.** For a first production unit with a 220 m target under cost/thermal constraints, choose **X (905 nm multi-junction EEL, multi-channel)** with a silicon SPAD/SiPM/APD receiver, narrowband filtering, temperature compensation and ROI scanning—owned risk is eye-safety compliance and thermal management at high PRF, with performance validated by link budget at worst-case reflectivity/weather. Keep **Z (1550 nm MOPA)** as the premium long-range/roader or heavy-duty vehicle path where eye-safety margin and beam quality justify cost/power, and **Y (addressable VCSEL)** as the path for solid-state zone scanning/side or mid-range units, not the sole 220 m source until array power/thermal has field evidence.
**Measurements that would flip the decision.** Benchtop link-budget SNR at 220 m in rain/spray with representative 10% targets (if 905 nm X cannot achieve ≥10σ with acceptable accumulation, move to Z); eye-safety worst-case single-fault test showing 905 nm multi-junction cannot stay Class 1 at the needed energy; thermal soak at 85 °C ambient showing EEL pulse energy/wavelength drift beyond budget; BOM and reliability data for 1550 nm pumps/amplifiers reaching automotive grade; VCSEL array power/heat demonstration at 200 m. Validate emitter spectrum drift, pulse width/jitter, and lifetime (burn-in, thermal cycling) as part of sensor DVT.`,
    checklist: [
      'States emitter requirements from the link budget, scanning/ROI, environment, Class 1 eye safety and thermal budget',
      'Contrasts EEL (power/beam asymmetry/thermal drift), VCSEL (circular, arrays/addressability, lower per-emitter power), and 1550 nm MOPA (eye safety/beam quality vs cost/efficiency/receiver maturity)',
      'Makes an explicit recommendation with owned risks and a 1550 nm/VCSEL fallback path',
      'Names measurements that would change the decision and links them to validation',
    ],
    terms: ['laser', 'edge-emitting-laser', 'vcsel', 'fiber-laser', '1550-nm', '905-nm', 'eye-safety', 'pulse-energy', 'beam-divergence', 'thermal-drift'],
    refs: ['spie-concepts', 'lidar-review', 'iec-60825', 'siphotonics-lidar'],
    figures: ['fig-emitter-families', 'fig-range-equation'],
    promptFigure: 'fig-emitter-families',
    tags: ['design', 'emitters', 'trade-study'],
    rubric: [
      ['Compares 905 nm EEL, VCSEL array, and 1550 nm MOPA on beam quality, power/energy per emitter, efficiency/heat, wavelength stability, eye safety, receiver pairing and maturity', 'Gives a defensible recommendation tied to the 220 m budget and names decision-flipping measurements'],
      ['Claims VCSEL or 1550 nm is simply “better” without thermal/cost/receiver trade-offs', 'Ignores IEC 60825 eye-safety or emitter beam divergence/etendue'],
    ],
  }),

  lab({
    id: 'lab-detector-noise-budget',
    family: 'detectors-electronics',
    kind: 'calculation',
    level: 3,
    title: 'SPAD noise and count-rate budget: PDE, dead time, and per-pulse SNR',
    scenario:
      'A 905 nm SPAD macro-pixel (a SiPM-like array of microcells) has 80% quantum efficiency at 905 nm, 55% fill factor (microlens included), 75% probability that an absorbed photon triggers an avalanche, and 85% window/optics transmission. Each microcell has 20 ns dead time (passive quenching/hold-off) and 5 kHz dark count rate at 25 °C. A return pulse focuses 1,600 signal photons and 400 background photons across the macro-pixel, which contains 1,000 microcells; the flux is spread so no single microcell sees more than one photon during the 5 ns pulse. The receiver also expects up to 10⁷ incident photons per second on a single microcell in bright sun.',
    prompt:
      'Compute the photon detection efficiency, explain each factor physically, calculate observed count rate with dead time for the bright-sun flux on one microcell, estimate the fraction of counts lost, compute per-pulse SNR for the macro-pixel with and without an excess-noise factor of 2, and discuss what happens to histogram range bias as flux rises—including why a single SPAD cannot record hundreds of detections per pulse.',
    hints: [
      'PDE = QE × fill factor × avalanche-trigger probability × optical transmission (sometimes QE and trigger probability are combined).',
      'For a non-paralyzable detector, observed rate m = n/(1 + nτ); counts lost fraction = nτ/(1 + nτ).',
      'Per-pulse dark counts = DCR × pulse/gate duration; compare with signal/background photoelectrons.',
    ],
    modelAnswer: `**PDE.** $\\text{PDE}=0.80\\times0.55\\times0.75\\times0.85=0.281$, or **28%**. Each factor is physical: QE is the probability a photon creates an electron–hole pair (silicon is thinner/less absorbing at 905 nm than at visible wavelengths); fill factor is the photosensitive area fraction of the pixel (microlenses recover some); avalanche triggering probability falls when absorption happens in the neutral region or carriers miss the high-field region; optics/window transmission adds throughput loss. So even an “80% QE” SPAD detects only ~28 of every 100 arriving photons—one reason the link budget cannot assume QE alone.
**Dark counts.** Per 5 ns pulse/bin: $5000\\times5\\times10^{-9}=2.5\\times10^{-5}$ counts—negligible per bin, but at a 1 Hz-accumulation of 10⁵ bins or at high temperature it adds a background floor. At 85 °C, DCR may rise by orders of magnitude (roughly doubles every ~8–10 °C near room temperature for silicon), so thermal design and DCR monitoring matter.
**Dead time at bright-sun flux.** For a non-paralyzable SPAD, $m=n/(1+n\\tau_d)$. With $n=10^7\\,\\text{s}^{-1}$ and $\\tau_d=20\\,\\text{ns}$: $n\\tau=0.2$, so $m=10^7/1.2\\approx8.33\\times10^6\\,\\text{s}^{-1}$—about **16.7%** of photons (or potential counts) are lost to dead time, and the count rate saturates toward $1/\\tau_d=50\\,\\text{Mcps}$ at high flux. In time-correlated histogramming, dead time distorts the arrival-time distribution: early (nearer) photons arrive first and blind the detector to later ones, creating a pile-up bias toward shorter range and underestimating far return strength. (A paralyzable model would saturate more severely; know which quenching model applies.)
**Per-pulse SNR and the dead-time reality.** A single SPAD microcell with 20 ns dead time can register at most one count per 20 ns—so it cannot output hundreds of detections from one 5 ns pulse; the receiving aperture/macro-pixel must either contain many microcells in parallel (SiPM/macro-pixel style, here 1,000 microcells, so ≥450 simultaneous detections are feasible if the illumination is spread) or accumulate counts across thousands of lower-flux pulses/pixels. For the macro-pixel, detected signal $N_s'=1600\\times0.281\\approx450$ photoelectrons; detected background $N_b'=400\\times0.281\\approx112$. Dark counts negligible (~2.5 × 10⁻⁵ per microcell per 5 ns, i.e. ~0.025 across 1,000 microcells). Ideal photon-counting SNR $=450/\\sqrt{450+112}\\approx19.0$ (25.6 dB). With excess noise/Fano factor F = 2 (avalanche gain fluctuations/noise): $450/\\sqrt{2\\times562}\\approx13.4$ (22.5 dB). Timing jitter and afterpulsing (not in this budget) would degrade precision and add correlated events; a few percent afterpulsing adds a delayed tail that can bias the histogram centroid toward longer range.
**Range bias and design levers.** At the expected bright-sun flux, pile-up shifts the peak toward earlier bins if the histogram is built from first-photon arrivals without correction. Mitigations: keep per-pulse flux low (shorter pulses/higher PRF, pixel attenuation, smaller iFoV), subdivide pixels/multi-zone gating, estimate flux from total counts and apply dead-time correction, use multi-hit TDCs, or operate at shorter dead time with active quenching (higher power). Always report PDE, DCR/temperature, dead time, and flux conditions alongside SNR; a 19 vs 13 SNR difference translates directly into detection range because signal falls as R⁻⁴.`,
    checklist: [
      'Computes PDE = 0.80 × 0.55 × 0.75 × 0.85 ≈ 0.281 with a physical explanation of each factor',
      'Uses non-paralyzable rate m = n/(1+nτ) at 20 ns dead time and 10⁷/s to get ~8.33 Mcps and ~17% loss',
      'Computes detected signal/background (≈450/≈112) and SNR ≈ 19 ideal, ≈13.4 with F = 2; notes dark counts negligible per pulse and that single-SPAD dead time requires a SiPM/macro-pixel array or multi-pulse integration for hundreds of detections',
      'Connects dead time/flux to pile-up range bias and lists mitigations (lower flux, active quenching, multi-hit, correction)',
    ],
    terms: ['photon-detection-efficiency', 'quantum-efficiency', 'fill-factor', 'dead-time', 'dark-count', 'afterpulsing', 'pile-up', 'signal-to-noise-ratio', 'spad'],
    refs: ['spad-sipm-review', 'ieice-dtof', 'spie-concepts'],
    figures: ['fig-detector-families', 'fig-spad-histogram-tdc'],
    tags: ['calculation', 'detectors', 'noise-budget'],
    rubric: [
      ['Computes PDE with each factor, dead-time-limited count rate and loss fraction, and per-pulse SNR before/after excess noise', 'Explains pile-up/range bias from early-photon capture and gives concrete flux/gating/quenching mitigations'],
      ['Treats PDE as equal to QE or omits fill factor/trigger probability', 'Uses m = n(1+...) or ignores dead-time count loss/pile-up bias'],
    ],
  }),

  lab({
    id: 'lab-detector-fault-signature',
    family: 'detectors-electronics',
    kind: 'diagnostic',
    level: 3,
    title: 'Diagnose: rising noise floor, short-range bias, and ghost bumps in raw histograms',
    scenario:
      'Fleet telemetry from a direct-ToF LiDAR shows a slowly rising histogram background and more “extra” returns. In the lab, raw histograms on a covered aperture show a noise floor that rose 4× over two weeks and doubles when the unit is warmed from 25 °C to 60 °C. On a fixed 5 m reference target, the measured peak shifts from 5.00 m to 4.94 m on the strongest channel, and a small bump appears 25 ns after the main peak on two adjacent channels. Return-rate maps are normal; window was cleaned and the laser monitor photodiode is unchanged.',
    prompt:
      'Separate detector/readout faults from optics, emitter and timing problems using these observations. Propose the next measurements, identify the most likely mechanism(s), and state the immediate containment and permanent fix.',
    hints: [
      'Covered aperture tests isolate dark counts/afterpulsing from scene returns; temperature dependence distinguishes detector/thermal effects from window contamination.',
      'A fixed delay bump after strong peaks is the signature of afterpulsing/crosstalk; a channel-specific range offset suggests TDC/readout or per-channel calibration, not scene.',
      'Laser monitor unchanged argues against emitter power drift; normal return-rate maps argue against window blockage.',
    ],
    modelAnswer: `**Read the evidence.**
1. *Covered-aperture noise floor rising, 2× from 25 → 60 °C, over two weeks*: this is internal noise, not scene or window (a covered aperture blocks light, and the window was cleaned). The exponential/strong temperature dependence points to **SPAD dark counts** (thermal generation) and/or excess bias drift, possibly afterpulsing/trapping increasing with temperature/age. A 4× rise in two weeks is faster than normal gradual degradation, so suspect bias/voltage drift, temperature compensation failure, or radiation/ageing of the detector—not just ambient season.
2. *Peak shift on a fixed 5 m target from 5.00 to 4.94 m (~6 cm ≈ 400 ps)*: this is a range bias on the strongest channel. It appears only on the strong channel and only ~6 cm, which fits **walk error / timing walk** exacerbated by pulse-shape change, or a **TDC bin/delay-line offset** on that channel. It is not a global clock issue (other channels would shift), not an extrinsic calibration issue (that wouldn't change range on a fixed target), and not a laser power drop (monitor unchanged) unless pulse width broadened.
3. *Small bump 25 ns after the main peak on adjacent channels*: 25 ns is a classic **afterpulsing** trap release time (or an internal reflection/crosstalk path). It appears on strong returns, on two adjacent channels—consistent with optical/electrical crosstalk plus afterpulsing. A window ghost or multipath would appear at a scene-dependent second path (geometric distance) and be visible on more channels/angles; here the fixed 25 ns delay after the main peak and channel clustering point to detector/readout coupling.
4. *Return-rate map normal; window clean; emitter monitor normal*: excludes blockage, window contamination, and gross emitter power loss.
**Next measurements.** (a) Per-channel / per-pixel dark-count and afterpulsing histograms across temperature (25/40/60/85 °C) with aperture covered and laser disabled. (b) TDC/readout delay calibration (inject electrical pulses or reference optical delay) per channel; check bin linearity and LSB. (c) Bias voltage/excess-bias monitor and its temperature compensation; check supply ripple. (d) Measure crosstalk matrix with a single illuminated pixel/channel. (e) Compare pulse width/shape at monitor diode and at receiver; check window/lens for subtle damage. (f) Inspect firmware/calibration table version and whether recent OTA changed TDC thresholds or temperature compensation. (g) Cross-check with a reference unit on the same target.
**Most likely diagnosis.** A **detector/readout subsystem fault**: increased SPAD dark counts/afterpulsing with temperature (or failing bias regulation) causing the noise floor and delayed bump, plus per-channel TDC/walk bias on the strong channel; adjacent-channel crosstalk may be optical or electrical and must be separated with the single-pixel test.
**Containment and fix.** Immediate: raise noise-floor/afterpulse monitor thresholds carefully to avoid masking real faults; if detection performance (SNR/false alarms) degrades beyond budget, flag a DTC, enter degraded mode/reduce reliance on that unit, and rely on redundant sensors. Preserve raw histograms and temperature logs. Permanent: root-cause the thermal/bias drift (fix temperature compensation/regulation; rework detector cooling or screening); recalibrate per-channel TDC delay and walk compensation; adjust afterpulsing hold-off/active quenching or dead time; if the detector array dark-count distribution has drifted beyond screen limits, replace the sensor head (RMA) and feed data back to the supplier. Add monitors for covered-aperture/dark-noise floor, afterpulse-bump ratio, and per-channel fixed-target range bias so this is detected earlier next time, and verify recovery on a reference target across temperature.`,
    checklist: [
      'Uses covered-aperture and temperature dependence to separate detector dark-count/afterpulsing from window/emitter causes',
      'Interprets the 6 cm single-channel shift as walk/TDC bias rather than calibration or scene',
      'Identifies the fixed 25 ns delayed bump as afterpulsing/crosstalk and proposes single-pixel crosstalk and TDC calibration tests',
      'Gives containment (DTC/degraded mode, preserve data) and permanent fix plus monitors/validation',
    ],
    terms: ['dark-count', 'afterpulsing', 'crosstalk', 'tdc', 'walk-error', 'thermal-drift', 'return-rate-map', 'blockage', 'fdiir'],
    refs: ['phm-failure', 'spad-sipm-review', 'ieice-dtof', 'fdiir'],
    figures: ['fig-detector-families', 'fig-spad-histogram-tdc', 'fig-fault-taxonomy'],
    promptFigure: 'fig-spad-histogram-tdc',
    tags: ['diagnostic', 'detectors', 'fault-isolation'],
    rubric: [
      ['Separates detector/readout from window/emitter using covered-aperture, temperature, per-channel and monitor data', 'Identifies TDC/walk bias for the single-channel shift, afterpulsing/crosstalk for the fixed-delay bump, and proposes discriminating tests'],
      ['Blames window dirt or collision misalignment despite cleaning and single-channel evidence', 'Jumps to a firmware fix without identifying a measurable mechanism'],
    ],
  }),

  lab({
    id: 'lab-pca-frame-mismatch',
    family: 'point-cloud-anatomy',
    kind: 'diagnostic',
    level: 3,
    title: 'Diagnose: lanes rotate and walls lean only when the vehicle turns',
    scenario:
      'After a front LiDAR was replaced, the car passes static checks—a flat wall at 10 m looks vertical and distance readings match a tape measure—yet moving logs show problems. On straight driving the cloud looks fine; in a right-hand bend, lane markings appear rotated relative to the camera and map, the ground looks slightly banked, and a second LiDAR’s points separate from the new unit’s points by an error that grows with yaw rate. A software release this week changed only the timestamp field handling, and the replacement unit is the same model/firmware.',
    prompt:
      'List plausible root causes across sensor frame/extrinsics, timestamps/deskew, and motion compensation. Describe the static vs straight-driving vs turning test matrix that discriminates them, say what data you would pull, and specify the repair.',
    hints: [
      'Static and straight-line driving are weak observability conditions for some extrinsic parameters and for timing—turning excites yaw rate.',
      'If the error is proportional to yaw rate (not speed or range), suspect a transform/lever-arm or orientation frame error; if proportional to speed/acceleration, suspect timing/deskew.',
      'Check which sensor-frame transform the new unit was given and whether per-point timestamps are in seconds/µs since scan start and which scan-motion phase they reference.',
    ],
    modelAnswer: `**Candidate causes.**
A. *Extrinsic/frame error* (most likely): the replacement unit was mounted with a slightly different yaw/pitch/roll or lever arm, or the calibration file/transform from sensor frame to vehicle frame was not reloaded or uses wrong axes/convention. Static wall checks can hide several-centimetre offsets and small angular errors; turning amplifies lateral/lever-arm effects and rotates the cloud about the wrong point. Error scaling with yaw rate specifically implicates rotation/lever arm (motion-compensation lever arm: points are transformed using vehicle pose at a reference time; a wrong sensor-to-rear-axle lever arm couples yaw rate into spurious translation).
B. *Timestamp/deskew error*: a release changed timestamp field handling (units, epoch, per-point vs per-scan, offset from “start of scan” vs “time of firing”), so motion compensation applies the wrong pose at each point. Typical scaling is with speed/acceleration and scan duration, not just yaw rate, though turn-induced lateral velocity interacts. If the replacement scan now spans 100 ms and the system assumes 0 ms, turning errors grow with yaw rate × scan duration too—so both A and B can scale with yaw rate.
C. *Second-LiDAR merger error*: if the two LiDARs’ points are combined using a stale or unverified transform between them, the separation grows during turns because the vehicle’s own motion isn’t compensated consistently; also check which unit is the motion-compensation reference.
D. *Calibration of the new unit’s intrinsics*: e.g. per-channel elevation/range miscalibration could tilt rings slightly, but that would show in static checks too and would not specifically scale with yaw rate.
E. *Pure software regression* from the timestamp change: if only the new unit’s frame is wrong or the second LiDAR’s timestamp convention changed, you would see the same error on the old unit too; compare old vs new logs.
**Discriminating tests.** (1) *Static, power on, vehicle parked*: fixed targets at near/far/left/right/height; run plane fit and per-channel ring residuals. If residuals nonzero → intrinsics or frame convention; if fine → extrinsic error is small or missing. (2) *Straight constant-speed*: per-point timestamp check against known motion; error ∝ speed × age of scan indicates timing/deskew. (3) *Constant-radius turns at different speeds*: if error ∝ yaw rate and independent of speed → lever-arm/extrinsic; if it also grows with speed at same yaw rate → timing. (4) *Figure-eight / ramp turns*: excites roll/pitch/yaw and reveals frame axes/handedness (e.g. camera/vehicle convention y-forward vs x-forward, left-handed vs right-handed). (5) *Compare old unit vs new unit* and both against a calibrated reference target at a known position in vehicle frame; solve for the transform between the two LiDARs and inspect residuals. (6) *Replay with timestamp injection*: hold data fixed and swap timestamp conventions in software to see whether the error disappears.
**Data to pull.** Vehicle pose/odometry and yaw-rate time series, calibration file/BOM and service record for the replacement (bracket torquing, mounting surface), raw per-point timestamps and point stamps for the new unit, firmware config diff for the timestamp release, and a short log of stationary + straight + turn + figure-eight. Plot the residual between the new LiDAR and the old LiDAR/second sensor against yaw rate and against speed.
**Repair.** Re-run the documented extrinsic calibration for the replaced unit (target/reference-based or motion-based) and verify sensor-to-vehicle transform and lever arm; confirm handedness/axes and per-point timestamp semantics (epoch, units, scan start vs firing time, which pose is used for deskew); fix the timestamp regression and add a unit test with a synthetic scan; merge/process both LiDARs using calibrated transforms and consistent timestamps; validate on held-out drives with turning, ramps and static targets at near/far; clear calibration DTC and version the calibration. Do not paper over it by only adjusting extrinsics without fixing the timestamp handling, or vice versa.`,
    checklist: [
      'Generates hypotheses across extrinsic/frame/lever-arm, per-point timestamps/deskew, second-LiDAR transform, intrinsics, and the timestamp software change',
      'Designs parked / straight / constant-radius turn / speed-varied / figure-eight tests to separate yaw-rate (lever arm/extrinsic) from speed (timing) effects',
      'Specifies data to collect (pose, yaw rate, calibration/BOM, raw timestamps, diff) and how residuals are plotted',
      'Repairs via re-calibration + timestamp semantics fix + regression test/validation, with versioning',
    ],
    terms: ['extrinsic-calibration', 'calibration', 'timestamp', 'deskew', 'motion-distortion', 'ego-motion', 'reprojection-error', 'intrinsic-calibration'],
    refs: ['calib-survey-2024', 'autoware', 'open3d', 'lidar-review'],
    figures: ['fig-pointcloud-anatomy', 'fig-calibration-frames', 'fig-reprojection-error'],
    promptFigure: 'fig-pointcloud-anatomy',
    tags: ['diagnostic', 'point-cloud', 'frame', 'calibration'],
    rubric: [
      ['Builds hypotheses spanning extrinsic/lever-arm, timestamp/deskew, multi-LiDAR transform, intrinsics and the timestamp release, and explains why static and straight tests hide them', 'Designs tests whose scaling distinguishes yaw rate (lever arm/extrinsic) from speed (timing), specifies data, and prescribes calibration + timestamp fix + regression validation'],
      ['Re-calibrates extrinsics blindly without checking timestamps', 'Treats a successful static wall check as proof that frames and timing are correct'],
    ],
  }),

  lab({
    id: 'lab-artifact-triage',
    family: 'artifacts',
    kind: 'diagnostic',
    level: 3,
    title: 'Artifact triage: name and separate blooming, multipath ghosts, crosstalk, and weather clutter',
    scenario:
      'A reviewer highlights four features in one log. (A) Around a retroreflective traffic sign at 40 m there is a dense halo of returns at 36–44 m and a few returns behind it. (B) Behind a glass-fronted bus shelter at 12 m there is a duplicate “ghost” of the stop sign 3 m behind the glass. (C) In a tunnel with a reflective tiled wall there are symmetric duplicate walls. (D) On a motorway in heavy spray, a cloud of low-intensity points sits 4–12 m in front of the ego vehicle, and the same region shows a periodic dotted/fixed-pattern ghost at 37 m. (E) A second vehicle with the same LiDAR model is adjacent, and a faint uniform ring of points appears at a fixed range in each scan that changes with the other vehicle’s distance.',
    prompt:
      'For each feature, name the artifact class, the physical/electronic mechanism, the data clue that separates it from a real object, and appropriate sensor and software mitigations. Which ones can be reduced by pulse coding/PRF choice, and which require optics/HDR/filtering?',
    hints: [
      'Blooming = detector/crosstalk saturation halo around bright returns; ghost = multipath extra path length (reflection), appears behind/around transparent or mirrored surfaces; crosstalk/interference = other LiDAR pulses or internal pixel coupling.',
      'Multipath duplicate geometry is explained by the reflecting surface; interference ghost moves with the other vehicle/PRF; spray clutter is near-range, low-intensity and correlated with weather/vehicle ahead.',
      'Think pulse coding, random/staggered PRFs, multi-echo/waveform separation, HDR/attenuation, polarisation, gating/ROI, and physics-aware filtering.',
    ],
    modelAnswer: `**(A) Retroreflector halo/blooming.** *Class:* blooming/saturation + near-range crosstalk halo. *Mechanism:* a corner-cube or high-retroreflective sign returns 10²–10⁴× the diffuse signal; the detector/receiver saturates, charge spills in SiPM/SPAD arrays (optical/electrical crosstalk), TIA/waveform electronics overload and recover slowly, and optical scatter/ghosts add returns around the bright target. Multi-echo may also show returns behind the sign (wire posts, thin sign). *Clues:* returns have saturated intensity, spatial halo centred on a high-intensity target, range spread around the true target, and a drop in sensitivity following the strong hit; halo size may grow with target brightness. *Mitigation:* sensor—HDR receiver/attenuation, multi-echo waveform capture (smallest/last/full waveform), SPAD active quenching/hold-off, anti-blooming pixel design, better optics/blackening to reduce scatter, narrowband filter. Software—detect high-intensity clusters and flag/exclude near-neighbour halo points, use waveform/multi-echo features, map/temporal consistency to distinguish thin real objects behind a sign, prefer evidence from adjacent pulses/angles.
**(B) Multipath ghost behind glass.** *Class:* multipath ghost (specular/double reflection). *Mechanism:* part of the pulse reflects/refracts in the glass sheet and reflects again from the interior/back surface before returning, adding extra path length; or passes through and returns from objects inside/behind glass. *Clues:* duplicate of real geometry shifted along the reflection geometry; low intensity; disappears/changes if the glass angle changes; often inside/behind a transparent surface; single-scan only. *Mitigation:* sensor—multi-echo/waveform to separate pulses, polarisation discrimination (specular reflection changes polarisation), finer range gating; software—geometry consistency (ghosts violate free-space/reflector model, float behind glass, lack supporting material), temporal filters, transparency-aware models, ignore returns whose intensity/range fit a multipath ray.
**(C) Symmetric wall ghosts in a tunnel.** *Class:* multipath (specular inter-reflection) possibly with saturation at grazing angles. *Mechanism:* pulses bounce between parallel tiled walls/ceiling, adding 2× path length; grazing incidence increases reflectivity, so echoes are strong. *Clues:* duplicate surfaces beyond the true wall, symmetric spacing, intensity decays with extra bounce; appears at grazing angle and smooth materials; ground/other sensors disagree. *Mitigation:* multi-echo/waveform, angle-aware reflectivity models, strong-return gating, spatial filters checking free-space/occlusion, and using temporal consistency. Not solvable by pulse coding alone, though shorter pulses/higher range resolution separate echoes.
**(D) Spray cloud + periodic crosstalk/dotted ghost.** *Class:* weather backscatter/near-field clutter plus (periodic dotted pattern at 37 m) a separate interference/crosstalk artifact. *Mechanism:* spray droplets scatter light back at 4–12 m (backscatter veiling, low intensity, range-limited), while the fixed-range dotted ghost may be from another LiDAR with a near-equal PRF folding at a fixed apparent range (interference/range aliasing) or an internal reflection of the transmit pulse (window/cover return at fixed optical path). *Clues:* spray cluster correlates with vehicle ahead/wet road, moves with ego/aerodynamics, drops sharply with range; dotted ghost at constant offset unaffected by scene, appears/disappears with other traffic. *Mitigation:* sensor—random/dithered/staggered PRF and pulse coding (spread-spectrum/code division) to decorrelate other LiDARs, narrow-band receiver filter for other wavelengths, optical baffling/window AR coating and tilted window to avoid internal reflection ghost; waveform capture. Software—range-dependent near-field clutter filter/weather filtering, per-echo SNR threshold, moving-cluster detection, cross-sensor consistency.
**(E) Uniform ring at fixed range tracking the other vehicle.** *Class:* mutual LiDAR interference (crosstalk between sensors). *Mechanism:* the other LiDAR’s pulses enter this receiver at slightly different times; direct or scattered detection appears at a range corresponding to the time offset between the two pulse trains, which shifts as the other car moves; if PRFs nearly match it forms a coherent ring; if asynchronous it forms random sparse dots. *Clues:* range/pattern changes with the other LiDAR’s range and PRF; not tied to a surface in this vehicle’s frame; often low-intensity; disappears when the other sensor is off; multi-LiDAR test reproduces. *Mitigation:* pulse coding/PRF randomisation and staggered PRFs, wavelength separation where architectures differ, spatial/time coincidence rejection (only accept returns within the expected time window after own pulse; use correlation with own pulse code), polarisation, narrow spectral filter, and field tests with multiple vehicles/LiDARs at varying distances and PRFs.
**Which lever fixes which.** PRF/pulse coding specifically attacks interference ghosts (E and the dotted component of D); it does not remove retroreflector blooming (A), glass/tunnel multipath (B, C) or spray backscatter (clutter part of D). Those need receiver dynamic range/anti-blooming/multi-echo/waveform (A, B, C), optics/window design and weather clutter filtering (D). A strong answer states the diagnostic clue (geometry vs fixed range vs target-correlated halo), the mechanism, and then maps both sensor and software mitigations—plus tests on wet days, retroreflectors, glasses/tunnels and multi-LiDAR scenes.`,
    checklist: [
      'Names each feature: blooming/saturation halo, glass multipath ghost, tunnel multipath, spray backscatter + interference dotted ghost, mutual LiDAR interference ring',
      'Explains the mechanism and the discriminating clue (geometry, fixed delay, target luminance, correlation with other vehicle/weather) for each',
      'Separates what pulse coding/PRF randomisation fixes (interference) from what needs HDR/multi-echo/waveform/optics (blooming, multipath) and weather filtering (spray)',
      'Gives concrete validation tests for each artifact class',
    ],
    terms: ['blooming', 'saturation', 'ghost', 'multipath', 'crosstalk', 'retroreflector', 'multi-echo', 'weather-filtering', 'interference', 'backscatter'],
    refs: ['nchrp-748', 'ghosts-2026', 'crosstalk-spie', 'udf-denoising', 'lidar-review'],
    figures: ['fig-blooming-vs-ghost', 'fig-ghost-multipath', 'fig-glass-multipath', 'fig-interference-crosstalk'],
    promptFigure: 'fig-blooming-vs-ghost',
    tags: ['diagnostic', 'artifacts', 'triage'],
    rubric: [
      ['Correctly classifies and mechanistically explains each artifact (blooming/saturation, glass/tunnel multipath, spray clutter, internal/window ghost, mutual interference)', 'Provides physical and data clues for each and maps mitigations correctly (coding/PRF vs HDR/multi-echo/waveform/filtering/geometry)'],
      ['Calls all extra returns “noise” and proposes only a generic outlier filter', 'Claims pulse coding removes blooming or multipath ghosts, or treats the ghost at 37 m as a real reflector'],
    ],
  }),

  lab({
    id: 'lab-weather-range-drop',
    family: 'weather-interference',
    kind: 'diagnostic',
    level: 3,
    title: 'Diagnose a rain/fog range drop: attenuation, backscatter, film, or a real fault?',
    scenario:
      'Fleet logs from three rain events show maximum usable detection range (10% targets) falling from ~180 m dry to ~95 m at 20 mm/h rain and to ~40 m in dense fog (visibility ~80 m). Some vehicles also show a 5–10 m thick near-range cloud of low-intensity points and a sharp drop in far returns that recovers in the wheel tracks or after passing a lorry. Another group of vehicles shows persistent range loss hours after rain has stopped; their near-range returns form a narrow fixed ring, and a film on the window is suspected. The supplier’s fault counters show no detector or emitter alarms.',
    prompt:
      'Use an attenuation/backscatter model to explain the range drop, distinguish atmospheric attenuation, spray backscatter, window film, and a sensor fault. Describe the diagnostic signals and tests you would use per vehicle, the mitigation for each cause, and what the fleet can do before the next rain season.',
    hints: [
      'Beer–Lambert two-way transmission is exp(−2βR); backscatter adds a near-range “veiling” signal that lowers SNR; range falls steeply because signal already scales as R⁻⁴.',
      'Spray behind vehicles is a moving source correlated with traffic; atmospheric rain/fog is fleet-wide and location/time-correlated; window film is vehicle-specific, fixed in sensor frame and persists when weather clears.',
      'Supplier alarms being quiet says nothing about optical contamination or signal-to-noise degradation.',
    ],
    modelAnswer: `**Model.** For a distributed scattering medium with extinction coefficient β (m⁻¹), two-way power transmission is $T(R)=e^{-2\\beta R}$; the backscatter from the medium along the path adds a time-dependent veiling signal concentrated at near ranges (largest near the sensor, decaying with range and pulse). Total SNR at range R roughly scales as $P_{rx}(R)\\propto R^{-4}e^{-2\\beta R}$ divided by a noise floor increased by background/veiling. A modest two-way loss becomes a large range drop because of the R⁻⁴ baseline.
Example order of magnitude: visibility V relates roughly to β ≈ 3/V (Koschmieder, for extinction over visible wavelengths; optical NIR differs, so treat as a scale estimate). At V = 80 m, β ≈ 0.038 m⁻¹: at 40 m, e^(−2×0.038×40) ≈ 0.05 (−13 dB two-way); at 80 m, e^(−6) ≈ 0.0025 (−26 dB). Even allowing that β at 905/1550 nm is lower than visible β and that fog is inhomogeneous, this explains range collapsing from ~180 m to ~40 m in dense fog. At 20 mm/h rain, attenuation is weaker than fog but still contributes several dB over 100 m, and rain/spray backscatter raises near-range clutter and noise floor, cutting range to ~95 m. (Use measured β or an instrumented rain/fog chamber rather than trusting one rule of thumb across wavelengths.)
**Distinguish causes.**
1. *Atmospheric rain/fog attenuation + distributed backscatter:* affects vehicles in the same area/time; range loss correlates with rain rate/visibility; near-range low-intensity returns fill the whole FoV or bands, moving with weather; intensity of far targets decreases progressively from near to far; returns from very close range are diffuse, not a fixed ring. Road-spray is similar but localised behind vehicles, recovers when passing or in clear gaps, and is correlated with lead vehicle/wet road.
2. *Spray backscatter behind a lorry:* near cloud appears 5–15 m ahead, moves with vehicle spacing, drops when following distance grows or when changing lane; far returns may still be fine outside the spray cone; low-intensity points, short persistence. Fog/rain is uniform in space.
3. *Window film/water droplets:* near-range fixed ring or cluster at sensor-window distance (tens of cm), persistent in sensor frame regardless of traffic, often high/low intensity points at constant range; attenuation of far returns because film scatters/absorbs; film persists after rain stops; may improve after wiper/washer/heating; correlated with washer/wiper logs, vehicle speed, or parking. Fixed in angular/range pattern.
4. *Real sensor fault (emitter/detector):* range loss persists in dry clear conditions, often normalised patterns differ (specific sectors/rings/channels); detector noise histogram/telemetry alarms; or fixed-range ring if internal reflection. Here supplier counters are quiet—so must inspect raw noise floor/histograms and per-channel returns, not just alarms. Temperature/age correlation, range bias, or sector-specific patterns point to fault.
**Diagnostics per vehicle.** (a) Time/space correlation with weather and traffic; compare neighbouring fleet vehicles on the same route/minute. (b) Return-rate and intensity maps by range/azimuth/elevation, separating near-field ring (window) from diffuse low-intensity cloud (weather/spray). (c) Raw histogram noise floor/DC level and per-channel far-return intensity; check whether far target intensity falls uniformly (attenuation/film) or sectors disappear (blockage/fault). (d) Reference target tests at fixed distances in a bay after rain: persistent range/SNR deficit and near ring → film/contamination or sensor fault; recovers after cleaning → film. (e) Washer/wiper/heater state logs and effect of cleaning; visual inspection of the window (and camera) for water film/damage. (f) Check blocked/wet air filters/dryers if present. (g) Rule out uncalibrated/misaligned sensor: far-range bias and reprojection residuals; misalignment wouldn’t create near-range clutter.
**Mitigations.** Atmospheric attenuation: physics limits are real—design margin for the ODD (higher pulse energy within eye safety, larger aperture, longer accumulation/ROI dwell, 1550 nm where allowed and justified, multi-sensor fusion with radar/camera which are less affected by optical extinction, ODD restriction when visibility below threshold, speed reduction/health-based degraded mode). Backscatter/clutter: multi-echo/waveform and range-gating filtering, weather-filtering algorithms, PRF/dwell management; short-range clutter mask with range-dependent thresholds; radar compensation. Spray: following-distance-aware filtering, transient/temporal clutter rejection, use of side LiDARs, fleet ODD following-distance policy. Window film: effective cleaning system (washer jet + wiper/dry air/heating, hydrophobic coating), cleaning feedback checks, health monitor detection with service alert, driver prompt. Sensor fault: FDIIR, DTC, replace, validate on reference targets. Fleet before next season: build an attenuation/clutter model into range-performance specs and validation (rain chambers, spray rigs, fog tests), calibrate health monitors at fleet scale with labelled positives/negatives, tune meteorology thresholds/ODD, stock cleaning consumables and service procedures, and track range KPI by weather so a supplier fault is not hidden by “it’s just raining”.`,
    checklist: [
      'Uses two-way Beer–Lambert attenuation plus near-range backscatter and R⁻⁴ sensitivity to explain the magnitude of range loss',
      'Separates atmospheric rain/fog (fleet/weather correlation), spray (traffic-correlated), window film (fixed near ring, persists, wiper correlation) and sensor fault (persists in dry, telemetry/histogram/pattern changes)',
      'Lists discriminating diagnostics including return-rate/intensity maps, raw noise floor, reference-target tests, cleaning response and fleet correlation',
      'Gives cause-specific mitigation and an ODD/validation/health-monitoring response',
    ],
    terms: ['atmospheric-transmission', 'backscatter', 'veiling', 'weather-filtering', 'water-film', 'return-rate-map', 'blockage', 'fdiir', 'signal-to-noise-ratio', 'detection-range'],
    refs: ['lidar-review', 'spie-concepts', 'ghosts-2026', 'phm-failure'],
    figures: ['fig-weather-attenuation', 'fig-window-contamination', 'fig-blockage-signals'],
    promptFigure: 'fig-weather-attenuation',
    tags: ['diagnostic', 'weather', 'range', 'fleet'],
    rubric: [
      ['Models two-way extinction (and backscatter noise) to explain the fog/rain range collapse', 'Distinguishes atmospheric attenuation, spray clutter, window film and sensor fault by temporal/spatial pattern, sensor-frame persistence, noise/histogram and reference-target tests'],
      ['Blames the sensor for fog or attributes window film to weather attenuation without a test', 'Proposes only “filter the points” without separating the physical causes or preserving safety margins'],
    ],
  }),

  lab({
    id: 'lab-voxel-density-budget',
    family: 'preprocessing',
    kind: 'calculation',
    level: 3,
    title: 'Voxel, pillar, and ROI budget: what does preprocessing leave of a far pedestrian?',
    scenario:
      'A 128-channel spinning LiDAR produces ~120,000 usable points per 10 Hz scan in a 100 m × 100 m × 8 m region of interest. The team considers (a) 0.1 m and (b) 0.2 m Cartesian voxels, and (c) Pillar-style 0.2 m × 0.2 m BEV pillars. Full 360° coverage is also used on some vehicles without ROI cropping. At 100 m, the vertical beam spacing is about 0.2° and horizontal sampling about 0.1°–0.2°. A pedestrian is roughly 0.5 m wide × 1.7 m tall.',
    prompt:
      'Compute the number of voxels/pillars in the ROI, occupancy fraction, memory for dense vs sparse representation, and expected beams/points on the pedestrian at 100 m. Then decide voxel size, ROI, and representation for a 100 km/h pedestrian/debris detection requirement, and quantify the risk of aggressive downsampling.',
    hints: [
      'Voxel count = ROI volume / voxel volume; pillar count = BEV area / pillar area (all heights in one pillar).',
      'Surface point density on a frontal object falls roughly as 1/R² because angular spacing maps to R·Δθ; actual points also depend on reflectivity/returns.',
      'Occupancy fraction = occupied cells / total cells; sparse representations store only occupied cells + indices.',
    ],
    modelAnswer: `**Voxels/pillars.**
ROI volume = 100 × 100 × 8 = 80,000 m³.
(a) 0.1 m voxel: 80,000 / 0.001 = **80 million** voxels. With 120k points, at most 120k occupied → occupancy **≤ 0.15%** (some points share voxels, so even lower). A dense float32 feature tensor at 32 channels would be 80M × 32 × 4 B ≈ **10.2 GB**—impossible; even 1 channel is 320 MB. Sparse storage of 120k occupied voxels × (coordinates + 16–32 features) is only a few MB, but 3D convolution over a 0.1 m grid is expensive unless sparse.
(b) 0.2 m voxel: 80,000 / 0.008 = **10 million** voxels; occupancy ≤ 1.2%; dense 1-channel float ~40 MB, 32 channels ~1.3 GB; sparse ~120k cells (some merging) a few MB. Sparse 3D conv cost scales with occupied cells and kernel footprint, so it is tractable.
(c) 0.2 m × 0.2 m pillars: BEV cells = (100/0.2) × (100/0.2) = 500 × 500 = **250,000 pillars**; with 120k points, average <0.5 point per pillar over the whole ROI, so many pillars are empty and many occupied pillars hold a single point. A dense 2D BEV feature map at, say, 64 channels in float16 = 250k × 64 × 2 B ≈ 32 MB—very manageable for a 2D CNN, but each pillar collapses all heights (z) into one feature, losing pedestrian/tall-object vertical structure unless offset features/height channels compensate.
Full 360° without ROI: at 0.2° azimuth and 0.2° vertical over 360°×40° ≈ 1,800 × 200 = 360k directions/scan; a 0.2 m BEV grid over 200 m × 200 m = 1,000 × 1,000 = 1M cells (4× the ROI pillars), most empty; memory grows accordingly.
**Pedestrian at 100 m.** Vertical beam spacing 0.2° → 100 × tan(0.2°) ≈ 0.35 m per ring at 100 m; horizontal spacing ~0.1–0.2° → 0.17–0.35 m. A 0.5 m × 1.7 m pedestrian covers roughly 1–2 beams horizontally × 4–5 beams vertically ≈ **5–10 points per scan** (fewer with low reflectivity, grazing/occlusion, or rain; multi-return/dual-return can add a few). A 0.2 m voxel merges points within 20 cm—potentially collapsing the whole pedestrian to a handful of voxels (or one feature vector), and a 0.2 m pillar collapses the entire height into one BEV cell: the pedestrian may share a pillar with background or be represented by only ~1–2 BEV cells, with weak height delineation. A 0.1 m voxel preserves ~1–2 points/features better vertically but costs 8× more voxels; downsampling too aggressively (0.3–0.5 m) would leave 1–2 points total and destroy detection.
**Representation/downsampling risk.** Voxel/Pillar downsampling is not just compression: it averages/aggregates features and quantises positions. At 120k points/scan, 0.2 m voxels reduce points by a modest factor (from 120k to tens of thousands of occupied voxels), but for far sparse objects every point matters. The loss is range-dependent: near objects are dense and survive, far objects become 1–3 voxels—precisely where safety needs pedestrian/debris recall. Full 360° at fixed resolution spreads compute thinly and increases ROI size, lowering per-object point density at range unless resolution is range-adaptive.
**Recommendation for 100 km/h pedestrian/debris.** Do not use a single coarse uniform grid. Use: (1) ROI cropping in azimuth/elevation to the forward corridor (e.g. ±45–60° and relevant height band) rather than full 360°, or stream separate ROI; (2) a **multi-resolution / range-aware** scheme—0.1 m voxels or pillar-level point features with preserved z-offsets, plus a high-resolution forward ROI branch or point-level refinement (PV-RCNN-style keypoints, point-pillar features) so sparse far objects are not averaged away; (3) keep raw per-point features (range, intensity, ring, timestamp) and height distribution inside pillars, or use voxel height/slice features; (4) temporal/multi-scan aggregation only with motion compensation and ghost/weather filtering; (5) evaluate per-range pedestrian/debris recall and points-on-target histograms, not mAP alone.
Quantitative bottom line: at 100 m a pedestrian gets ~5–10 raw points; 0.2 m pillars/voxels reduce information to a couple of cells, so any representation must preserve sub-voxel/point-level cues or refine with a high-res branch; and if ROI cropping excludes the needed azimuth/height, a detection is unrecoverable before the network ever sees it.`,
    checklist: [
      'Computes 80M/10M voxels for 0.1/0.2 m voxels and 250k pillars for 0.2 m pillars, with occupancy fractions and dense-memory implications',
      'Computes pedestrian angular size/beam count at 100 m (roughly 5–10 points) and explains voxel/pillar collapse',
      'Explains z-collapse in pillars, range-dependent downsampling loss, and full-360 memory scaling',
      'Recommends range-aware/multi-resolution ROI + point/z-preserving features with validation by per-range recall and points-on-target',
    ],
    terms: ['voxelization', 'voxel-grid', 'pillar', 'roi', 'density', 'downsampling', 'angular-resolution', 'point-rate'],
    refs: ['pointpillars', 'second', 'lidar-review', 'voxelnext'],
    figures: ['fig-density-vs-range', 'fig-representations', 'fig-preprocessing-pipeline'],
    promptFigure: 'fig-density-vs-range',
    tags: ['calculation', 'preprocessing', 'voxelisation', 'density'],
    rubric: [
      ['Computes voxel/pillar counts, occupancy and memory correctly and derives pedestrian points at 100 m from angular sampling', 'Explains why uniform coarse voxels/pillars disproportionately hurt far small objects and proposes range-aware ROI/multi-resolution or point-level refinement'],
      ['Uses memory/cell counts without connecting them to object-level information loss', 'Concludes 0.2 m pillars are fine because total point count is unchanged'],
    ],
  }),

  lab({
    id: 'lab-ground-plane-ransac-code',
    family: 'preprocessing',
    kind: 'code',
    level: 3,
    title: 'Code RANSAC ground segmentation and break it with a ramp, curb, and low object',
    scenario:
      'You need a fast ground mask in Python for a 100 m × 100 m scan with mild slopes, a ramp, a curb, parked cars, bushes, and a low fallen sign (0.3 m). A single global plane fails on the ramp and curb; a naive height threshold deletes the fallen sign and mislabels bushy slopes. You want to compare RANSAC + normal/height consistency with a Patchwork-style region-wise approach.',
    prompt:
      'Implement RANSAC plane fitting (or region-wise RANSAC) on a synthetic or loaded cloud, classify ground points by inlier distance plus surface-normal/height criteria, and report precision/recall on synthetic ground vs non-ground. Then add a ramp- or curb-like region and show how thresholds/normal angle/region-wise fitting change the errors.',
    code: {
      language: 'python',
      caption: 'Starter: vectorised RANSAC plane + angle/height gate (numpy only)',
      content: `import numpy as np

def fit_plane_ransac(pts, n_iter=200, tol=0.15, seed=0):
    rng = np.random.default_rng(seed)
    best_inl, best_model = None, None
    N = len(pts)
    for _ in range(n_iter):
        idx = rng.choice(N, 3, replace=False)
        p0, p1, p2 = pts[idx]
        n = np.cross(p1 - p0, p2 - p0)
        norm = np.linalg.norm(n)
        if norm < 1e-6:
            continue
        n = n / norm
        d = -n @ p0
        if abs(n[2]) < 0.5:          # reject near-vertical "planes"
            continue
        dist = np.abs(pts @ n + d)
        inl = dist < tol
        if best_inl is None or inl.sum() > best_inl.sum():
            best_inl, best_model = inl, (n, d)
    return best_model, best_inl

def ground_mask(pts, n, d, tol=0.15, max_slope_deg=25.0, z_ref=None):
    # signed distance to plane; require point near plane AND plane not too steep
    dist = pts @ n + d
    slope_ok = np.degrees(np.arccos(abs(n[2]))) <= max_slope_deg
    return (np.abs(dist) < tol) & slope_ok

if __name__ == '__main__':
    rng = np.random.default_rng(1)
    # synthetic: flat ground 60 m ahead, width +/-20 m, plus 1 m-high box and 0.3 m sign
    xy = rng.uniform([0, -20], [60, 20], size=(40000, 2))
    ground = np.column_stack([xy, rng.normal(0, 0.03, len(xy))])
    car = np.column_stack([rng.uniform([15, -1.0], [19, 1.0], (600, 2)),
                           rng.uniform(0.2, 1.5, 600)])
    sign = np.column_stack([rng.uniform([25, 2], [25.3, 3], (60, 2)),
                            rng.uniform(0.05, 0.35, 60)])
    pts = np.vstack([ground, car, sign])
    (n, d), _ = fit_plane_ransac(pts[::4])
    mask = ground_mask(pts, n, d)
    labels = np.r_[np.ones(len(ground)), np.zeros(len(car) + len(sign))].astype(bool)
    tp = (mask & labels).sum(); fp = (mask & ~labels).sum(); fn = (~mask & labels).sum()
    print('plane n,d =', np.round(n, 3), round(float(d), 3))
    print(f'precision={tp/(tp+fp):.3f} recall={tp/(tp+fn):.3f}')
` },
    hints: [
      'RANSAC needs inlier threshold scaled to sensor noise and sampling; probability of finding a clean plane is 1 − (1 − w³)^N for inlier fraction w.',
      'A whole-world plane fails on ramps/curbs: fit locally (concentric region/sector) or use Patchwork++ style adaptive ground likelihood and elevation maps.',
      'Check edge cases: overhanging structures, low objects on ground, negative obstacles, slope change, and points beyond the fitted plane extent.',
    ],
    modelAnswer: `**Approach.** RANSAC randomly samples 3 non-collinear points, fits a plane $\\mathbf{n}\\cdot\\mathbf{p}+d=0$ with $\\|\\mathbf{n}\\|=1$, counts inliers with |distance| < τ (e.g. 0.10–0.15 m for automotive noise), and repeats. With inlier fraction w ≈ 0.7–0.9 on road-dominated scenes, $N\\approx\\log(1-P)/(\\log(1-w^3))$ iterations give high confidence (e.g. w = 0.7, P = 0.999 → ~36 iterations; use 150–300 for margin and subsample for speed). After selecting the dominant plane, refine by least-squares SVD on inliers, and classify ground by distance to plane plus a surface-normal/slope gate. The starter also rejects near-vertical planes (|n_z| < 0.5) so a wall is not fitted as “ground”. For the low fallen sign (0.3 m high at ~25 m), a global plane offset tolerance of 0.15 m plus normal check would misclassify some of its top as non-ground if its points sit above tolerance; raising τ to include it would include curbs/cars—so a fixed τ is a trade-off to demonstrate.
**Why the synthetic test is too easy and what changes.** In the clean synthetic scene (flat ground, car, sign), RANSAC gets high ground recall (~0.99) and precision (~0.99), but the lab asks you to add a **ramp** and **curb**: a single global plane will label the ramp as non-ground once it rises beyond τ, and points near the curb edge violate plane assumption. Adding these should drop recall on sloped ground and show that no single τ works for both noise and slope.
**Improvements.**
1. *Local/region-wise RANSAC*: divide the BEV into concentric rings/sectors or coarse patches; fit a plane per patch seeded from near/mid-ring ground; enforce smoothness between neighbouring patch planes. This tracks road grade and crown.
2. *Normal-aware classification*: estimate per-point normals (k-NN PCA) and use normal angle to local ground normal (< ~20–25°) plus signed distance. Patchwork++ uses region-wise elevation/normal features, adaptive ground likelihood, and temporal propagation to reject over-segmentation and handle slopes/curbs.
3. *Iterative/ground-likelihood models*: concentric zone model (CZM) with adaptive thresholds, elevation grid/inverted sensor model; then refine with GPF/CNN if needed.
4. *Low-object safety*: do not simply delete points within τ of the plane—objects like the 0.3 m sign, speed bumps, curbs and debris sit near the ground. Ground segmentation should identify drivable/ground *surface*, while small positive/negative obstacles are kept as non-ground or tracked by occupancy/height anomaly relative to local ground plane; use spatial connectedness/height residual and planners should treat “ground” with uncertainty.
**Pitfalls and validation.** Sensor origin/beam geometry (rings intersect ground at grazing angle; points far away are sparse and noisy) makes a constant τ in absolute metres wrong for sloped/long-range ground; city steps, loading ramps, overhangs, and reflective road/puddles break plane fits; a fitted plane from a large wall or truck side can steal inliers if not constrained to near-horizontal normals; fitting can be biased by outliers/far points—prefer near/mid-field seeds and verify coverage. Evaluate per region (near 0–15 m, mid 15–40 m, far >40 m; slope/curb tests), report ground precision/recall and, critically, **non-ground small-object recall** (fallen sign, curb, debris) rather than pixel accuracy. In the code, vectorise (numpy), downsample for RANSAC, seed deterministically, and compare single-plane vs region-wise results on the same data. For a production stack, use a validated method like Patchwork++ and test on ramps, curbs, overhangs, wet roads, and with low obstacles injected.`,
    checklist: [
      'Implements RANSAC plane fitting with tolerance/vertical-normal guard and reports precision/recall against known labels',
      'Explains RANSAC iteration probability and refinement, and why the clean synthetic scene is easier than real slopes/curbs',
      'Adds/test ramp or curb and shows single-plane failure, then proposes region-wise/local fitting, normal/elevation criteria and temporal/adaptive methods (Patchwork++)',
      'Addresses low-object safety (sign/curb/debris) and validation slices rather than only overall accuracy',
    ],
    terms: ['ransac', 'ground-segmentation', 'patchwork', 'outlier-removal', 'normal-estimation', 'preprocessing'],
    refs: ['patchworkpp', 'ground-survey', 'open3d'],
    figures: ['fig-ground-segmentation', 'fig-preprocessing-pipeline'],
    promptFigure: 'fig-ground-segmentation',
    tags: ['code', 'preprocessing', 'ground-segmentation'],
    rubric: [
      ['Implements RANSAC with sampled triplets, inlier tolerance, vertical-plane guard and evaluation metrics', 'Shows why a single global plane breaks on ramps/curbs and adds region-wise/local fitting plus normal/elevation criteria and low-object safety'],
      ['Fits a plane once and trusts it for all road geometry', 'Reports only accuracy on a synthetic flat ground and ignores small/curb objects'],
    ],
  }),

  lab({
    id: 'lab-representation-stack-design',
    family: 'representations-features',
    kind: 'design',
    level: 4,
    title: 'Design the representation and feature strategy for an L3 highway perception stack',
    scenario:
      'An L3 highway system must output (i) 3D boxes with velocity for vehicles, VRUs and debris to ~200 m, (ii) drivable free space/occupancy including unknown obstacles, (iii) lanes/curb geometry, on an automotive SoC with ~60 TOPS effective and ≤50 ms p99 perception latency, using a long-range forward LiDAR plus side LiDARs and cameras. The team proposes using a single 0.4 m BEV grid with an image backbone because “BEV is unified”; field data show sparse far pedestrians and a need for 3D height. Current datasets are nuScenes/Waymo/KITTI-style, with limited highway long-range small objects.',
    prompt:
      'Articulate the representation trade-offs (point sets, pillars, sparse voxels, range image, BEV, occupancy, queries/transformers), propose a concrete multi-branch or hybrid architecture and feature set, and defend the compute/memory split. State how you would validate that the representation preserves far-range small objects.',
    hints: [
      'Choose representation by geometric fidelity (3D height, exact position), efficiency on dense 2D vs sparse 3D hardware, multi-modality fusion, and task head compatibility.',
      'A single coarse BEV grid at long range wastes most cells on empty road and merges sparse far returns; consider multi-resolution or range-aware grids/ROIs and point/voxel refinement.',
      'Features beyond xyz: intensity/reflectivity, range, ring/channel, timestamp, normals/eigenvalues, local density, multi-return; normalise or beware bias.',
    ],
    modelAnswer: `**Task and constraints first.** Boxes+velocity to 200 m need precise 3D position/size/yaw and enough points on small/dark/debris targets; free-space/occupancy needs explicit free/occupied/unknown evidence; lanes need ground/reflectivity. The SoC budget (~60 TOPS, 50 ms p99) rules out dense high-resolution 3D everywhere and heavy global transformers; sparse computation and ROI focus are mandatory.
**Representation trade-offs.**
- *Point sets / PointNet++ / PV-RCNN*: preserve exact 3D geometry and per-point features, irregular computation, slower and harder to deploy; excellent for RoI/keypoint refinement and small objects.
- *Pillars (PointPillars)*: collapse z into 2D grid → fast dense 2D CNN, mature, but loses vertical structure/height (bad for pedestrians, poles, overhangs) and quantises BEV at fixed resolution.
- *Sparse 3D voxels (SECOND, VoxelNeXt, CenterPoint)*: keep 3D structure with sparse convolution; cost scales with occupancy; efficient if voxel size not too fine, but far sparsity and voxel quantisation can erase small objects; sparse ops less portable.
- *Range image (RangeNet++/SalsaNext)*: natural 360° sensor ordering, cheap 2D CNN, but spherical distortion, mixed pixels, non-uniform density, occlusion seams; good for fast 360° semantics, weak for precise 3D boxes at range.
- *BEV dense feature maps*: natural for fusion (camera lift + LiDAR), multi-task heads (detection, occupancy, lane/map), mature 2D CNN/transformer; cost grows with area/resolution, loses height unless multiple z-bins/height channels, and coarse far resolution under-samples sparse far objects (one cell covers metres). BEVFusion shows the value of a shared BEV for multi-task/multi-modal.
- *Occupancy (3D voxel or multi-height BEV)*: captures unknown obstacles/free-space and arbitrary geometry; label sparsity and memory/compute cost, often coarse at range; complements boxes rather than replacing tracking.
- *Queries/transformers (DETR-style, TransFusion, DSVT)*: handle sparse long-range context and set prediction without NMS/anchors, fusion via cross-attention; heavy attention over thousands of tokens, custom sparse kernels/windows (DSVT) and latency/quantisation challenges on automotive SoCs; data-hungry.
- *Hybrid*: combine a portable backbone (pillars/voxels/sparse conv) with ROI/point refinement and query/attention heads; multi-resolution/range-adaptive grids.
**Feature set.** For each point/voxel: coordinates (x,y,z relative to sensor/vehicle and local cell), range, intensity/calibrated reflectivity (normalised for incidence/range), ring/channel index, timestamp/age (for motion compensation/aggregation), return number/multi-echo, local density/point count, normal/eigenvalue features or local geometry (streamed or learned by the encoder), camera-derived semantic features in fused BEV. Normalise intensity carefully (per-scan or learned, keeping reflectivity cues for retroreflectors/lane paint); preserve height distribution and offsets inside pillars/voxels (ground height + object height) rather than a single max-pooled scalar.
**Proposed architecture (defensible).**
1. *Range-adaptive input & ROI*: crop forward 120°–150° × [-15°, +15°] height ROI for the long-range branch; keep a cheaper 360° surround branch at coarser resolution for awareness/side coverage. Bucket points: near/mid (<60 m) at ~0.15–0.2 m voxels, far (60–200 m) at finer angular/point-level features (e.g. 0.1–0.15 m around returns) or point-based ROI refinement, rather than a single 0.4 m grid.
2. *Backbone*: a shared sparse voxel/pillar encoder for semantics/occupancy (portable conv blocks), plus a high-resolution forward ROI branch. For fusion, lift camera features into BEV via depth/calibration and fuse with LiDAR BEV features (BEVFusion-style) for detection/occupancy/lane; camera failure/health gating ensures graceful degradation (proposal-level fusion alternative, TransFusion-style, if attention fits budget).
3. *Heads*: (a) CenterPoint-style heatmap + box/velocity/yaw/dimensions head on multi-scale BEV (boxes + velocities); (b) ROI/point refinement head (PV-RCNN/VoxelNeXt-style point features or keypoint set abstraction) on top proposals to preserve precise far/small localisation; (c) coarse multi-height occupancy/free-space head (voxel or multi-z BEV) producing occupied/free/unknown with uncertainty for unknown debris; (d) lane/ground segmentation head using intensity/ground features. Share the backbone; keep heads lightweight and quantisation-friendly (avoid heavy global attention; windowed/rotated sparse attention only if profiled).
4. *Temporal*: ego-motion-compensated multi-scan aggregation for static occupancy and far density, gated by health/weather/ghost filters; no aggregation across fast-moving objects without tracking/compensation.
5. *Budget*: e.g. 60–70% dense portable conv for BEV/backbone, 15–20% sparse 3D/ROI, 10% camera lift/fusion, 10% heads/occupancy; measure p99 on target SoC not desktop GPU, with INT8/FP16 quantisation-aware training.
**Validation.** Never judge a representation by mAP/NDS alone: (1) report per-range (0–50, 50–100, 100–150, 150–200 m) and per-class recall/precision for pedestrians, cyclists, debris, dark vehicles, with point-on-target histograms; (2) synthetic range-dependent sparsity and rain/fog tests plus real target-sensor logs (not just nuScenes/Waymo auto-annotation centre distances); (3) ablations of BEV cell size/voxel size/range-adaptive split, point/height-offset features, camera lift on/off, occupancy head, refinement head; (4) unknown-obstacle and free-space miss-rate tests with injected debris and occlusion; (5) latency/memory/power p99 on the target SoC and thermal throttling; (6) calibrated uncertainty/health flags and closed-loop SOTIF scenarios. If 0.4 m single-grid design is kept, document the far-range recall loss and mitigation; otherwise adopt multi-resolution ROI + point refinement.`,
    checklist: [
      'Relates representation choice to task needs and the compute/memory budget, not just leaderboard accuracy',
      'Compares point, pillar, voxel, range image, BEV, occupancy, and transformer/query options with honest failure modes (z-collapse, density, far small objects, custom ops)',
      'Proposes a hybrid multi-resolution/ROI architecture with point/height-preserving features, explicit heads for boxes + occupancy/free-space + lanes, and camera fusion with graceful degradation',
      'Defines validation per range/class, ablations, unknown-obstacle tests, and target-SoC latency/memory measurement',
    ],
    terms: ['bev', 'voxelization', 'pillar', 'range-image', 'occupancy', 'sparse-convolution', 'transformer', 'density', 'free-space', 'sensor-fusion'],
    refs: ['bevfusion', 'centerpoint', 'voxelnext', 'pvrcnn', 'seg-experiments', 'detection-survey'],
    figures: ['fig-representations', 'fig-bevfusion', 'fig-detection-tree', 'fig-sparse-convolution', 'fig-lane-intensity'],
    promptFigure: 'fig-representations',
    tags: ['design', 'representation', 'architecture', 'l3'],
    rubric: [
      ['Selects a multi-resolution/ROI hybrid suited to 3D boxes, occupancy/free-space and lanes within a stated compute budget, rather than one coarse uniform grid', 'Explains feature choices (height/point preservation, intensity, timestamps, density) and camera fusion with graceful degradation', 'Defines per-range/per-class, ablation, unknown-obstacle and target-SoC validation'],
      ['Assumes a 0.4 m BEV grid automatically suffices for 200 m debris/pedestrians', 'Lists modern architectures without linking representation properties to task, height, density or latency'],
    ],
  }),

  lab({
    id: 'lab-detection-far-recall',
    family: 'detection',
    kind: 'diagnostic',
    level: 4,
    title: 'Diagnose an “overall gain, far loss” detection regression and design the fix and gate',
    scenario:
      'A production-style detector is replaced. New backbone: pillar encoder → 3D sparse transformer with larger voxels → multi-scan temporal aggregation; camera fusion added. Validation vs old model: mAP 0.70 → 0.75, NDS 0.68 → 0.70, overall pedestrian mAP 0.42 → 0.41 (roughly flat). Fleet-like stratified test: pedestrian recall above 80 m 0.47 → 0.29, cyclist 0.39 → 0.28, car recall unchanged (0.82). In light rain, false positives per frame rise from 0.6 to 1.2 and are concentrated at 8–25 m near the vehicle, mostly after the wiper/washer activates at speed. Target-SoC p99 perception latency rose from 38 to 56 ms against a 50 ms budget. Far-field label density is low; most labels are near/mid cars.',
    prompt:
      'Explain the likely causes and how the validation system failed to flag them. Propose the investigation (stratified metrics, ablations, error analysis), the technical fixes that preserve overall gains, and the release gate/dataset changes you would require before deployment.',
    hints: [
      'Overall mAP/NDS weights classes and ranges by frequency; compare per-range, per-class, per-weather slices and point-on-target histograms.',
      'Larger voxels + aggregation + attention can dilute sparse far returns, mix moving-object information, and amplify persistent weather ghosts; camera fusion can add rain/lens/wiper artifacts.',
      'Latency exceeded budget—check whether "real-time capable" was measured on the target SoC and worst case, not average GPU.',
    ],
    modelAnswer: `**Diagnosis.**
1. *Metric aggregation hid subgroup regression.* mAP rose on common near/mid cars while rare far pedestrians/cyclists fell. NDS is dominated by class-averaged near/mid performance; nuScenes-style centre-distance thresholds and keyframe sampling further dilute far small-object effects. There was no release gate on per-range/per-class recall or small-object recall; a model can pass overall mAP while becoming unsafe for highway debris/VRUs at 100–150 m.
2. *Mechanism A — voxel/representation dilution.* Larger voxels quantise far sparse returns: a pedestrian at 120 m with 5–10 points becomes 1–2 voxels or is merged with ground/background; the detector head’s receptive field and token pooling favour dense, high-confidence near objects, and sparse windows/attention may drop low-count far tokens. Downstream, far objects have lower peak feature strength, fail peak thresholds, or are suppressed.
3. *Mechanism B — temporal aggregation side effects.* Multi-scan aggregation increases density for static scenes, but for moving objects requires accurate flow/ego-motion/deskew; without it, far pedestrians moving at 1–2 m/s smear or split across cells, lowering peak score. It also accumulates static near-range clutter/ghosts (e.g., on the window or spray), increasing false positives and creating persistent phantom clusters; temporal accumulation changes the effective object model but may not have been trained with rain+wiper+dirty-window combinations.
4. *Mechanism C — camera fusion / weather coupling.* Adding camera features improves overall/dense cases but in rain/night can inject lens droplets, spray, headlight glare, and wiper occlusions; if fusion is early/concatenation without confidence gating, degraded camera features pollute LiDAR BEV features, producing near-field false positives (8–25 m) after washing/spray. Lens/window droplets at 8–25 m near field are especially likely—they are magnified near-field and weren't in the labelled test set.
5. *Mechanism D — label/evaluation bias.* Dataset labels are dominated by near/mid cars, with sparse far pedestrian labels and possibly missed far-cyclist annotations; the model is optimised for the label distribution and learns priors (car common, pedestrian rare far). Domain shift to the target vehicle (sensor height, calibration, beam pattern, reflectivity) amplifies.
6. *Mechanism E — latency/deployment mismatch.* p99 56 ms > 50 ms budget means the pretrained claimed “real-time” on a different platform or average case; on target SoC, 3D sparse transformer/attention and multi-scan aggregation add cost, and thermal throttling will worsen it. Exceeding latency is itself a safety-relevant regression (reduces stopping margin; p99 at 130 km/h, 56 ms = >2 m extra).
7. *Process failures.* Single-number validation gate; no stratified slices by range/class/weather/time; no ablation isolating voxel size, aggregation, backbone, and fusion; no adversarial/rain/washer scenario in regression suite; evaluation on a dataset distribution unlike the field ODD (speed, sensor); no shadow-mode or canary; latency measured on wrong hardware; no error analysis on false positives/near-field clutter.
**Investigation.**
- Build a stratified scorecard on validation and target-sensor logs: pedestrian/cyclist/debris/small-object recall and precision at 0–30, 30–60, 60–100, 100–150, 150+ m; per weather/lighting; near-field FP/frame by range; ID/velocity/tracking metrics; p99 latency per stage on target SoC; point-on-target histograms; missed-detection visualisation.
- Ablate one factor at a time: old vs new voxel size; backbone (pillars vs sparse transformer) at equal voxel resolution; with/without camera fusion; with/without multi-scan aggregation (and number of scans/motion compensation); with/without wiper/rain augmentation or gating.
- Error analysis: far missed pedestrians—under-threshold score, suppressed by NMS (duplicates on far clusters), merged into ground/background, out-of-ROI, or label missing? Near FP: window droplets/spray, camera glare, ghost tracks, or aggregation of clutter?
- Check training label quality at far range (annotation sparsity, missed boxes, class priors), loss weighting by object size/range, anchor/centre assignment for far small objects, and test-set leakage/overfitting.
**Technical fixes.**
- Representation: revert to smaller voxels in the forward ROI (0.1–0.15 m) or multi-resolution/ROI branch; keep z/point offset features; add a point-level refinement head/keypoints on proposals (PV-RCNN-style) or a range-adaptive high-res far branch; do not collapse to coarse grids.
- Data/training: upweight far/small/rare classes, range-stratified sampling, augment with simulated range-dependent point dropout/density variation, rain/fog/dirty window and wiper/washer scenarios; hard-negative mining for near clutter/ghosts; verify labels and add far-field annotations; add target-vehicle logs to training/validation.
- Temporal aggregation: restrict to static/verified regions, motion-compensate per object with pose/tracking, gate by health/weather/window cleanliness (rain/washer), filter weather ghosts before aggregation, or use fewer scans with lighter fusion.
- Fusion: add reliability gating for camera features (exposure, rain/wiper state, health, photometric consistency), proposal-level cross-attention with projection confidence (TransFusion-style) or cautiously gate image features so degraded camera cannot create near-field FPs; include camera dropout/glare training.
- Smoothing/NMS/tracking: re-tune score thresholds/NMS per range/class, add uncertainty/calibration, and reject short-lived near-field ghost tracks with health/temporal logic (not hard braking on single frames).
- Latency: profile and optimise kernels/sparse ops, restrict ROI, prune queries/scans, quantise, or drop the heaviest branch; re-measure p99 on target SoC under thermal load and worst-case sensor rates.
**Release gate and dataset/process changes.**
Require: (1) stratified acceptance gates (e.g., no >2% absolute drop in pedestrian/cyclist/debris recall at each far-range band and in rain/night; near-field FP/frame not worse; p99 latency within budget on target SoC); (2) statistical confidence intervals and worst-case slices, not only aggregate mAP/NDS; (3) ablation report and failure analysis; (4) scenario tests with wiper/washer/rain/glare/ghosts and fault injection; (5) shadow-mode/canary rollout with leading KPIs (far-object recall samples, near-field ghost FP per km, hard-brake events) and automatic rollback; (6) updated data loop and SOTIF known-unsafe scenarios (far pedestrians in rain, wiper activation); (7) field monitoring to catch any residual regression. Benchmarks like nuScenes/Waymo remain sanity checks, not safety evidence; validate on target-sensor, ODD-stratified data.`,
    checklist: [
      'Explains how aggregate mAP/NDS hides far-range class regression and why validation failed (no stratified gate, label bias, wrong hardware for latency)',
      'Gives plausible mechanisms for far recall loss (voxel dilution, aggregation/temporal mismatch, attention/token sparsity, training priors) and near FP rise (window/spray ghosts, camera/wiper artifacts, aggregation)',
      'Proposes stratified scorecards and ablations per factor plus error analysis',
      'Proposes targeted fixes (multi-res/ROI/point refinement, range-stratified data/augmentation, gated temporal/camera fusion, latency optimization) and hard release gates with shadow/canary/rollback',
    ],
    terms: ['nds', 'map', 'density', 'temporal-aggregation', 'voxelization', 'weather-filtering', 'latency-budget', 'sensor-fusion', 'shadow-mode', 'sotif'],
    refs: ['nuscenes', 'waymo', 'argoverse2', 'voxelnext', 'dsvt', 'ghosts-2026', 'bevfusion'],
    figures: ['fig-range-stratified-recall', 'fig-detection-tree', 'fig-weather-attenuation', 'fig-benchmark-landscape'],
    promptFigure: 'fig-range-stratified-recall',
    tags: ['diagnostic', 'detection', 'regression', 'validation'],
    rubric: [
      ['Identifies metric aggregation/label bias and target-SoC latency mismatch, then explains far-range mechanisms (voxel dilution, aggregation, token sparsity, class priors) and near-FP mechanisms (wiper/spray ghosts, camera fusion, aggregation)', 'Designs stratified evaluation (range/class/weather) plus factor ablations and error analysis', 'Fixes representation/data/fusion/temporal/latency with concrete methods and imposes stratified gates, scenario tests, shadow/canary and rollback'],
      ['Celebrates mAP/NDS gain or only lowers detection thresholds', 'Adds more training epochs without range-stratified evaluation or root-cause ablations'],
    ],
  }),
];
