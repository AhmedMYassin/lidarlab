import type { CardVisualConfig } from '../../src/components/visual/scenes-cards';

export const artifactVisuals: Record<string, CardVisualConfig> = {
  'art-blooming': {
    kind: 'flow',
    title: 'Blooming: a retroreflector overloads the receiver and spills into neighbours',
    stages: [
      {
        label: 'Overload',
        sub: 'retroreflector return',
        detail: 'A retroreflector returns orders of magnitude more photons than diffuse paint, exceeding detector or receiver linear range.',
        check: 'Look for a clipped/pinned intensity seed on the bright target.',
      },
      {
        label: 'Spill',
        sub: 'optical + electrical',
        detail: 'Overload spills into adjacent channels through internal scatter/flare in optics, filters and detector array, and through electrical crosstalk in readout/TDCs; the pulse can stretch in time.',
        check: 'Halo appears on adjacent rows/columns or rings, often symmetric around the seed.',
      },
      {
        label: 'Signature',
        sub: 'halo at same range',
        detail: 'A cluster of spurious points sits around the bright target at nearly the same range, with pinned intensity and sometimes range-direction bias.',
        check: 'Differs from a multipath ghost, which is detached at longer range behind a reflective plane.',
      },
      {
        label: 'Confirm & mitigate',
        sub: 'attenuate or gate',
        detail: 'The halo shrinks or disappears when the reflector is occluded, attenuated, or the sensor uses HDR/gating and anti-blooming isolation.',
        check: 'Mitigate with dynamic range/attenuation, saturation flags and neighbour-aware filtering.',
      },
    ],
  },
  'art-saturation': {
    kind: 'compare',
    title: 'Saturation is the overload state; blooming is the angular spill',
    options: [
      {
        label: 'Saturation',
        headline: 'A component is driven beyond its linear range',
        points: [
          'SPAD dead time, TIA swing, ADC full-scale or clipped intensity counts.',
          'Effects: intensity clipping, pulse stretching (range walk/bias), dead-time loss of later returns, no true amplitude.',
          'Can affect the target itself and stretch the return along range.',
        ],
        meter: { label: 'Direct range effect', value: 'Bias', pct: 78, color: 'amber' },
      },
      {
        label: 'Blooming',
        headline: 'Spatial/angular spread into neighbouring channels',
        points: [
          'Over-strong return leaks into neighbouring pixels/channels through optics or electrical crosstalk.',
          'Produces extra points around the bright target at similar range.',
          'Often caused or worsened by saturation, but optical scattering can bloom without detector saturation.',
        ],
        meter: { label: 'Angular spread', value: 'Halo', pct: 92, color: 'red' },
      },
    ],
    note: 'They co-occur on retroreflectors: saturation is the input overload condition, blooming is the halo manifestation.',
  },
  'art-ghost-multipath': {
    kind: 'flow',
    title: 'Multipath ghost: a longer indirect optical path becomes a duplicate surface',
    stages: [
      {
        label: 'Indirect path',
        sub: 'wet road, glass, metal',
        detail: 'The pulse reaches the receiver via one or more intermediate reflections: wet road to sign, glass facade, metal walls, or sensor window to close object.',
      },
      {
        label: 'Excess path',
        sub: 'ΔR = excess / 2',
        detail: 'The receiver times the whole route. A single short bounce adds only cm–dm of apparent range; a ghost metres behind needs multiple bounces or a farther secondary reflector.',
        check: 'A 2–4 m ghost requires 4–8 m of extra path.',
      },
      {
        label: 'Ghost geometry',
        sub: 'detached duplicate',
        detail: 'The point is placed at greater apparent range, typically behind the reflecting plane, as a mirrored/duplicated/detached surface linked to a strong reflector.',
        check: 'Appears at specific sensor–reflector configurations and moves consistently with the specular surface.',
      },
      {
        label: 'Signatures',
        sub: 'vs blooming',
        detail: 'Often lacks plausible object geometry/intensity, may appear only when wet or near glass, and can repeat. Blooming is instead a halo around the strong target at similar range.',
        check: 'Use ray consistency, temporal geometry and multi-echo cues rather than intensity thresholds.',
      },
    ],
  },
  'art-bloom-vs-ghost-figure': {
    kind: 'compare',
    title: 'Classify the artifact pattern, mechanism and first mitigation',
    options: [
      {
        label: 'A · Blooming',
        headline: 'Clipped seed + adjacent-angle halo at nearly the same range',
        points: [
          'Mechanism: receiver overload and optical/electrical spill into neighbouring channels.',
          'First check clipping/HDR and saturation flags.',
          'Mitigate with dynamic range/attenuation, gating and neighbour/intensity-aware filters.',
        ],
        meter: { label: 'Halo at seed range', value: 'Yes', pct: 90, color: 'amber' },
      },
      {
        label: 'B · Multipath ghost',
        headline: 'Detached duplicate behind the sign, coupled to reflective geometry',
        points: [
          'Mechanism: longer indirect path (multiple bounces or secondary reflector); a single short bounce is only cm–dm.',
          'First check ray consistency and multi-frame geometry.',
          'Mitigate with sensor placement, multi-echo/waveform cues and ray-consistency filters—not intensity thresholds.',
        ],
        meter: { label: 'Detached behind sign', value: 'Yes', pct: 86, color: 'red' },
      },
      {
        label: 'C · Crosstalk / interference',
        headline: 'Sparse isolated points on other channels at nonphysical ranges',
        points: [
          'Mechanism: electrical/optical crosstalk or another emitter, not a coherent surface around the seed.',
          'First check correlation with other emitters and pulse coding.',
          'Mitigate with isolation/shielding, random PRF/pulse codes and spatio-temporal filtering.',
        ],
        meter: { label: 'Coherent surface', value: 'No', pct: 20, color: 'sky' },
      },
    ],
    note: 'Name the geometry relative to the real return first; mechanism and mitigation follow.',
  },
  'art-mixed-pixels': {
    kind: 'slider',
    title: 'A footprint straddling a depth edge creates flying points',
    slider: { label: 'Range R (footprint grows with range)', min: 10, max: 80, step: 5, initial: 30, unit: ' m' },
    readouts: (r) => [
      { label: 'Beam footprint', value: `${(r * 0.175).toFixed(1)} cm`, color: 'sky' },
      { label: 'Contaminated edge band', value: `${(r * 0.175).toFixed(1)} cm`, color: 'amber' },
      { label: 'Flying-point risk', value: r < 25 ? 'Low' : r < 50 ? 'Medium' : 'High', color: r < 25 ? 'green' : r < 50 ? 'amber' : 'red' },
    ],
    gauge: {
      label: 'Footprint / edge band width (cm)',
      min: 0,
      max: 14,
      unit: ' cm',
      zones: [
        { from: 0, to: 3, label: 'clean edge', color: 'green' },
        { from: 3, to: 8, label: 'mixed pixels', color: 'amber' },
        { from: 8, to: 14, label: 'wide smear', color: 'red' },
      ],
      value: (r) => r * 0.175,
    },
    points: [
      'When the spot hits near and far surfaces, the receiver can report one energy-weighted intermediate range.',
      'The contaminated boundary scales with footprint size, which grows with range and divergence.',
      'Multi-echo sensors separate peaks; single-return/blended modes cannot.',
      'Edge-aware/bilateral range-image filtering avoids spreading flying points; naive bilinear upsampling makes it worse.',
    ],
  },
  'art-glass-specular': {
    kind: 'layers',
    title: 'What LiDAR sees through glass and off wet roads or metal',
    layers: [
      {
        label: 'Outer glass surface',
        sub: 'Fresnel reflection at each interface',
        detail: 'Each air–glass interface reflects a few percent of the pulse, so the outer pane is often detectable as a small surface return.',
        check: 'A glass wall may be present as a sparse, low-intensity layer even when the interior is noisy.',
      },
      {
        label: 'Interior returns',
        sub: 'transmitted light behind the pane',
        detail: 'Most light transmits, reflects from interior objects and exits, giving a sparse/noisy see-through cloud behind the facade at the true longer range.',
        check: 'Interior geometry is often incomplete and multipath-corrupted.',
      },
      {
        label: 'Inter-pane ghosts',
        sub: 'multiple reflections between panes',
        detail: 'Reflections between panes or surfaces create multipath ghost layers behind the glass, moving with the reflective geometry.',
        check: 'Use multi-echo/first-return cues and temporal/ray consistency.',
      },
      {
        label: 'Specular metal & wet road',
        sub: 'mirror direction or void',
        detail: 'Smooth metal/wet surfaces reflect most energy away from the receiver. If the mirror geometry misses the sensor the surface is a void; if it aligns (road → sign → sensor) it creates very strong returns and ghosts.',
        check: 'Never treat a void as free space; thin poles and guardrails at grazing angles also drop out.',
      },
    ],
    note: 'Mitigations: multi-echo/first-return selection, retroreflective/polarisation cues and geometry/temporal consistency.',
  },
  'art-data-voids': {
    kind: 'triage',
    title: 'A region has no returns: free space, occlusion, absorption or fault?',
    symptom: 'A region of the point cloud is empty across several frames.',
    causes: [
      {
        label: 'Free / open space',
        status: 'partial',
        evidence: 'No surface within range: sky, open road beyond max range. Rays continue to the range limit with no return.',
        test: 'Check ray-cast geometry and whether range reaches the sensor limit.',
      },
      {
        label: 'Occlusion',
        status: 'likely',
        evidence: 'A closer object blocks the rays, producing a geometric shadow wedge behind it with a visible occluder boundary.',
        test: 'Ray-cast visibility from the sensor and inspect the occluder silhouette.',
      },
      {
        label: 'Absorption / specular',
        status: 'likely',
        evidence: 'Black matte surface drops below threshold, or smooth metal/wet surface reflects away: the surface itself is missing with no other occluder shadow.',
        test: 'Check local intensity, incidence and whether the void persists as viewpoint changes.',
      },
      {
        label: 'Fault / blockage / filter',
        status: 'partial',
        evidence: 'Window dirt/water film, dead channels, laser failure, out-of-FoV blind zone, or an aggressive software filter can remove returns.',
        test: 'Inspect per-channel return-rate maps, health flags, persistence in sensor frame and other sensors.',
      },
    ],
    firstTest: 'Combine ray-cast visibility, per-channel return-rate maps, persistence across motion and a camera/radar cross-check.',
  },
  'art-ego-hood': {
    kind: 'compare',
    title: 'Removing ego-vehicle returns without deleting close real objects',
    options: [
      {
        label: 'Naive range crop',
        headline: 'Simple, but deletes legitimate close objects',
        points: [
          'Drops all points below a fixed range threshold.',
          'Also removes a pedestrian beside the car, a low wall, or a cyclist close to the bumper.',
          'Ignores which points actually lie on the vehicle body.',
        ],
        meter: { label: 'False-deletion risk', value: 'High', pct: 85, color: 'red' },
      },
      {
        label: 'Calibrated mask + persistence',
        headline: 'Remove known body geometry, not everything nearby',
        points: [
          'Static geometric mask in sensor coordinates for body, roof rack, housing, brackets, mirrors and wipers.',
          'Sensor-frame persistence filter: points fixed in sensor coordinates across ego-motion are ego-noise.',
          'Per-point sensor/housing flags plus ROI shapes; account for suspension motion and vehicle variants.',
        ],
        meter: { label: 'Close-object recall', value: 'High', pct: 88, color: 'green' },
      },
    ],
    note: 'Ego-noise is dense, short-range and stationary in sensor frame; masks must not hide objects just outside the mask.',
  },
  'art-diagnose-ghost-behind-sign': {
    kind: 'triage',
    title: 'Cluster behind a retroreflective sign only on wet days',
    symptom: 'A bright halo sits at the sign range, plus a detached cluster 2–4 m behind that moves with the sign only when the road is wet.',
    causes: [
      {
        label: 'Blooming halo',
        status: 'likely',
        evidence: 'High-intensity halo immediately around the sign at ~sign range comes from retroreflector overload and receiver spill.',
        test: 'Check clipping/saturation flags and whether attenuation/HDR shrinks the halo.',
      },
      {
        label: 'Wet-road multipath ghost',
        status: 'likely',
        evidence: 'Detached 2–4 m offset needs 4–8 m excess path: multiple bounces between wet road and sign/roadside surfaces or a secondary reflector. Wet asphalt turns specular.',
        test: 'Compare wet vs dry track and multi-echo/waveform peaks; ghost tracks the sign and disappears when dry.',
      },
      {
        label: 'Single short bounce',
        status: 'ruled',
        evidence: 'A single road-to-sign bounce adds only cm–dm of apparent range, far short of 2–4 m.',
        test: 'Compute expected excess path from scene geometry.',
      },
      {
        label: 'Sensor fault',
        status: 'ruled',
        evidence: 'A detector/readout fault would not couple to sign geometry and road wetness.',
        test: 'Check health telemetry and whether the cluster tracks the sign.',
      },
    ],
    firstTest: 'Run wet/dry A/B and inspect multi-echo peaks; check halo saturation flags and ghost ray geometry.',
  },
};
