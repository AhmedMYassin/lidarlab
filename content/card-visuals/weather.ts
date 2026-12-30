import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const weatherVisuals: Record<string, CardVisualConfig> = {
  'weather-attenuation-backscatter': {
    kind: 'slider',
    title: 'Weather attacks returns by attenuation and by backscatter',
    slider: { label: 'Range R through fog/spray', min: 10, max: 150, step: 5, initial: 50, unit: ' m' },
    readouts: (r) => [
      { label: 'Two-way transmission', value: `${(Math.exp(-2 * 0.02 * r) * 100).toFixed(1)}%`, color: 'accent' },
      { label: 'Backscatter veiling', value: r < 30 ? 'Strong near clutter' : r < 80 ? 'Moderate' : 'Signal drowned', color: 'amber' },
      { label: 'Usable range', value: r < 60 ? 'Degraded' : 'Collapsed', color: r < 60 ? 'amber' : 'red' },
    ],
    gauge: {
      label: 'Returned signal relative to clear air',
      min: 0,
      max: 1,
      unit: '',
      zones: [
        { from: 0, to: 0.1, label: 'lost', color: 'red' },
        { from: 0.1, to: 0.5, label: 'degraded', color: 'amber' },
        { from: 0.5, to: 1, label: 'usable', color: 'green' },
      ],
      value: (r) => Math.exp(-2 * 0.02 * r),
    },
    points: [
      'Attenuation: droplets/particles scatter and absorb beam energy, so signal falls exponentially with range (e⁻²ᵅᴿ).',
      'Backscatter: light scattered directly back from particles adds veiling noise and false short/intermediate returns.',
      'Fog and dense spray are worst: strong near backscatter plus rapid attenuation.',
      'Heavy rain, snow and dust differ with drop size, density, wavelength and window accumulation.',
    ],
  },
  'weather-sun': {
    kind: 'flow',
    title: 'Low sun adds broadband background light to the receiver',
    stages: [
      {
        label: 'Solar background',
        sub: 'direct + scattered',
        detail: 'Direct sun or bright sky in the instantaneous FoV adds strong broadband background light; haze, dust and glare off wet road or glass increase veiling.',
      },
      {
        label: 'Receiver impact',
        sub: 'noise floor / saturation',
        detail: 'Linear receivers raise shot noise and can saturate detectors/amplifiers; SPADs raise histogram noise floor and dead-time load, cutting SNR and effective range.',
      },
      {
        label: 'Worst geometry',
        sub: 'low sun into forward FoV',
        detail: 'Low sun is worst because it aligns with a forward-facing sensor and reflects off road surfaces; solar radiance dwarfs LiDAR returns.',
      },
      {
        label: 'Design mitigations',
        sub: 'filter · FoV · HDR',
        detail: 'Narrowband filter matched to a temperature-stable laser, small instantaneous FoV/ROI to exclude the sun disc, HDR/anti-blooming receivers, short gating, 1550 nm lower solar radiance and polarisation rejection.',
        check: 'Software should flag low-SNR/solar-stare conditions and degrade gracefully.',
      },
    ],
  },
  'weather-mutual-interference': {
    kind: 'flow',
    title: 'Mutual LiDAR interference: another pulse looks like your own return',
    stages: [
      {
        label: 'Mechanism',
        sub: 'foreign pulses enter receiver',
        detail: 'Another LiDAR’s pulses reach a direct-ToF receiver and are interpreted as own returns, producing sparse phantom points at timing differences.',
      },
      {
        label: 'Signatures',
        sub: 'fixed PRF vs many sensors',
        detail: 'Fixed/identical PRFs give persistent coherent interference; many sensors look like a raised noise floor, random false points, reduced range or periodic patterns correlated with other vehicles.',
        check: 'FMCW/coded systems correlate only with their own waveform and are more immune.',
      },
      {
        label: 'Sensor-level mitigation',
        sub: 'codes · diversity · gating',
        detail: 'Randomised/pseudo-random PRF or pulse codes, pulse signatures, wavelength diversity, time gating, narrow FoV/spectral filtering, optical baffling and interference detection/blanking.',
      },
      {
        label: 'System & software',
        sub: 'standard · fusion · filters',
        detail: 'Standardised interference-aware waveforms, fleet coordination, spatio-temporal filtering, surface consistency, multi-frame persistence and flagging degraded conditions.',
        check: 'Other road users need not cooperate, so each sensor must be robust on its own.',
      },
    ],
  },
  'weather-diagnose-spray': {
    kind: 'triage',
    title: 'Range drops in spray behind a truck but recovers farther back',
    symptom: 'Following a truck in wet conditions collapses range; dropping farther back restores it.',
    causes: [
      {
        label: 'Airborne spray / road mist',
        status: 'likely',
        evidence: 'Dense droplets behind the truck cause strong near-field backscatter/veiling and rapid two-way attenuation, collapsing far-range SNR. Following distance changes plume density, so range recovers farther back.',
        test: 'Compare left/right/forward sectors and other LiDARs; check persistence when the truck changes lane or distance.',
      },
      {
        label: 'Window contamination',
        status: 'partial',
        evidence: 'Spray can wet the window when following close, adding fixed near-range clutter; contamination alone would be partly persistent independent of truck distance.',
        test: 'Inspect washer/heating state and run a clean-window comparison.',
      },
      {
        label: 'Sensor fault',
        status: 'ruled',
        evidence: 'A detector/emitter fault would not recover simply by increasing following distance or correlate with the truck plume.',
        test: 'Check telemetry, histogram pedestal and behaviour on a dry clear road.',
      },
      {
        label: 'Heavy rain attenuation',
        status: 'partial',
        evidence: 'Rain adds attenuation too, but the spatial pattern tied to the truck and following distance points to airborne spray.',
        test: 'Inspect near-range intensity distribution and weather/season correlation.',
      },
    ],
    firstTest: 'Compare sectors/other LiDARs, vary following distance and inspect histogram/waveform near-range pedestal.',
  },
};
