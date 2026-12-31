import { lab } from './labs-helpers';

/** Labs part B: optics design choice, artifact incident, rotated NMS, tracking, calibration. */
export const labsPartB = [
  lab({
    id: 'lab-optics-905-1550-select',
    family: 'optics-link-budget',
    kind: 'design',
    level: 4,
    title: 'Should the 250 m highway LiDAR go 1550 nm? A link-budget and eye-safety decision',
    scenario:
      'A programme needs 250 m detection on 10% targets in clear-to-light-rain conditions at ≥10 Hz and insists on Class 1 eye safety. The system architect proposes switching from 905 nm to 1550 nm because “eye safety lets us use far more pulse energy, so we get range for free”. The vehicle has a 30 mm aperture budget in the current housing (can grow to 40 mm), 25 W sensor power budget, and cost target that suits mature 905 nm silicon receivers. FoV is a 120° × 25° forward sector scanned with an ROI.',
    prompt:
      'Evaluate the claim quantitatively. Compare both wavelengths across eye-safety physics, received photons per pulse energy, solar background, detector options and noise, laser source/thermal efficiency, and optics. State what 1550 nm buys, what it costs, and give a decision rule for choosing each.',
    hints: [
      'Photon energy at 1550 nm is lower than at 905 nm (more photons per joule), so do not forget that factor when comparing equal pulse energy.',
      'Eye-safety limits differ because 1550 nm is absorbed by the cornea/lens while 905 nm reaches the retina. Higher allowable energy does not mean unlimited energy—Class 1 still depends on pulse length, repetition rate, aperture, and scanning.',
      'Solar spectral irradiance near 1550 nm is lower than near 905 nm, which reduces background shot noise; but InGaAs/Ge detectors are noisier/costlier and fiber/amplifier lasers are less efficient.',
    ],
    modelAnswer: `**1. Eye safety is a real but bounded advantage.** At 905 nm, retinal hazard restricts Class 1 pulse energy for ns pulses to roughly the sub-microjoule range (exact limit depends on pulse duration, PRF, apparent source size, and whether the beam is scanned/collimated; IEC 60825-1 evaluation is mandatory). At 1550 nm the cornea/lens absorbs before the retina, so the MPE/AEL for comparable pulses is far higher—commonly tens to hundreds of times more permitted energy depending on conditions—but it is still bounded: high pulse energy still needs Class 1 analysis for the collimated output, scanning motion, faults, and maintenance/service modes. So 1550 nm buys **more energy headroom**, not “no eye-safety constraint”.
**2. Link-budget comparison at equal assumptions.** Received energy $E_{rx}\\propto E_p\\,\\rho A_r/R^2\\,T_{rt}$ for a beam-filling target. Per joule of emitted pulse energy, 1550 nm produces ~1.71× more photons ($E_{ph}=hc/\\lambda$: 1.28 vs 2.195 × 10⁻¹⁹ J). If eye safety permits, say, 3–10× the pulse energy at 1550 nm, the received photon advantage could be ~5–17× before detector differences. But that gain must be multiplied by the detector term: silicon SPAD/APD/SiPM at 905 nm can have tens of percent PDE (SPAD arrays ~10–30% system-level, APDs moderate excess noise); 1550 nm InGaAs/Ge APDs have lower useful gain/noise and much higher dark current, and 1550 nm SPADs (InGaAs, upconversion, or Ge-on-Si) are less mature with lower PDE and higher dark counts. The net link-budget gain is smaller than the raw energy ratio—bench measurements are required.
**3. Background and spectrum.** Solar spectral irradiance falls toward 1550 nm and atmospheric absorption bands (water vapour/CO₂) can suppress solar background further; 905 nm sits in a relatively high-solar band. Narrowband filtering works at both wavelengths (1550 nm filters are available but need stable laser wavelength). Lower background improves SNR in daytime, especially when signal is weak; this is a secondary benefit of 1550 nm. But water absorption around 1550 nm is also a two-way signal penalty in rain, fog, road spray and on wet targets—it is not a free win for bad weather, so spray/fog range must be measured for both bands. Laser wavelength drift with temperature still matters for both.
**4. Sources, efficiency, thermal.** 905 nm EELs/VCSELs are mature, efficient (~30–50% wall-plug, multi-junction EELs give high peak power), and cheap; thermal load is manageable. 1550 nm requires InGaAs/InP-based diode lasers plus fiber amplifiers/MOPA, or expensive high-power sources; wall-plug efficiency is often ~10–15% or less, with pump/amplifier heat, fiber management, isolators, and vibration/thermal sensitivity. Higher allowed pulse energy generates more heat per pulse and more drive current, affecting the 25 W budget and housing thermal design. 1550 nm optics (lenses, coatings, windows) are more expensive and alignment-critical.
**5. Where the system integrates.** A 30 mm aperture budget is modest; at 250 m a beam-filling 10% target returns few photons even with µJ pulses. Options at 905 nm: grow aperture to 40 mm (+78% signal ∝ area), stack pulses/ROI dwell, increase pulse energy within the Class 1 envelope using multi-junction EELs and narrow beams, and use efficient silicon SPAD/SiPM receivers. At 1550 nm: exploit higher permitted energy and lower background, but pay in source/detector cost, power, and maturity. A 120° × 25° scanned ROI means beam quality/etendue and source brightness matter; 1550 nm fiber MOPA has excellent beam quality for a tight ROI spot, while 905 nm EELs need fast-axis collimation and diffraction-limited optics.
**6. Decision rule.**
- *Choose 905 nm* when the 250 m link budget closes with ≤40 mm aperture, silicon detector PDE/noise, Class 1-compliant EEL/VCSEL pulse energy, and ROI/stacking within the frame/thermal budget; when cost, supply chain, power, and maturity dominate; and when range can be met with a slightly larger aperture or more pulses.
- *Choose 1550 nm* when the required 250 m (or longer) signal cannot be reached at 905 nm within Class 1 limits/thermal/power even with 40 mm aperture and ROI dwell; when lower solar background and eye-safety margin are decisive in bright-sun daytime SNR; and when the programme can absorb the cost, power, and supply-chain risk of fiber/amplifier sources and InGaAs-class receivers. It is especially plausible for premium long-range L3 vehicles with larger aperture and higher power budget.
- *Reject the “range for free” claim:* show a spreadsheet/compute of photons at 250 m for both paths: $E_{rx}(\\lambda)=E_p\\,\\rho A_r T_{rt}/(\\pi R^2)$; photons $=E_{rx}/E_{ph}(\\lambda)$; multiply by detector PDE/SNR; then compare with the 10σ detection threshold and required accumulation. The decision should follow from that table plus measured eye-safety and detector data, not from wavelength alone.
**7. What to measure before committing.** Class 1 AEL/MPE analysis for both source designs (including scanning, faults, and service); knee/ROI SNR at 250 m on 10% target and dark targets in bright sun, rain/spray; InGaAs/Ge/upconversion SPAD vs silicon PDE, dark-count/noise, and temperature behaviour; wall-plug efficiency and thermal dissipation at the required PRF/energy; and multi-sensor interference (1550 and 905 nm can coexist; optical filters must reject the other band if feasible).`,
    checklist: [
      'Explains why 1550 nm permits more pulse energy (ocular absorption) yet still has finite Class 1 limits, while 905 nm is retina-limited',
      'Computes/compares received photons including λ-dependent photon energy, aperture scaling, and detector PDE/noise rather than energy alone',
      'Covers solar background, source efficiency/heat, detector material maturity/cost, and beam quality/optics',
      'Gives a falsifiable decision rule and a pre-commitment measurement list (Class 1 analysis, 250 m SNR, detector/thermal data)',
    ],
    terms: ['905-nm', '1550-nm', 'eye-safety', 'link-budget', 'receiver-aperture', 'background-light', 'spde', 'spad', 'fiber-laser', 'mpe'],
    refs: ['spie-concepts', 'lidar-review', 'iec-60825', 'siphotonics-lidar'],
    figures: ['fig-range-equation', 'fig-emitter-families', 'fig-detector-families'],
    promptFigure: 'fig-emitter-families',
    tags: ['design', 'optics', 'wavelength', 'trade-study'],
    rubric: [
      ['Quantifies both paths from the link budget (including photon energy vs wavelength, aperture, detector PDE/noise, solar background) and explains bounded eye-safety advantage', 'Accounts for source efficiency/heat, detector maturity/cost, and beam quality, then gives a clear decision rule and measurements to de-risk'],
      ['Asserts 1550 nm gives more range automatically because of eye safety', 'Ignores detector differences, background, thermal/power, or the finite Class 1 limit'],
    ],
  }),

  lab({
    id: 'lab-incident-museum-glass-ghost',
    family: 'artifacts',
    kind: 'incident',
    level: 4,
    title: 'Postmortem: robotaxi phantom brakes in front of glass shopfronts at dusk',
    scenario:
      'An L4 robotaxi operates in a downtown museum district. Over 9 days it logs three unnecessary hard-brake events (deceleration up to 0.55 g, no collision) at the same 200 m stretch at dusk. Each time the perception trace shows a dense point cluster forming 1.5–3 m behind a glass shopfront at ranges 14–22 m, tracked as a “pedestrian/unknown obstacle” for 0.6–1.0 s before the emergency brake. The camera shows bright interior displays and mannequins behind the glass; on two events the glass reflects the ego vehicle’s own headlights and adjacent street trees. The LiDAR is clean and reports no health DTCs. Weather is dry; spare LiDAR returns show a secondary “ghost wall” beyond the glass at roughly the same lateral position. A previous release lowered the planner’s brake threshold for “uncertain obstacles” after a safety review.',
    prompt:
      'Lead the incident review: separate facts from hypotheses, construct the technical failure chain, identify contributing factors beyond the LiDAR (perception, tracking, planner, validation, release process), and propose immediate containment, permanent fixes, and verification. What evidence would you pull next?',
    hints: [
      'Glass produces specular reflection and multipath: some pulses reflect off the pane and return after an extra path; some transmit through and return from interior objects, appearing behind the glass. Both are physically plausible “obstacles” unless modelled.',
      'A cluster that persists for 0.6–1.0 s can be picked up by a tracker and treated as a real object; check whether the tracker’s confirmation/velocity logic and the planner’s uncertainty threshold interacted.',
      'The brake-threshold change may have been safe for true positives but changed the false-positive tolerance; look for missing counterfactuals in validation and SOTIF scenario coverage.',
    ],
    modelAnswer: `**Immediate actions.** Preserve all logs and raw LiDAR/camera returns around the three events (sensor frames, per-point intensity/range, detection/track outputs, planner state, vehicle speed, braking commands, software/calibration versions). No injuries, but events are safety-relevant near-misses: report internally per safety process, contain by geofencing/limiting speed or requiring confirmation at the affected location(s) and possibly reverting the planner threshold change until understood; inspect whether similar glass-fronted locations exist across the ODD.
**Facts vs hypotheses.** *Facts:* repeated events at one location/dusk; clusters behind glass plane; camera sees interior objects and reflections; LiDAR health normal; secondary returns beyond the glass; planner threshold recently lowered. *Hypotheses to test:* (a) multipath/specular returns + interior transmissions create dense clusters that the detector classifies as pedestrian/unknown with moderate score; (b) tracker confirmation logic promotes the persistent cluster; (c) planner brakes on an uncertain track because threshold was lowered; (d) the predecessor system or an alert driver would have ignored/cautiously filtered it; (e) dusk interior lighting through glass creates additional camera/lidar ghost signals; (f) the location is under-represented in training/validation (no glass-front scenario) and in the SOTIF known-unsafe set; (g) LiDAR–camera fusion lacks a “transparent surface” consistency check (e.g., LiDAR points behind a glass plane with camera showing reflected/transmitted scene).
**Technical failure chain.** (1) Physics: at dusk, glass pane + bright interior + reflections produce returns from the pane, from interior objects (transmitted pulse, extra optical path), and from multipath reflections (reflection inside/outside); intensities vary, and returns appear *behind* the facade plane. (2) Point cloud/preprocessing: these returns form coherent clusters (no rain clutter to remove), possibly combined with camera features or learned features; ghost filtering tuned for rain/snow or isolated outliers doesn’t recognise a structured glass ghost. (3) Detection: the box/class head sees a pedestrian/unknown-sized cluster with medium confidence; a single-frame detection is plausible because the data doesn’t encode transparency/multipath context. (4) Tracking: temporal persistence for 0.6–1.0 s confirms a track; velocity ~0 for the static ghost, which makes it look like a stationary obstacle in the path ahead. (5) Planner: with the lowered “uncertain obstacle” threshold, a plausible track in the ego path triggers an emergency brake; there is no cross-check against geometry/physics (e.g. camera depth disappearance, interior context, free-space continuity, radar return absent). (6) System/validation: SOTIF scenario for glass/multipath/dusk wasn’t in known-unsafe scenarios or regression tests; field monitoring had no trigger/metric for repeated location-specific brakes (three events over nine days should have trended); release process did not re-evaluate false-positive tolerance on existing safety monitors when the planner threshold was lowered.
**Contributing factors.** Physics (glass specular/transmission); sensing (no polarization/waveform/multi-echo disambiguation; LiDAR sees only geometry); representation (no transparent-surface/free-space consistency with camera); algorithm (detector over-confident on structured ghost; tracker confirms static ghost; planner over-sensitive); validation/data (downtown dusk glass-fronted scenes absent from dataset; sim didn’t model glass multipath/transmission; test scenarios missed); process (release risk assessment for threshold change, missing field monitoring/geofence loop, no SOTIF update); possibly HMI/ops (no review of repeated brakes).
**Evidence to pull.** Raw per-point data for the three events at the clusters (range, intensity, multi-echo, angle/distance relative to glass plane); camera frames (reflections/mannequins); calibration/health logs; detector confidences, feature attribution if available; tracker history, confirmation counts and covariance; planner state/cost/decision; release diff and safety review notes; maps of the location and other glass-fronted locations; fleet events across all vehicles (near-brakes, disengagements) around the same time; shadow-mode comparisons with previous planner thresholds.
**Permanent fixes (layered).**
1. *Scenario/ODD:* geofence or annotate glass-fronted zones for cautious handling; add to validation scenario library (glass, mirrored façades, bus shelters, reflective windows, dusk/headlight reflections).
2. *Sensing/data:* evaluate polarisation/return-intensity/multi-echo/waveform features for glass rejection; add glass/multipath/transmission simulation and real data collection to training; hard-negative mining of interior objects and reflections; check better LiDAR/camera fusion consistency (camera sees no physically consistent object/depth behind glass; optical-flow/reflection cues).
3. *Perception:* ghost/multipath classifier using range/intensity patterns and spatial context; detect planar transparent surfaces and flag points behind glass as uncertain; calibrate confidence/uncertainty so ghost clusters are not high confidence; add consistency checks between free-space/occupancy and detections.
4. *Tracking/planner:* require multi-sensor/corroborated evidence or stronger confirmation for “uncertain obstacle” hard brakes; make planner braking cost-based/comfort-bounded; never emergency-brake on a single uncertain modality track with no physical corroboration (use radar/occupancy/camera consistency); keep fail-safe braking for certain imminent collision cases.
5. *Release/monitoring:* add field KPI for hard brakes/phantom brakes per km with location clustering; trigger alerts and automated data capture; require sign-off on false-positive safety impact for threshold changes; enable shadow/canary rollout and rollback; update SOTIF known-unsafe list and safety case.
**Verification.** Reproduce the event with logged raw data in simulation/replay; demonstrate detector/tracker/planner do not emit an emergency stop for the glass ghosts; run new scenario tests at multiple glass-fronted sites, dusk/night, with mannequins/displays, wet glass; test real vehicles in shadow mode before re-enabling; confirm no regression on true-negative braking for real pedestrians behind/inside display windows and no regression for true obstacles; track post-change field metrics and add a location-based feedback loop. Close the incident with documented evidence and residual-risk acceptance.`,
    checklist: [
      'Separates facts/hypotheses, preserves data, and specifies containment (geofence/revert threshold/limit speed) and reporting',
      'Traces physics (glass transmission/specular multipath) → structured ghost clusters → detector confidence → tracker confirmation → planner hard brake',
      'Names contributing factors across data/validation, fusion/consistency, planner threshold release, field monitoring, and SOTIF',
      'Proposes layered fixes (geofence/scenario, sensing/features, perception ghost filtering/uncertainty, tracking/planner corroboration, release/monitoring) and verification via replay/shadow mode/SOTIF',
    ],
    terms: ['ghost', 'multipath', 'glass-penetration', 'transparent-surface', 'veiling', 'sensor-fusion', 'sotif', 'shadow-mode', 'data-loop', 'failure-analysis'],
    refs: ['ghosts-2026', 'nchrp-748', 'udf-denoising', 'iso-21448', 'fdiir'],
    figures: ['fig-glass-multipath', 'fig-blooming-vs-ghost', 'fig-data-loop'],
    promptFigure: 'fig-glass-multipath',
    tags: ['incident', 'artifacts', 'multipath', 'postmortem', 'l4'],
    rubric: [
      ['Explains glass transmission/specular multipath as the physical source and traces it through detection, tracking, planner threshold, and validation/release processes', 'Provides evidence to pull, immediate containment, layered permanent fixes across data/perception/planner/monitoring, and repeatable verification with shadow mode and SOTIF update'],
      ['Calls it a random LiDAR glitch and proposes only more training data', 'Ignores tracker/planner interaction or fails to contain the fleet/location'],
    ],
  }),

  lab({
    id: 'lab-code-rotated-nms',
    family: 'detection',
    kind: 'code',
    level: 3,
    title: 'Code rotated BEV IoU and NMS; show why axis-aligned suppression fails',
    scenario:
      'Your team’s post-processing uses axis-aligned 2D IoU for NMS on 3D boxes. On a diagonal row of parked cars, every other car disappears; on a long truck at yaw, duplicate boxes survive. You have proposed switching to rotated BEV IoU with class-specific thresholds and want a reference implementation and tests before touching the C++/SoC code.',
    prompt:
      'Implement rotated box corners, convex-polygon clipping (Sutherland–Hodgman), polygon area, rotated IoU, and greedy NMS in Python using numpy only. Generate a diagonal line of parked cars at 45°, a long truck at 30° yaw with two overlapping detections, and compare axis-aligned vs rotated NMS at IoU thresholds 0.3, 0.5, 0.7. Report what survives and explain the threshold trade-off.',
    code: {
      language: 'python',
      caption: 'Reference-quality starter: rotated BEV IoU and greedy NMS (numpy only)',
      content: `import numpy as np

def box_corners(box):
    # box = (cx, cy, length, width, yaw_rad); length along heading
    cx, cy, L, W, yaw = box
    c, s = np.cos(yaw), np.sin(yaw)
    R = np.array([[c, -s], [s, c]])
    # counter-clockwise order so the interior is on the left of each directed edge
    local = np.array([[L/2, -W/2], [L/2, W/2], [-L/2, W/2], [-L/2, -W/2]])
    return local @ R.T + np.array([cx, cy])

def _clip(poly, a, b):
    # keep the part of polygon on the left of directed edge a -> b
    out = []
    if len(poly) == 0:
        return out
    edge = b - a
    def side(p):
        return edge[0] * (p[1] - a[1]) - edge[1] * (p[0] - a[0])
    for i in range(len(poly)):
        p, q = poly[i], poly[(i + 1) % len(poly)]
        sp, sq = side(p), side(q)
        if sp >= 0:
            out.append(p)
        if (sp > 0 and sq < 0) or (sp < 0 and sq > 0):
            t = sp / (sp - sq)
            out.append(p + t * (q - p))
    return out

def poly_area(poly):
    if len(poly) < 3:
        return 0.0
    x = np.array([p[0] for p in poly]); y = np.array([p[1] for p in poly])
    return 0.5 * abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))

def rotated_iou(box_a, box_b):
    A, B = box_corners(box_a), box_corners(box_b)
    inter = A
    for i in range(4):
        inter = _clip(inter, B[i], B[(i + 1) % 4])
        if len(inter) == 0:
            break
    ia = poly_area(inter)
    return ia / (poly_area(A) + poly_area(B) - ia + 1e-12)

def nms(boxes, scores, iou_thr=0.5, iou_fn=rotated_iou):
    order = np.argsort(scores)[::-1]
    keep = []
    while len(order):
        i = int(order[0]); keep.append(i)
        rest = []
        for j in order[1:]:
            j = int(j)
            if iou_fn(boxes[i], boxes[j]) <= iou_thr:
                rest.append(j)
        order = np.array(rest, dtype=int)
    return keep

def axis_aligned_iou(a, b):
    # treat each rotated box by its axis-aligned extent only
    ca, cb = box_corners(a), box_corners(b)
    ax0, ay0 = ca.min(0); ax1, ay1 = ca.max(0)
    bx0, by0 = cb.min(0); bx1, by1 = cb.max(0)
    ix = max(0.0, min(ax1, bx1) - max(ax0, bx0))
    iy = max(0.0, min(ay1, by1) - max(ay0, by0))
    inter = ix * iy
    aa = (ax1 - ax0) * (ay1 - ay0); ab = (bx1 - bx0) * (by1 - by0)
    return inter / (aa + ab - inter + 1e-12) if inter > 0 else 0.0

if __name__ == '__main__':
    # diagonal row of parked cars, 45 deg yaw, 5.2 m centre spacing along heading
    # (4.5 m car length + 0.7 m gap, so the boxes are genuinely disjoint)
    yaw = np.pi / 4
    spacing = 5.2
    cars = [(k * spacing * np.cos(yaw), k * spacing * np.sin(yaw), 4.5, 1.9, yaw) for k in range(5)]
    scores = [0.95, 0.93, 0.92, 0.90, 0.88]
    print('rotated iou(0,1)=', round(rotated_iou(cars[0], cars[1]), 3),
          'axis-aligned=', round(axis_aligned_iou(cars[0], cars[1]), 3))
    for thr in (0.3, 0.5, 0.7):
        print(thr, 'rotated keep', nms(cars, scores, thr), 'axis keep',
              nms(cars, scores, thr, axis_aligned_iou))
    truck = [(0.0, 0.0, 12.0, 2.5, np.deg2rad(30)),
             (0.4, 0.3, 12.5, 2.5, np.deg2rad(32))]
    print('truck rotated iou=', round(rotated_iou(truck[0], truck[1]), 3))
`,
    },
    hints: [
      'Cross product sign determines which side of an edge a point is on; ensure corners are consistently clockwise or counter-clockwise.',
      'Axis-aligned bounding extents of a 45° rotated 4.5 × 1.9 m car are about 4.5 m on each side (≈ 20 m² vs 8.55 m² real area), so extents overlap even when the rotated boxes do not.',
      'Test against a brute-force rasterised IoU or shapely on random boxes; verify threshold behaviour by class/size.',
    ],
    modelAnswer: `**What the starter implements.** \`box_corners\` builds the four corners around the centre in a local frame then rotates by yaw. The corners must be **counter-clockwise** so that \`_clip\` (Sutherland–Hodgman clipping of polygon A against each directed edge of B, keeping the left half-plane) keeps the interior; a clockwise ordering makes the “inside” test backwards and can return zero intersection even for identical boxes. \`rotated_iou\` intersects A with B’s edges, computes area via the shoelace formula, and returns intersection over union. \`nms\` sorts by score and suppresses any box whose IoU with a kept box exceeds the threshold. \`axis_aligned_iou\` approximates each rotated box by its axis-aligned extent—illustrating the bug in the naive pipeline.
**Expected numbers/behaviour.** For a 4.5 m × 1.9 m car at 45°, the axis-aligned bounding square is ≈ (4.5 + 1.9)/√2 ≈ 4.53 m on a side → area ≈ 20.5 m² versus true 8.55 m². The starter places five cars 5.2 m apart along the 45° heading direction (4.5 m car length + 0.7 m gap), so the rotated boxes are genuinely disjoint: **rotated IoU ≈ 0**, and rotated NMS keeps all five at 0.3, 0.5, and 0.7. Axis-aligned extents overestimate overlap—the two 4.53 m squares overlap by ≈0.85 m on each axis (intersection ≈0.72 m², IoU ≈0.018)—which is still below 0.3 at this legal parking gap, so axis-aligned NMS also keeps all five here; the naive failure appears when cars are closer or when boxes are only partially overlapping, where the inflated extents can cross threshold while true rotated overlap is small. (The original starter’s 2.0 m spacing along the diagonal made the cars genuinely overlap—2.0 m < 4.5 m—so that earlier case was not a valid illustration of axis-aligned failure.) **Key test:** always check that expected rotated IoU matches the geometry before blaming NMS; use identical boxes → IoU 1, disjoint boxes → IoU 0, and a hand-computed partial overlap against a reference.
For the long truck (12 m × 2.5 m at 30–32° yaw, shifted 0.4 m/0.3 m), rotated BEV IoU is high (roughly 0.8–0.9), so rotated NMS at 0.5–0.7 suppresses the duplicate; axis-aligned extents also overlap there, but the real issue for long objects is that a 0.5–1 m offset along the length still yields high IoU, so a high threshold may leave duplicates while a low threshold may suppress a genuinely adjacent car. Height/3D IoU matters when a pedestrian stands next to a car or a pole in front of a sign: BEV NMS can suppress a different-height object sharing the same footprint, so class-aware 3D/footprint-aware logic or centre-distance checks are needed.
**Practical recommendations.**
- Use rotated BEV IoU for 3D NMS on yawed objects; consider 3D IoU/GIoU or rotated BEV IoU + height check when overlapping vertical objects occur. Use class-specific thresholds (pedestrian/cyclist vs car/truck) and size-aware variants (long trucks need tighter duplicate handling, not a single global threshold).
- Vectorise/optimise for the target SoC (precompute corners, bounding-circle prefilter, fewer polygon clips); for embedded C++ use fixed-size arrays and integer/fixed-point arithmetic, and exhaustively test degenerate cases (identical boxes, touching edges, collinear clipping, zero-area intersections, numerical epsilon).
- Consider soft-NMS, DIoU/CIoU, or NMS-free centre/query heads (CenterPoint-style peak extraction) where duplicate suppression is a bottleneck; evaluate on rotated objects, long trucks, dense parked rows, and overlapping pedestrian-with-car scenes across range bands—not only overall mAP.
- Functionally verify the implementation against a reference (shapely/rasterisation) on randomised boxes and record max absolute IoU error before deploying.`,
    checklist: [
      'Implements correct box corners, polygon clipping for convex intersection, shoelace area, rotated IoU and greedy NMS',
      'Demonstrates that axis-aligned IoU overestimates overlap at 45°, checks fair spacing where rotated boxes are disjoint, and explains threshold/geometry trade-offs',
      'Shows the truck duplicate is suppressed and discusses threshold sensitivity for long/small/overlapping objects',
      'Validates against a reference/raster IoU and notes SoC optimisation, degenerate cases, and class/3D-aware thresholds',
    ],
    terms: ['nms', 'iou', 'rotated-iou', 'bounding-box', 'anchor', 'centerpoint'],
    refs: ['pointpillars', 'detection-survey', 'centerpoint', 'pvrcnn'],
    figures: ['fig-anchors-nms', 'fig-detection-tree'],
    promptFigure: 'fig-anchors-nms',
    tags: ['code', 'detection', 'nms', 'geometry'],
    rubric: [
      ['Code implements rotated corner generation, convex clipping/area, rotated IoU and score-sorted NMS; tests compare against axis-aligned IoU and demonstrate the parked-row and truck cases', 'Explains definitional/geometry bugs (including fair test spacing), threshold/size/class trade-offs, and validation against a reference'],
      ['Uses an axis-aligned IoU for rotated boxes or suppresses boxes by centre distance only', 'Leaves polygon clipping untested and ignores degenerate cases/threshold tuning'],
    ],
  }),

  lab({
    id: 'lab-kalman-hungarian-code',
    family: 'segmentation-tracking',
    kind: 'code',
    level: 3,
    title: 'Code a constant-velocity Kalman tracker with Hungarian association and a 4-frame occlusion',
    scenario:
      'You are prototyping 3D multi-object tracking in Python before porting to C++. Detections arrive at 10 Hz as (x, y, vx, vy) boxes; one simulated car is occluded for 4 frames (0.4 s) behind a truck while travelling at 20 m/s; another makes a lane change. A naive nearest-neighbour tracker with a 2-frame coast window and IoU-only association swaps IDs and creates a new zero-velocity track on reappearance.',
    prompt:
      'Implement a 2D constant-velocity Kalman filter (state [x, y, vx, vy]), predict and update steps, a Mahalanobis/IoU gating cost, and Hungarian assignment (scipy or your own). Manage track states (tentative, confirmed, coasted, deleted), then run a simulation with occlusion and report position/velocity RMSE, ID switches, and the effect of coast length and process noise.',
    code: {
      language: 'python',
      caption: 'Starter: constant-velocity Kalman filter + gated Hungarian assignment',
      content: `import numpy as np
from scipy.optimize import linear_sum_assignment

DT = 0.1

class CVKalman:
    def __init__(self, z, dt=DT):
        self.x = np.array([z[0], z[1], 0.0, 0.0])
        self.P = np.diag([1.0, 1.0, 25.0, 25.0])
        self.F = np.array([[1, 0, dt, 0], [0, 1, 0, dt],
                           [0, 0, 1, 0], [0, 0, 0, 1]], float)
        self.H = np.array([[1, 0, 0, 0], [0, 1, 0, 0]], float)
        # process noise from acceleration ~ 2 m/s^2
        q = 2.0 ** 2
        G = np.array([[0.5 * dt * dt, 0], [0, 0.5 * dt * dt],
                      [dt, 0], [0, dt]])
        self.Q = G @ G.T * q
        self.R = np.diag([0.15 ** 2, 0.15 ** 2])

    def predict(self):
        self.x = self.F @ self.x
        self.P = self.F @ self.P @ self.F.T + self.Q
        return self.x

    def update(self, z):
        z = np.asarray(z, float)
        y = z - self.H @ self.x
        S = self.H @ self.P @ self.H.T + self.R
        K = self.P @ self.H.T @ np.linalg.inv(S)
        self.x = self.x + K @ y
        self.P = (np.eye(4) - K @ self.H) @ self.P
        return float(y @ np.linalg.inv(S) @ y)  # squared Mahalanobis

class Track:
    _next = 1
    def __init__(self, z, frame):
        self.id = Track._next; Track._next += 1
        self.kf = CVKalman(z)
        self.hits = 1; self.misses = 0; self.age = 0
        self.confirmed = False; self.last_seen = frame
        self.vx_hist = []
    def state(self):
        return self.kf.x.copy()

def associate(tracks, dets, gate_chi2=9.21, coast=5):
    # returns matched (track_idx, det_idx), unmatched track idx, unmatched det idx
    cost = np.full((len(tracks), len(dets)), 1e6)
    for i, tr in enumerate(tracks):
        x = tr.kf.predict()
        S = tr.kf.H @ tr.kf.P @ tr.kf.H.T + tr.kf.R
        Sinv = np.linalg.inv(S)
        for j, z in enumerate(dets):
            y = np.asarray(z) - tr.kf.H @ x
            d2 = float(y @ Sinv @ y)
            if d2 <= gate_chi2:          # 95% chi-square, 2 dof
                cost[i, j] = d2
    rows, cols = linear_sum_assignment(cost)
    matched = [(i, j) for i, j in zip(rows, cols) if cost[i, j] < 1e5]
    mt = {i for i, _ in matched}; md = {j for _, j in matched}
    return matched, [i for i in range(len(tracks)) if i not in mt], \\
           [j for j in range(len(dets)) if j not in md]

# TODO: simulate cars, call predict/associate/update each frame,
# confirm after 3 hits, coast up to N frames, delete afterwards,
# and compute ID switches + position/velocity RMSE against ground truth.
`,
    },
    hints: [
      'Predict every track before association; the predicted position (not the last measurement) is what re-associates an occluded object.',
      'Mahalanobis distance automatically widens the gate as covariance grows during coasting; combine with an IoU gate for well-observed boxes but do not rely on IoU alone after a gap.',
      'tentative tracks should not feed the planner until confirmed; a re-associated track should retain its ID and covariance/velocity history.',
    ],
    modelAnswer: `**Algorithm design.** State per track: $x=[p_x,p_y,v_x,v_y]^\\top$; constant-velocity transition $F$ with $dt=0.1$ s; process noise $Q$ from unmodelled acceleration (manoeuvre/braking) using $G$ as in the starter; measurement $z=[p_x,p_y]$ with $R=\\sigma_p^2 I$ (e.g. σ = 0.15 m detection noise). **Predict** every frame: $x^- = Fx$, $P^- = FPF^\\top+Q$ (covariance grows while occluded). **Associate**: compute innovation $y=z-Hx^-$, innovation covariance $S=HP^-H^\\top+R$, squared Mahalanobis distance $d^2=y^\\top S^{-1} y$; gate with $\\chi^2_2$ threshold (9.21 for 95%). Optionally multiply/add an IoU or class/geometry term for well-measured overlapping boxes, but the covariance-aware Mahalanobis gate is the key to re-association after gaps. Solve one-to-one assignment with the Hungarian algorithm; handle unmatched tracks/detections. **Update** matched tracks with the Kalman gain; unmatched tracks coast (increment misses, keep predicted state and growing $P$); unmatched detections spawn tentative tracks. **Lifecycle**: confirm after N hits (e.g. 3 consistent hits within M frames), delete after coast > N_max (e.g. 5–15 frames / 0.5–1.5 s) or if covariance/velocity becomes implausible; optionally keep a small gallery of lost tracks for re-identification.
**Simulation results to expect.** Car A at 20 m/s occluded behind a truck for 4 frames (0.4 s): with coast window 2 frames (old naive tracker), the track is deleted; on reappearance the shifted box (~8 m farther at 20 m/s! Wait, 20 m/s × 0.4 s = 8 m) cannot match any coasting track, so a new ID is created with velocity 0 that then converges after 3 detections—another ID switch/false “stationary” hazard. With a 5+ frame coast window and prediction, the old track’s predicted position sits ≈8 m ahead with enlarged covariance; Mahalanobis gating (which widens as P grows) associates the reappearing detection, preserving ID and velocity (velocity uncertainty slightly higher until updated). Report ID switches (should be 0), position/velocity RMSE against ground truth, and track confirmation latency. For the lane-changing car, constant-velocity process noise Q too small will lag/split the track; increasing acceleration process noise (or using a CTRV/imm model) improves association/velocity RMSE at the cost of noisier velocity when observations are sparse. Show a table of parameter sweeps (coast length 2 vs 5 vs 10; q = 0.5, 2, 5 m/s²) on ID switches vs velocity RMSE.
**Production notes.** Porting to C++: fixed-size matrices, avoid dynamic allocations, use consistent floating point; gate thresholds calibrated per class/range; handle asynchronous sensor timestamps (predict to detection timestamp, not frame index); feed track age/uncertainty/confirmed status to the planner so tentative/new tracks with high velocity variance do not cause hard braking; for long occlusion or manoeuvres, add appearance/learned motion or query-based tracking (e.g. CenterPoint tracking, transformer query trackers) and evaluate on occlusion-stratified metrics (IDSW per occlusion event, track continuity, time-to-confirm, velocity error vs occlusion length), not only overall MOTA. AB3DMOT is a useful reference baseline for 3D boxes + constant-velocity Kalman + Hungarian on 3D IoU; use its sAMOTA protocol for comparisons.`,
    checklist: [
      'Implements CV Kalman predict/update with F, H, Q, R and covariance propagation',
      'Associates via gated Mahalanobis (or equivalent) cost + Hungarian assignment rather than greedy nearest neighbour/IoU alone',
      'Manages tentative/confirmed/coasting/deleted lifecycle and keeps ID/velocity through a 4-frame occlusion (coast ≥ 5 frames)',
      'Reports ID switches and position/velocity RMSE, sweeps coast length/process noise, and explains planner/uncertainty and evaluation implications',
    ],
    terms: ['kalman-filter', 'hungarian-algorithm', 'id-switch', 'ab3dmot', 'occlusion', 'motion-distortion', 'amota'],
    refs: ['ab3dmot', 'centerpoint', 'nuscenes'],
    figures: ['fig-segmentation-tracking', 'fig-tracking-occlusion'],
    promptFigure: 'fig-tracking-occlusion',
    tags: ['code', 'tracking', 'kalman', 'association'],
    rubric: [
      ['Code implements CV Kalman prediction/update and covariance-aware gated Hungarian association with track lifecycle', 'Simulation demonstrates occlusion recovery preserving ID/velocity and reports ID switches + position/velocity RMSE with parameter sweeps'],
      ['Uses nearest-neighbour/IoU-only matching and deletes tracks after 2 frames', 'Ignores covariance growth during coasting or reports only successful frames'],
    ],
  }),

  lab({
    id: 'lab-tracking-occlusion-idswitch',
    family: 'segmentation-tracking',
    kind: 'diagnostic',
    level: 3,
    title: 'Diagnose an occlusion ID-switch outbreak from tracker metrics and logs',
    scenario:
      'On a highway validation set, detector recall is 0.93 and not changed. The production tracker (10 Hz, 3D Kalman constant velocity, Hungarian on 3D IoU with gate 0.3, coast 2 frames, confirm after 3 hits) logs: ID switches 6.1 per km (floor 2.3), 78% of ID switches occur after occlusion events of 0.25–0.6 s; mean speed of switched objects 24 m/s; after switches, new tracks report velocity 0 for 2–3 frames and 31% of those trigger a planner “new stationary obstacle ahead” warning; sAMOTA 0.71 vs baseline 0.74. One log: a car at 24 m/s behind a lorry disappears for 4 frames, reappears 0.4 s later further ahead, gets a new ID, and the old track is deleted. The team proposes simply raising the IoU gate to 0.8 to “match more” and lowering NMS to reduce duplicates.',
    prompt:
      'Diagnose why the tracker switches IDs and creates zero-velocity new tracks. Quantify the geometric shift over the occlusion, evaluate the proposed fixes, and specify a redesigned association/lifecycle/planner interface plus the metrics and tests you would use.',
    hints: [
      'At 24 m/s over 0.4 s the object moves 9.6 m; after 4 missed frames the coast window of 2 frames has already deleted the track. Even if kept, the predicted and new box overlap in 3D IoU only if prediction is accurate.',
      'IoU gate 0.3 between last box and new box after 9.6 m shift is near zero; IoU is the wrong gate across a gap. Raising the gate to 0.8 (lowering overlap requirement? clarify: 3D IoU gate 0.3 means match if IoU > 0.3) can cause wrong matches among nearby objects and does not restore deleted tracks.',
      'New tracks start with zero velocity; requiring 3 hits to confirm still allows warning if confirmation logic does not quantify velocity uncertainty or block new-track stationary warnings.',
    ],
    modelAnswer: `**Quantify the failure.** At 10 Hz, 0.25–0.6 s occlusion is 2.5–6 frames. 78% of switches occur beyond the 2-frame coast window: the tracker **deletes** the true track before the object reappears (4 misses > 2). At 24 m/s and 0.4 s the object moves $24\\times0.4=9.6\\,\\text{m}$; at 50 km/h (13.9 m/s) it moves 5.6 m. A 4.5 m car shifted 9.6 m along its heading has near-zero 3D IoU with its last observed box (and even against a predicted box, requires the constant-velocity prediction to be accurate; 3D IoU with full box overlap can remain low if longitudinal offset is large). The Hungarian cost with an IoU gate 0.3 (matching only if IoU > 0.3) cannot bridge this gap. So a new track is spawned with no velocity history → Kalman initialises velocity 0 with high covariance; it needs 2–3 updates to learn speed, and in those frames the planner sees a “new stationary obstacle” at highway range → false warnings/possible hard braking. sAMOTA drop and IDSW 6.1/km confirm identity failure, while unchanged detector recall rules out detection as the primary cause.
**Evaluate the team’s fixes.** Raising the IoU gate to 0.8 (i.e. accepting very low overlap) does not help: the old track is already deleted; if it survived, loose IoU matching across 9.6 m would let wrong nearby detections match, causing more ID switches and corrupting velocity, especially in dense traffic/lane changes. Lowering NMS may add duplicates and degrade association. Neither addresses the lifecycle, prediction/uncertainty, or planner interface.
**Redesign.**
1. *Association:* predict tracks to the detection timestamp; gate on Mahalanobis distance using innovation covariance (which grows during coasting) rather than raw IoU, optionally augmented with IoU/geometry when both are known. Use a two-stage assignment: high-confidence matches first (tight Mahalanobis + shape/yaw/class consistency), then remaining tracks/detections with looser gates. Hard assignment is fine with good covariance; consider soft/JPDA or multi-hypothesis for ambiguity.
2. *Lifecycle:* extend coasting to cover realistic occlusion durations (e.g. 1.0–1.5 s, i.e. 10–15 frames at 10 Hz) with growing covariance and a “coasting/occluded” state reported to the planner; do not keep tracks forever—use likelihood/plausibility limits (predicted position in drivable region, speed bounds, sensor coverage). Distinguish lost-occluded vs deleted, and preserve velocity/covariance across coasting. On re-association, restore ID.
3. *Motion model:* constant velocity is adequate for brief coasting on highway, but add process noise/CTRV for manoeuvres; during coasting, velocity uncertainty grows; optionally use map/lane constraints and learned/query motion for long gaps.
4. *Appearance/query re-ID:* for long occlusion or dense scenes, use learned track queries (CenterPoint tracking, transformer query trackers) or geometric/appearance descriptors (size, yaw, class, intensity/reflection profile, motion history) to re-associate beyond Kalman gates.
5. *New-track handling / planner interface:* require confirmation (N hits) AND velocity convergence/uncertainty before a new track can be classified “stationary obstacle”; pass track state (confirmed/coasting/tentative), velocity covariance, age, occlusion history, and probability stationary to the planner. Planner should treat tentative/new tracks with high velocity uncertainty as soft hazards (e.g. slow down/monitor) rather than immediate hard braking unless corroborated by occupancy/free-space/radar or imminent collision evidence. Conversely, do not under-react to a real stationary vehicle emerging from occlusion: balance confirmation delay via occupancy/free-space checks.
6. *Sensor/coverage:* check if adding side/rear LiDAR/camera coverage reduces the occlusion gap (truck blocks front LiDAR but side sensors may see around), and align cross-sensor tracks.
7. *Arity of tuning:* keep NMS/detector threshold changes separate; don’t mask tracking issues with detection thresholds.
**Metrics and tests.** Track IDSW per km and per occlusion event (binned by occlusion duration and speed), longest ID continuity, fragmentations, time-to-confirm, time-to-velocity-converged, fraction of new tracks with zero-velocity warnings that later match an occluded old track, sAMOTA/AMOTA and AMOTP, false/new-track rate, planner warnings per km, and actual false-brake/hesitation rate. Synthetic occlusion tests (0.2–1.5 s at 10–30 m/s, with lane changes), real log replay, corner cases (cut-ins, passing a lorry, tunnels), and cross-dataset validation (nuScenes/Waymo) with the same tracker settings. Acceptance: IDSW per occlusion event falls to baseline or better without increasing wrong matches or planner hard brakes; shadow-mode before release.`,
    checklist: [
      'Quantifies motion during occlusion (e.g. 24 m/s × 0.4 s = 9.6 m) and explains why a 2-frame coast deletes the track and 3D IoU gating fails',
      'Rejects the proposed IoU-gate/NMS changes with failure modes',
      'Redesigns association/lifecycle with predictive Mahalanobis gating, longer coasting with uncertainty, motion/appearance/query models, and new-track-confirmation/planner interface',
      'Specifies occlusion-stratified metrics (IDSW per occlusion event, time-to-confirm/velocity convergence, false warnings) and acceptance tests',
    ],
    terms: ['id-switch', 'kalman-filter', 'hungarian-algorithm', 'occlusion', 'amota', 'mota', 'data-void', 'bounding-box'],
    refs: ['ab3dmot', 'centerpoint', 'nuscenes'],
    figures: ['fig-tracking-occlusion', 'fig-segmentation-tracking'],
    promptFigure: 'fig-tracking-occlusion',
    tags: ['diagnostic', 'tracking', 'occlusion', 'metrics'],
    rubric: [
      ['Uses the 9.6 m shift / 4-frame gap to explain track deletion and association failure, and rejects raising the IoU gate', 'Proposes covariance-aware prediction/gating, extended coasting, motion/re-ID improvements, and planner uncertainty/confirmation interface with occlusion-stratified metrics'],
      ['Raises the IoU gate and lowers NMS thresholds as the main fix', 'Ignores that new tracks start with zero velocity or that the planner reacts to unconfirmed tracks'],
    ],
  }),

  lab({
    id: 'lab-reprojection-calibration-calc',
    family: 'calibration',
    kind: 'calculation',
    level: 3,
    title: 'Turn calibration tolerances into pixels and metres: yaw, pitch, and lever-arm at range',
    scenario:
      'A forward camera has focal length f = 1400 px and 1920×1080 resolution. Fusion requires LiDAR-projected points to land within 1.5 px of their true image location across the FoV out to 80 m. The team measures four calibration errors after a service: (i) yaw 0.12°, (ii) pitch 0.08°, (iii) lateral translation 4 cm, and (iv) height translation 2 cm. In addition, a held-out checkerboard at 12 m gives 2.8 px RMS error with 1.1 px near the image centre and 5.5 px at the edge; on another held-out board at 30 m, the residual is 7 px uniformly.',
    prompt:
      'Convert each error to pixel shift at 10, 30, 60 and 100 m (or the range where it exceeds tolerance), identify which error dominates near vs far field, and diagnose the held-out board residuals (intrinsic/distortion vs extrinsic vs timing). State which calibration parameters you would adjust and how you would validate.',
    hints: [
      'Small-angle pixel shift ≈ f·Δθ; lateral translation pixel shift ≈ f·Δt/R (parallax); vertical shift uses f·Δz/R.',
      '1 px = 1/1400 rad ≈ 0.041°; lateral metric shift from rotation is R·Δθ (radians).',
      'Residual growing toward the image edge at similar range suggests lens distortion or intrinsics/focal-length error; uniform shift across the image/range suggests extrinsic rotation/translation or time sync (if moving).',
    ],
    modelAnswer: `**Conversions.** 1 px angular size = 1/f = 1/1400 rad = 7.14×10⁻⁴ rad ≈ **0.041°**. The 1.5 px tolerance = 1.07×10⁻³ rad ≈ **0.061°**.
(i) Yaw 0.12° = 2.094×10⁻³ rad → pixel shift $f\\Delta\\theta = 1400\\times2.094\\times10^{-3}\\approx\\mathbf{2.93\\,px}$ at **all** ranges (horizontal); metric lateral offset $R\\Delta\\theta$: 20 m → 4.2 cm, 30 m → 6.3 cm, 50 m → 10.5 cm, 100 m → 20.9 cm. Already exceeds the 1.5 px tolerance by ~2×.
(ii) Pitch 0.08° = 1.396×10⁻³ rad → **1.95 px** vertical at all ranges; metric height offset 4.2 cm at 30 m, 14 cm at 100 m. Exceeds 1.5 px tolerance, though less than yaw.
(iii) Lateral translation 4 cm → pixel shift $f\\Delta t/R = 1400\\times0.04/R = 56/R$ px: at 10 m → **5.6 px** (56 cm equiv? metric at target 4 cm lateral offset regardless; but relative to world the projection parallax is 4 cm, seen as large pixel shift on nearby objects), 30 m → 1.87 px, 60 m → 0.93 px, 100 m → 0.56 px. Exceeds tolerance for R < 37 m; dominates the near field.
(iv) Height translation 2 cm → 28/R px: 10 m → 2.8 px, 30 m → 0.93 px, 60 m → 0.47 px, 100 m → 0.28 px. Exceeds tolerance for R < 18.7 m; near-field only.
**Dominance.** Near field (≤~20–30 m): translation/parallax errors (especially 4 cm lateral) dominate pixels; far field (>40 m): rotational errors dominate, with metric impact growing linearly with range (0.12° yaw = 21 cm at 100 m). With both orientation errors present, total pixel error at far range ~3.6 px (sqrt(2.93²+1.95²)) horizontal/vertical components > spec; near field lateral translation dominates. Note: metric impact for localisation at range is what matters to fusion of far boxes; pixels matter for feature association/camera-lidar masks.
**Held-out board at 12 m.** RMS 2.8 px > 1.5 px spec → calibration **not acceptable**. Residual pattern: 1.1 px near centre, 5.5 px at edge, same board/range → strongly suggests radial/tangential **lens distortion or focal-length/intrinsic error** (residual grows with image radius) plus possibly rolling shutter or target plane tilt; a pure extrinsic rotation would give roughly uniform shift across the image, though yaw/pitch also add offset. Check centre offset ~1.1 px could be small extrinsic residual. 
**Board at 30 m: 7 px uniform.** A uniform residual across the image that grows with range—about 2.5× the 12 m centre error for 2.5× the range—is consistent with a **rotation/extrinsic yaw or pitch error** (constant pixel shift $f\Delta\theta$), or, if the vehicle/sensors moved between exposure and capture, with a **time offset/latency**. For a target at range R, a time offset during motion gives angular shift ≈ v Δt/R and pixel shift $f v \Delta t/R$, which decreases with range; rotation gives constant pixel shift independent of range. Uniform 7 px at 30 m, with a similar constant offset at far range, points to rotation/extrinsic rather than timing. Uniform 7 px → Δθ = 7/1400 = 0.005 rad = **0.29°**, far above tolerance. Alternatively a wrong focal length scales pixel positions radially (not uniform translation), so 7 px uniform is not focal length alone. Check timing by moving vs static boards: if residual disappears on a static scene, it is time sync × motion, not extrinsics.
**Action.** (1) Re-estimate camera intrinsics/distortion with multiple board poses spanning the image (including corners) and range; (2) re-run extrinsic calibration with targets at several ranges (e.g. 5, 10, 20, 30 m) and across the FoV; avoid centre-only; use plane/point-to-plane or PnP residuals and held-out validation; (3) check timing offset/capture latency with a moving target or synchronized trigger; (4) solve joint bundle adjustment if needed; validate on held-out boards at 5–30 m and across image corners: require ≤1.5 px max/RMS by range bin and metric error at fusion ranges under spec; record calibration version and clear calibration DTC. Do not accept centre-only validation or one range—it cannot observe yaw/pitch and distortion together.`,
    checklist: [
      'Converts 1.5 px tolerance to ~0.061° and yaw/pitch errors to ~2.9/2.0 px plus metric offsets (e.g. yaw 0.12° → 21 cm at 100 m)',
      'Computes translation parallax f·Δt/R and shows it dominates near field (<37 m for 4 cm), while rotation dominates far field',
      'Diagnoses 12 m edge-heavy RMS 2.8 px as intrinsic/distortion + centre residual, and 30 m uniform 7 px as extrinsic rotation (or time offset if motion) — rejects calibration',
      'Prescribes intrinsics/distortion + multi-range/FoV extrinsic + time-sync checks and held-out validation across range/FoV',
    ],
    terms: ['reprojection-error', 'intrinsic-calibration', 'extrinsic-calibration', 'calibration', 'misalignment', 'time-synchronization', 'observability', 'angular-resolution'],
    refs: ['calib-survey-2024', 'targetless-calib-survey', 'cal-or-no-cal'],
    figures: ['fig-reprojection-error', 'fig-calibration-frames'],
    promptFigure: 'fig-reprojection-error',
    tags: ['calculation', 'calibration', 'reprojection'],
    rubric: [
      ['Correctly converts angular/translation errors to pixels and metres at ranges, identifying translation-near vs rotation-far dominance', 'Diagnoses non-uniform edge residual as distortion/intrinsic and uniform residual as extrinsic (or timing if motion) and rejects calibration with concrete re-calibration/validation steps'],
      ['Treats 0.12° as negligible or compares degrees to pixels directly', 'Accepts the calibration from centre-only or single-range residuals'],
    ],
  }),

  lab({
    id: 'lab-incident-calib-after-repair',
    family: 'calibration',
    kind: 'incident',
    level: 4,
    title: 'Postmortem: near-miss after a windscreen replacement—the calibration sign-off that missed a 0.4° shift',
    scenario:
      'A dealer replaces a vehicle’s windscreen and repairs the front bumper on an L2+ car with a forward camera behind the mirror and a LiDAR in the grille. The workshop performs its standard check: a retroreflective target at 3 m in front of the car, engine idling, static, and confirms boxes overlap on the service tablet; no calibration DTC is set. Three days later, at 100 km/h on a motorway, the driver reports the car braked hard for a “van in my lane” that was actually in the adjacent lane; logs show LiDAR boxes were fused 0.7 m to the left at ~100 m, and a camera-detected vehicle in the adjacent lane was assigned to the ego lane by early fusion. The driver braked harder and a following car nearly rear-ended; no collision. Raw logs show an estimated yaw misalignment of 0.40° (0.007 rad) and pitch 0.12° introduced after the repair; LiDAR-only and camera-only perception were each normal.',
    prompt:
      'Write the investigation and corrective action: quantify the error and explain why the 3 m static service check passed, build the failure chain from repair to brake event, identify process and design gaps, and specify repairs, field containment, and validation/prevention measures.',
    hints: [
      '0.4° = 0.00698 rad → 0.70 m lateral at 100 m, 0.35 m at 50 m, 12 px? with f=2000 px → 14 px; at 3 m only 2 cm lateral shift, which is tiny on a target image and easily masked by target size/overlap tolerance.',
      'A repair affecting the camera mount, windscreen optical path, or bumper/bracket is a calibration-relevant event. The service check used one range, one static frame, and probably allowed a generous overlap tolerance; it has no sensitivity to small yaw/pitch/pitch/roll errors at range.',
      'The brake event involves fusion logic and planner threshold, not just calibration; a robust system should detect misalignment online/flag it and fuse with calibration uncertainty.',
    ],
    modelAnswer: `**Quantify the error.** Yaw 0.40° = 0.4 × π/180 = 0.00698 rad. Lateral misalignment at range: $\\Delta y = R\\,\\Delta\\theta$ = 2.1 cm at 3 m, 0.35 m at 50 m, **0.70 m at 100 m**, 1.4 m at 200 m. Pitch 0.12° = 0.0021 rad → 21 cm vertical at 100 m. In pixels with f ≈ 2000 px: yaw 14 px, pitch 4 px—far beyond a well-calibrated fusion system. At the 3 m service target, yaw gives only 2.1 cm lateral offset, smaller than target/box tolerances or the board width and easy to miss in a static overlap check; pitch gives 6 mm. The LiDAR-camera misalignment was discovered only at 30–100 m in motion, where its lateral effect exceeds lane width fraction (~0.70 m at 100 m overlaps adjacent-lane assignment).
**Why the service check passed.** (1) Single 3 m range: rotation-induced offset scales with R, so 0.4° produces only ~2 cm—unobservable relative to target box thickness, camera pixel resolution, and the workshop’s overlap tolerance. (2) Only centre target, no FoV coverage: roll/distortion/yaw at edges not tested. (3) Static single frame: no time-sync/latency/motion check. (4) Possibly overlap judged by eye/coarse box rather than quantitative reprojection residual; no requirement for <~1 px or <0.05° tolerance. (5) No sensor-specific calibration after windscreen/bumper work: camera intrinsics (windscreen optical distortion/wedge, camera bracket reuse) and extrinsic camera–LiDAR were not re-estimated, or an old calibration was left in place; the repair record did not flag camera/bracket disturbance. (6) The vehicle had no online misalignment monitor warning or gating; fusion trusted calibration as exact.
**Failure chain.** Windscreen replacement/bumper repair disturbed the camera/LiDAR bracket or windscreen optical path (intrinsic or extrinsic shift) → workshop 3 m static check insensitive to 0.4° yaw/0.12° pitch → vehicle returned with a calibration offset much larger than validated tolerance → on the motorway, LiDAR boxes projected ~0.35 m left at 50 m and 0.7 m at 100 m → fusion associated a camera detection/box in the adjacent lane with a LiDAR track/region shifted into the ego lane (or projected into ego lane), creating a false in-lane obstacle estimate → planner/AEB logic reacted to a perceived in-lane obstacle at highway speed → hard brake/near miss. LiDAR-only and camera-only were separately fine, so no sensor fault/DTC; only cross-sensor calibration was wrong.
**Contributing factors/gaps.** Process: repair did not trigger required recalibration (or required part replacement vs reuse guidance); service procedure/equipment incapable of verifying to the needed tolerance; no quantitative acceptance criterion or sign-off evidence tied to ODD ranges; no post-repair road test/shadow check; calibration version not verified after repair. Design: no online misalignment detector or continuous residual confidence; fusion assumed perfect extrinsics and had no calibration-uncertainty propagation/gating; planner/AEB had no plausibility/cross-check (e.g. adjacent-lane camera track vs ego-lane claim, radar/free-space check) and likely too-eager AEB trigger; no driver/workshop warning for calibration-relevant repairs. Fleet/regulatory: event data preservation and reporting (DSSAD-like recorder) needed; service network training/audit gap.
**Immediate containment/repair.** Retrieve and preserve logs, repair order, parts and calibration records; inspect the car: re-run camera intrinsics/distortion and LiDAR–camera extrinsic calibration with multi-range/multi-pose targets and quantitative residuals; re-validate on held-out targets and road test; check other vehicles serviced at the same workshop around that time (fleet campaign) and inspect workshop equipment/procedure; notify safety/quality and report per incident process; driver notification if any vehicles remain suspect. Disable/limit AEB or L2+ feature for affected vehicles until calibration verified.
**Permanent fixes.** (1) *Repair protocol:* any windscreen replacement, camera bracket/mirror work, bumper/grille/LiDAR mount disturbance triggers mandatory recalibration and cruise/road validation with sign-off; define required tooling and tolerances (e.g. reprojection RMS/max <1.5 px across FoV/ranges, metric error at 30–100 m below budget); keep calibration certificate tied to VIN and software/part version. (2) *Service check capability:* multi-range (e.g. 3, 10, 20–30 m), multi-pose targets covering the FoV; camera intrinsics included if windscreen/bracket changed; no go/no-go by eye. (3) *On-board monitoring:* targetless/online calibration residual monitor (edge/depth alignment, mutual information, reprojection residual, semantic/box consistency) estimating yaw/pitch and confidence; flag misalignment DTC and degrade/gate fusion when residual exceeds threshold or observability is low. (4) *Fusion robustness:* propagate calibration uncertainty; use robust/confidence-weighted association (e.g. proposal-level fusion with projection confidence) rather than hard early projection; require cross-modal/physical consistency before urgent braking on a late-shifted LiDAR-camera association; check adjacent-lane geometry and free-space/radar. (5) *Planner/AEB:* validate AEB false-positive scenarios with lateral offsets/lane assignments; use cost-based/comfort-bounded intervention when corroboration is weak. (6) *Data/feedback loop:* log calibration version and residuals, mine field events, shadow-mode/regression tests for misalignment injection (yaw/pitch/translation errors), SOTIF known-unsafe scenario update (post-repair misalignment, adjacent-lane false AEB), and fleet audits of service network.
**Verification.** Inject 0.2°–0.5° yaw/pitch and translation errors into recorded/simulated data: verify online monitor detects them within specified latency and fusion/planner does not brake for adjacent-lane objects; confirm service recalibration reduces residuals below tolerance on held-out boards/road test; audit a sample of post-repair vehicles; monitor field AEB false-positive events post-fix.`,
    checklist: [
      'Quantifies 0.4° yaw (0.007 rad) as ~0.7 m at 100 m, 0.35 m at 50 m, and only ~2 cm at 3 m, explaining why the single-range static check passed',
      'Builds the full failure chain from repair-induced calibration shift to wrong lane association to hard brake, and identifies service calibration, on-board monitoring, fusion robustness, planner and process gaps',
      'Specifies immediate containment (recalibrate affected car, check other vehicles from that workshop, preserve data) and layered fixes (repair-triggered recalibration, capable service multi-range validation, online misalignment monitor/DTC, uncertainty-aware fusion, planner corroboration)',
      'Includes verification via error injection, held-out validation, audits and SOTIF/field monitoring',
    ],
    terms: ['extrinsic-calibration', 'intrinsic-calibration', 'calibration', 'misalignment', 'reprojection-error', 'observability', 'sensor-fusion', 'fdiir', 'sotif', 'dtc'],
    refs: ['calib-survey-2024', 'targetless-calib-survey', 'cal-or-no-cal', 'iso-21448', 'fdiir'],
    figures: ['fig-reprojection-error', 'fig-calibration-frames', 'fig-online-misalignment'],
    promptFigure: 'fig-online-misalignment',
    tags: ['incident', 'calibration', 'postmortem', 'service', 'safety'],
    rubric: [
      ['Quantifies yaw/pitch error vs range and explains the 3 m static single-target check insensitivity', 'Traces repair → calibration shift → lateral projection/fusion error → adjacent-lane false in-lane obstacle → hard brake, and names service/process, monitoring, fusion, planner and field gaps', 'Provides immediate containment and multi-layered prevention with quantitative calibration tolerances and verification plan'],
      ['Concludes the workshop check was fine because a DTC was absent', 'Blames only the driver/following car or fixes only the planner threshold without addressing calibration and monitoring'],
    ],
  }),

  lab({
    id: 'lab-far-range-recall-recovery-design',
    family: 'detection',
    kind: 'design',
    level: 4,
    title: 'Design a far-range pedestrian recall recovery and tracking architecture for L3 highway',
    scenario:
      'An L3 highway perception stack at up to 130 km/h uses a 0.4 m BEV detector with 0.25 m voxels, a single global temporal aggregation buffer of five scans, and centre-distance mAP gates. Overall nuScenes mAP improved after a backbone change, but 100–150 m pedestrian recall fell from 0.62 to 0.38 and 0.8 m debris recall is near zero; near-range false positives rose in light rain after temporal aggregation. Compute budget is 60 TOPS effective, p99 perception latency 50 ms, and the forward LiDAR has 0.1° horizontal × 0.2° vertical sampling with a 100 m ROI early-output mode. Design a recovery plan and architecture that improves far small-object recall and tracking without sacrificing near-range precision or latency.',
    prompt:
      'Propose a target architecture and evaluation plan: define stratified metrics and gates, choose representation/ROI/temporal-fusion changes, specify how tracking and health/uncertainty interact, and explain the trade-offs against the compute/latency budget. Include how you would validate with ablations, fault/weather tests, and shadow deployment.',
    hints: [
      'At 100–150 m, angular sampling leaves only a handful of points on a pedestrian; voxel quantisation and global downsampling can erase the signal. Consider a high-resolution forward ROI branch or multi-resolution BEV plus point refinement.',
      'Global five-scan aggregation can smear moving objects and compose rain/window clutter into persistent false positives; gate or reduce aggregation by motion/weather/health.',
      'Do not judge with overall mAP/NDS; define per-range/per-class recall and false positives per frame/km plus tracking metrics (ID switch, time-to-first-detection, coasting age).',
    ],
    modelAnswer: `**1. Requirements and failure definition.** At 130 km/h the vehicle covers ~36 m/s, so a 100–150 m detection must support stopping/avoidance with margin; near-range false positives trigger phantom braking and erode trust. Define gates before choosing a model: pedestrian/cyclist/debris recall and precision in 0–50, 50–100, 100–150 m bands (and ≥150 m where relevant), false positives per frame/km in clear and rain, latency p99 ≤50 ms on target SoC, calibration/time-sync robustness, and tracking KPIs (time-to-first-detection, track continuity, ID switches, occlusion coasting, ghost-track lifetime). Safety gates must not allow near-range FP regression to pay for overall mAP.
**2. Diagnose before architecture.** Run factor ablations on the current model: voxel/pillar size (0.25 m vs 0.1 m ROI), backbone/downsampling, temporal aggregation on/off and scan count, rain/window preprocessing, label density/range-weighted loss, and confidence calibration by range. Plot recall vs range, points-on-target histograms, false-positive clusters by range/weather, and track-level outcomes. Likely mechanisms: far points diluted by coarse voxels/global BEV; centre-distance AP/class priors dominated by near/mid cars; global aggregation smearing moving objects and compounding spray/droplet clutter; range-agnostic NMS/confidence.
**3. Target architecture (layered, within budget).**
- *Shared backbone:* sparse 3D/voxel or pillar encoder for the full 360° scene at moderate resolution (e.g. 0.2–0.25 m) with range-aware feature normalisation and multi-scale BEV; keep it quantisation-friendly for the SoC.
- *Forward high-resolution ROI branch:* use the LiDAR's ROI early-output/forward sector to build a finer forward grid (e.g. 0.1 m voxels or range-image/point branch) with a lightweight 3D/point refinement head on proposals (PV-RCNN/point-pool style or small transformer over ROI tokens). This preserves sparse far pedestrians/debris without paying full-scene high-res cost.
- *Point-level / height-preserving features:* retain height distribution, ring/elevation, calibrated intensity, return count, timestamp age and local density in pillar/voxel features; add point-centric refinement on top-k proposals to recover thin/partial objects and separate a pedestrian from a pole/bridge.
- *Multi-resolution BEV/occupancy head:* coarse occupancy/free-space/unknown head (0.2–0.4 m) catches irregular debris/overhangs outside closed-set classes and supports free-space consistency checks; fuse with box head to suppress physically impossible boxes.
- *Temporal policy:* replace global 5-scan aggregation with motion-compensated, object/static-aware accumulation. For static far surfaces, use longer history gated by ego-motion/registration quality; for moving objects near the ego path, limit aggregation or use feature-level temporal fusion with timestamps/ages and uncertainty. Gate aggregation by weather/health (window contamination, rain/spray) and down-weight stale points; keep a single-scan path for safety-critical near objects.
- *Uncertainty/health:* output per-box class/location/velocity uncertainty, point-count/density evidence, sensor health and calibration/time-sync confidence. Trackers should use measurement covariance and object motion; avoid confirming static far ghosts from repeated same-return clutter (use persistence plus free-space/occupancy and multi-scan geometry consistency).
- *Post-processing:* class/range-aware rotated NMS or NMS-free query head with centre/velocity consistency; avoid a single global threshold; calibrate scores by range/weather; suppress duplicate/far-noise clusters with evidence from points-on-target and temporal motion.
**4. Tracking and planner interface.** Output tracks with age, covariance, source health, time stamp and evidence (point count, sensor corroboration). For far pedestrians/debris, track before committing hard braking: require multi-frame evidence with motion/geometry consistency, but keep time-to-first-detection within stopping-distance budget. For near objects, low-latency single-frame detection and conservative safety margins remain. Define degraded-mode behavior when forward LiDAR ROI or temporal fusion is unavailable (fallback to full scan/side sensors, reduce ODD/speed, alert).
**5. Compute/latency budget.** Allocate p99 50 ms across acquisition/ROI early output, preprocessing, shared backbone, ROI refinement, occupancy/tracking/fusion; measure on target SoC with thermal throttling and worst-case load. Use sparse/ROI computation, INT8/quantisation-aware training with calibration, fused/streamed preprocessing, bounded queues, and no unbounded temporal buffers. If ROI refinement cannot fit, reduce full-scene resolution/aggregation first—not far-range safety gates.
**6. Validation and release gates.** (a) Stratified scorecards and confidence intervals per range/class/weather/lighting; (b) one-factor-at-a-time ablations plus combined model; (c) replay of fleet logs including rain/washer/spray, night, tunnels, cut-ins, stationary debris; (d) synthetic point-drop/occlusion/calibration/time-offset/ghost injection; (e) tracking metrics and false-positive/phantom-brake per km; (f) latency/memory/power p99 and thermal soak on target hardware; (g) shadow mode/canary with automatic rollback if far recall or ghost FP gates regress; (h) update SOTIF known-unsafe scenarios and data loop hard negatives. Gate on worst-range recall/precision and safety-relevant FP, not overall mAP/NDS.
**7. Trade-offs.** Finer forward ROI improves far small objects but increases compute/memory and can fragment sparse returns; point refinement improves localisation but adds latency and custom ops; temporal fusion boosts density but risks smear/latency/ghost persistence; occupancy catches unknowns but adds head/compute; stricter tracking confirmation reduces ghost brakes but increases time-to-detect. Make trade-offs explicit and defend them with measured stratified evidence.`,
    checklist: [
      'Defines stratified range/class/weather recall, false-positive, latency and tracking gates before architecture choices',
      'Proposes layered architecture: shared sparse backbone + high-resolution forward ROI/point refinement + multi-resolution/occupancy + range/height-preserving features',
      'Replaces global temporal aggregation with motion/health/weather-gated accumulation and uncertainty-aware tracking',
      'Specifies compute/latency budget allocation on target SoC and validation with ablations, replay/fault/weather tests, shadow/canary and SOTIF gates',
    ],
    terms: ['density', 'voxelization', 'temporal-aggregation', 'nuscenes', 'nds', 'sensor-fusion', 'occupancy', 'shadow-mode', 'sotif'],
    refs: ['nuscenes', 'argoverse2', 'waymo', 'voxelnext', 'centerpoint', 'bevfusion', 'detection-survey', 'iso-21448'],
    figures: ['fig-range-stratified-recall', 'fig-detection-tree', 'fig-bevfusion'],
    tags: ['design', 'detection', 'far-range', 'architecture', 'tracking'],
    answerLayers: {
      thirtySeconds: 'Diagnose with per-range/class/weather recall and FP plus ablations—overall mAP hides far pedestrian loss. Keep a shared sparse backbone, add a forward high-resolution ROI/point-refinement branch, preserve height/intensity/density features, and replace global temporal aggregation with motion/weather/health-gated accumulation. Output uncertainty and health-aware tracks, validate on target-SoC p99 and stratified gates, then shadow/canary.',
      threeMinutes: 'Start from stopping-distance/ODD requirements and define stratified gates. Explain likely mechanisms: coarse voxels/downsampling dilute sparse far points; class priors/metrics hide it; global aggregation smears moving objects and composes rain/window clutter. Lay out architecture layers, temporal policy, tracking/planner evidence, compute budget allocation, and validation plan (ablations, replay, fault/weather injection, tracking KPIs, shadow/canary, SOTIF). Defend trade-offs explicitly.',
    },
    levelSignals: {
      mid: 'Proposes finer voxels or more training data and cites per-range recall.',
      senior: 'Connects far-range loss to representation, aggregation, metrics and tracking; proposes an ROI/multi-resolution architecture with explicit latency and validation trade-offs.',
      staff: 'Frames safety gates and cross-team ODD/health/degraded-mode contracts, allocates the SoC budget, and defines evidence from ablations through shadow/canary and SOTIF.',
    },
    rubric: [
      ['Defines stratified range/class/weather recall, precision/FP, latency and tracking gates instead of overall mAP', 'Diagnoses voxel/downsampling dilution, class priors, temporal aggregation and rain/health effects, then proposes layered ROI/point-refinement/multi-resolution/occupancy architecture with uncertainty-aware tracking', 'Specifies target-SoC latency/compute budget and validation via ablations, replay/fault/weather tests, shadow/canary and SOTIF gates'],
      ['Accepts overall mAP/NDS improvement or only adds training epochs/lowers thresholds', 'Proposes a single global fine grid or unbounded aggregation without latency, false-positive, tracking or degraded-mode analysis'],
    ],
  }),
];
