import { c } from './helpers';

/** Phase 6: preprocessing (10) and representations/features (8). 18 cards. */
export const perceptionCoreCards = [
  // ── preprocessing (10) ────────────────────────────────────────────────
  c({
    id: 'preprocess-pipeline', family: 'preprocessing', step: 1, level: 1,
    title: 'What does a LiDAR preprocessing pipeline actually do?',
    problem: 'A detector trained on clean, motion-compensated KITTI excerpts degrades when it is pointed at raw streaming scans from a moving test vehicle.',
    question: 'List the main preprocessing steps between a raw scan and a detector-ready input, and say what each step protects against.',
    answer: `A typical pipeline runs: (1) **validation and decoding**—check point count, timestamps, rings, NaN/zero ranges, and stale or corrupt packets; (2) **deskewing / motion compensation**—transform each point with the ego pose at its timestamp; (3) **ROI cropping**—remove points outside the perception volume and ego-hood returns; (4) **outlier removal**—suppress rain, snow, ghost and crosstalk points; (5) **ground segmentation**—separate drivable surface from obstacles and provide normals/height context; (6) **downsampling / voxelisation**—control point count and equalise density; (7) **temporal aggregation**—merge recent scans for density; (8) **representation conversion**—range image, voxels, pillars, BEV, or point tokens. Each step changes error distribution, latency, and failure modes; ordering matters because, for example, ground removal before deskewing fits the ground to the wrong plane, and voxelisation before aggregation destroys fine structure.`,
    terms: ['deskew', 'roi', 'voxelization', 'outlier-removal', 'ground-segmentation', 'temporal-aggregation', 'range-image'],
    refs: ['lidar-review', 'autoware', 'patchworkpp'],
    promptFigure: 'fig-preprocessing-pipeline',
    rubric: [['names at least six steps including validation/decoding, deskew, ROI/ego filter, outlier removal before ground segmentation before downsampling, and representation conversion', 'gives the purpose or failure prevented by each step and notes ordering'], ['lists only “normalise and feed the network”', 'treats preprocessing as lossless formatting with no failure modes']],
    tags: ['preprocessing', 'pipeline', 'pointcloud'],
  }),
  c({
    id: 'preprocess-deskew', family: 'preprocessing', step: 2, level: 2, type: 'calculation',
    title: 'How much error does a 100 ms scan accumulate at 90 km/h, and how do you remove it?',
    problem: 'A 10 Hz spinning LiDAR produces a scan over 100 ms while the vehicle drives at 90 km/h and turns into a curve.',
    question: 'Estimate the translation within one scan and explain the deskewing transform using per-point timestamps.',
    answer: `90 km/h = 25 m/s, so in 100 ms the vehicle travels 2.5 m. If all points were stamped at scan start, points from the end of the scan would be placed 2.5 m short of where they were captured relative to the vehicle; a yaw change of even 15° during the scan compounds it. Walls shear, boxes elongate, and a stationary object can appear to move.
Deskewing transforms each point into a common reference time $t_{ref}$: $p_{veh}(t_{ref}) = T_{veh(t_{ref})\\leftarrow world}\\,T_{world\\leftarrow veh(t_i)}\\,T_{veh\\leftarrow sensor}\\,p_{sensor}$ using the ego pose at each point's timestamp $t_i$. With a 100 Hz IMU/odometry (10 ms), linear interpolation between poses leaves residual error from acceleration and yaw rate; timing bias between LiDAR clock and pose clock creates a systematic skew that looks like misalignment.`,
    terms: ['deskew', 'motion-distortion', 'timestamp', 'ego-motion', 'time-synchronization', 'frame-rate'],
    refs: ['lidar-review', 'autoware', 'nuscenes'], formula: '\\Delta s = v\\,\\Delta t = 25\\,\\text{m/s}\\times0.1\\,\\text{s} = 2.5\\,\\text{m}',
    rubric: [['computes 2.5 m of travel during a 100 ms scan and explains shear/distortion', 'gives a per-point timestamp transform into a common reference frame using interpolated ego pose'], ['uses a single scan timestamp and ignores intra-scan motion', 'says deskewing is just subtracting vehicle speed from x']],
    tags: ['deskew', 'calculation', 'motion'],
  }),
  c({
    id: 'preprocess-roi', family: 'preprocessing', step: 3, level: 2,
    title: 'Why crop an ROI, and when can cropping cost you a detection?',
    problem: 'A detector runs at 15 Hz only after points outside 0–70 m, ±35 m, and −3 to +4 m are removed; a cyclist appears at 74 m and is missed.',
    question: 'What does ROI cropping buy, and what errors do fixed crop boundaries introduce?',
    answer: `ROI cropping limits points and voxels to the region where objects are detectable and relevant. It removes sky/no-return clutter, distant low-density noise, and ego-body returns, and keeps voxel grids and range images small enough for latency and memory targets. Fixed crops make tensor shapes static, which simplifies deployment.
Costs: (1) a **hard boundary** deletes objects that straddle it or are just beyond detection range, and creates truncated boxes whose labels lose points; (2) objects entering the ROI abruptly appear with no motion history, hurting tracking; (3) an ROI tuned for one sensor mounting, speed, or road type can cut off overhead signs, low curbs, or close side objects on curves; (4) range thresholds interact with reflectivity—a dark car is detectable closer than a high-reflectivity truck. Mitigations: use asymmetric/range-adaptive ROIs, fade features over a margin instead of a step, keep a far-field warning channel, validate recall near boundaries, and check that the ROI is expressed in the same frame as the points.`,
    terms: ['roi', 'voxel-grid', 'bounding-box', 'density', 'ego-hood', 'field-of-view'],
    refs: ['autoware', 'nuscenes', 'lidar-review'],
    rubric: [['explains compute/memory reduction and clutter removal from cropping', 'identifies hard boundary, truncated objects, lost motion history, and sensor/speed dependence as risks'], ['claims cropping only removes irrelevant points with no downside', 'treats the ROI as a universal constant across all vehicles']],
    tags: ['roi', 'preprocessing', 'tradeoffs'],
  }),
  c({
    id: 'preprocess-downsample', family: 'preprocessing', step: 4, level: 2, type: 'calculation',
    title: 'How much does 10 cm voxel downsampling shrink a 120k-point scan?',
    problem: 'A 128-beam LiDAR returns about 120,000 points per 10 Hz frame. A voxel filter with 0.1 m sides is proposed to cut compute.',
    question: 'Explain voxel-grid downsampling (centroid per occupied voxel) and discuss the choice of voxel size.',
    answer: `Voxel downsampling hashes each point to a grid cell of side $v$, keeps one representative (centroid, or random/first point) per occupied cell, reducing clusters to a single sample. If the ROI is 140 m × 70 m × 7 m the grid holds ~1400 × 700 × 70 ≈ 68.6 million cells, but only occupied cells (roughly one per surface patch) matter. On a wall at 20 m with 0.2° sampling, neighbouring points are 7 cm apart, so a 0.1 m voxel merges some nearby points; at 60 m spacing is 21 cm, larger than the 10 cm voxel, so nearly every point sits alone in its own voxel. Typical reductions are 2–5× on dense near surfaces and little on sparse far points. For a 120k-point urban scan a 0.1 m voxel typically leaves roughly 30–60k occupied cells (about 2–4× fewer points), but a scan dominated by far sparse returns may barely shrink; measure occupied cells per scene rather than assuming a fixed reduction.
Small voxels (≤0.05 m) preserve thin poles, cyclists, and small objects but little reduction. Large voxels (≥0.3 m) cut compute and equalise density somewhat, but merge nearby objects, shrink pedestrians to a single point, and quantise geometry. Important details: choose the **centroid** (keeps sub-voxel position) rather than the cell corner; do not voxelise twice if the detector voxelises internally; and remember voxel counts scale with surface area, not volume.`,
    terms: ['voxelization', 'voxel-grid', 'statistical-outlier-removal', 'density', 'angular-resolution'],
    refs: ['open3d', 'pointpillars', 'second'],
    promptFigure: 'fig-representations',
    rubric: [['describes hashing to cells and keeping one representative/centroid with occupied-cell count not volume', 'explains voxel-size trade-off between detail (poles/pedestrians) and reduction, noting far-field sparsity'], ['says voxels uniformly reduce points by the volume', 'uses the voxel corner instead of centroid without noting quantisation']],
    tags: ['downsampling', 'voxel', 'calculation'],
  }),
  c({
    id: 'preprocess-outlier', family: 'preprocessing', step: 5, level: 3,
    title: 'How do you remove rain, ghosts, and stray points without deleting a cyclist’s wheel?',
    problem: 'A statistical outlier filter tuned on a clean highway dataset erases thin bicycle wheels and distant pedestrians at 60 m along with raindrops and ghost points.',
    question: 'Compare radius/statistical outlier removal with geometry- and learning-based filters, and explain how density variation causes false deletions.',
    answer: `**Statistical outlier removal (SOR)** computes each point's mean distance to its k nearest neighbours and deletes points whose distance exceeds a global mean + c·std; **radius removal** deletes points with fewer than m neighbours within r. Both assume roughly uniform density. LiDAR density varies with range and incidence: a far surface is *naturally* sparse, so a fixed (k, r, c) either keeps near clutter or deletes legitimate far structure; thin objects like poles, wheels, and pedestrian limbs have few neighbours and look like outliers.
Better approaches: (1) range-adaptive thresholds (radius and neighbour counts scaled with range and ring spacing); (2) spatial consistency with sensor geometry—raindrops are isolated in 3D and temporally inconsistent, while surfaces are locally planar or linear; (3) local surface fitting (keep points that fit a smooth local model unless strongly deviating); (4) temporal filters across consecutive scans after deskewing; (5) **dual/multi-echo** cues—first weak echoes in rain vs solid last return; (6) learned denoisers or segmentation priors; (7) weather-filtering modules keyed on known conditions (wipers, rain sensor). In every case, validate per-range recall on thin objects and on dark targets, not just global precision.`,
    terms: ['statistical-outlier-removal', 'outlier-removal', 'density', 'weather-filtering', 'dual-return', 'edge-effect', 'dbscan'],
    refs: ['open3d', 'udf-denoising', 'ghosts-2026', 'lidar-review'],
    promptFigure: 'fig-density-vs-range',
    rubric: [['explains SOR/radius criteria and why uniform-density assumptions break with range and thin objects', 'proposes range-adaptive, geometric/temporal, multi-echo, or learned alternatives and per-range validation'], ['tunes only the global threshold to remove more noise', 'ignores far-field sparsity and thin-object recall']],
    tags: ['outlier-removal', 'preprocessing', 'denoising'],
  }),
  c({
    id: 'preprocess-ground', family: 'preprocessing', step: 6, level: 3, type: 'contrast',
    title: 'RANSAC plane fit, Patchwork++, or a learned ground segmenter: which when?',
    problem: 'A single RANSAC plane works on a flat test track but fails on a sloped ramp with a curb, while a learned segmenter mislabels a muddy construction zone as road.',
    question: 'Compare RANSAC, region-based methods such as Patchwork++, and learned ground segmentation on accuracy, speed, and failure modes.',
    answer: `**RANSAC plane fit:** randomly samples three points, fits a plane, counts inliers, repeats, keeps the best plane. Simple, fast, and model-explainable, but assumes a dominant planar ground. It fails on slopes, crests, speed bumps, curbs, and multi-level structures; the plane can tilt onto walls, and it gives no per-region adaptation. Pseudo-ground or elevation-map thresholding is a crude variant with the same limitations.
**Patchwork++ (and Patchwork):** divides the polar grid into concentric regions with adaptive elevation thresholds, estimates local ground planes, and rejects outliers/noise. Handles slopes, uneven terrain, and multi-plane ground far better, is fast CPU-only, and gives stable performance without training data; still sensitive to extreme non-ground surfaces, dense vegetation, and parameter tuning, and it cannot distinguish drivable from non-drivable flat areas (sidewalk vs road).
**Learned segmentation:** predicts ground/drivable per point or voxel (semantic segmentation with classes like road, sidewalk, terrain). Handles complex geometry and semantics (curbs, grass) given sufficient labels, but is dataset-biased, can fail on unseen surfaces or weather, lacks guarantees, and costs compute/GPU memory. Practical stack: fast geometric ground removal (Patchwork++) before clustering/detection, plus learned drivable-surface segmentation for planning; cross-check the two and flag disagreement.`,
    terms: ['ground-segmentation', 'ransac', 'patchwork', 'semantic-segmentation', 'normal-estimation', 'free-space'],
    refs: ['ground-survey', 'patchworkpp', 'seg-experiments'],
    promptFigure: 'fig-ground-segmentation',
    rubric: [['explains RANSAC single-plane assumption and failure on slopes/curbs/multi-level ground', 'contrasts Patchwork++ region-adaptive thresholds and learned semantic strengths/bias/cost and suggests hybrid'], ['says RANSAC is good enough for all roads', 'claims a learned segmenter needs no validation data']],
    tags: ['ground-segmentation', 'comparison', 'preprocessing'],
  }),
  c({
    id: 'preprocess-ego-weather', family: 'preprocessing', step: 7, level: 2,
    title: 'In what order should ego-noise, weather, and outlier filters run?',
    problem: 'A pipeline runs statistical outlier removal first, then crops the ego hood, then deskews. Close-range rain and ego-hood points are surviving and confusing voxelisation.',
    question: 'Recommend an ordering for validation, deskewing, ego filtering, weather removal, ground segmentation, and downsampling, with a reason for each precedence.',
    answer: `A defensible order: **(1) decode/validate** (drop malformed, NaN, stale points; check timestamps) → **(2) deskew** using per-point timestamps so every later geometry filter operates in a consistent frame, and so ego-hood points are identified relative to the true sensor frame → **(3) ROI + ego-hood static mask** (remove points outside the perception volume and known ego-body returns; cheap and prevents them polluting neighbour statistics) → **(4) weather/outlier removal** (now neighbour statistics are geometric, not dominated by egocentric clutter; dual-return/registry context can be used) → **(5) ground segmentation** on the cleaned cloud (noise would otherwise pull thresholds) → **(6) downsampling/representation** (reduce compute after all per-point decisions that need neighbourhoods) → **(7) multi-scan aggregation** if used, deskewed into a common frame, then re-ground or keep ground labels.
Exceptions: ego-hood masks need deskew/pose to be defined in sensor coordinates correctly but can also be applied in raw sensor frame before deskew if expressed per ring/azimuth; weather removal before ground can over-delete near-ground spray, so some systems run ground first on a robust segmenter. State assumptions and test ordering empirically; the key bugs are ground fitting to skewed clouds and outlier filters deleting far structures because ego clutter skewed the statistics.`,
    terms: ['deskew', 'ego-hood', 'outlier-removal', 'ground-segmentation', 'weather-filtering', 'static-mask', 'voxelization'],
    refs: ['autoware', 'patchworkpp', 'ghosts-2026'],
    rubric: [['puts validation and deskew early, ego/ROI before statistical outlier filtering, ground and downsampling later with reasons', 'notes at least one order interaction (e.g. ground fit before deskew or clutter polluting statistics)'], ['runs outlier removal before ego cropping or deskew without discussion', 'treats order as irrelevant to outputs']],
    tags: ['preprocessing', 'ordering', 'pipeline'],
  }),
  c({
    id: 'preprocess-aggregation', family: 'preprocessing', step: 8, level: 3,
    title: 'Does temporal aggregation really give you a denser, better cloud?',
    problem: 'A team merges the last 5 scans to help detect pedestrians at 80 m, then finds moving cars leave smeared “comet tails” and false obstacles at intersections.',
    question: 'Explain how multi-scan aggregation improves density and where it creates motion artifacts and latency costs.',
    answer: `**Temporal aggregation** composes $N$ deskewed scans from the last $T$ seconds into the current frame using ego-motion (and optionally object-motion compensation). Because sampling density falls as $1/R^2$, merging 5 scans at 10 Hz can roughly quintuple returns on static surfaces—turning a 4-point pedestrian into a 20-point cluster—and fill gaps from foliage or rain.
Costs: (1) **moving objects** need motion compensation/flow; without it, a car at 25 m/s shifts 2.5 m per scan, producing trails that hurt box regression and tracking; object-level compensation relies on tracked flow or detection. (2) **latency and staleness**: a 5-scan window spans 0.4 s, so newly appearing obstacles are diluted and suddenly appearing close objects may be under-weighted; a pedestrian stepping out is not in older scans. (3) **ghosts and misalignment**: calibration drift or timing error smears sharp surfaces, so aggregation can hide misalignment until it is severe. (4) compute/memory: points multiply. (5) non-rigid scenes (doors, foliage, other vehicles) blur. Usually aggregation is used selectively, e.g. per-object refinement or static-region mapping, rather than a single global 5-scan tensor.`,
    terms: ['temporal-aggregation', 'density', 'deskew', 'ego-motion', 'motion-distortion', 'calibration'],
    refs: ['autoware', 'lidar-review', 'nuscenes'],
    rubric: [['explains density gain from merging deskewed static scans (1/R² sampling)', 'names moving-object trails, staleness/latency, misalignment smearing, and compensation needs'], ['claims aggregation is always better because more points', 'ignores latency or motion compensation']],
    tags: ['temporal-aggregation', 'preprocessing', 'tradeoffs'],
  }),
  c({
    id: 'preprocess-order-bug', family: 'preprocessing', step: 9, level: 3, type: 'diagnostic',
    title: 'The ground plane is wrong on turns and far walls lean. Which pipeline stage is out of order?',
    problem: 'A new preprocessing pipeline crops, voxelises to 0.25 m, and grounds the cloud *before* applying per-point deskewing. On straight driving it looks acceptable; on turns, the ground plane tilts and far walls shear.',
    question: 'Diagnose the mechanism, and describe the clean experiment that proves which stage causes the defect.',
    answer: `The smoking gun is that the defect depends on turns and is absent on straight segments. If per-point deskew runs **after** cropping, voxelisation, and ground segmentation, those stages see points expressed in the sensor frame at different true times as though the vehicle were stationary. During a turn, the vehicle yaws by a few degrees within the 100 ms scan, so wall points acquired at different azimuths come from different poses: the cloud is fan-sheared. Ground points on a turn then lie on a twisted surface, biasing any ground classifier/plane; a 0.25 m voxel grid further blurs this, creating smeared obstacles. After deskewing late, it cannot recover geometry lost to voxel centroids or wrong ground labels.
Clean test: run two variants on the same recorded rosbag/log—(A) current order, (B) deskew first then crop/voxelise/ground—and compare a flat wall residual, ground plane normal, and box yaw error versus timestamps/pose. Also log the timestamp and pose used for each point; a single global pose or wrong pose-time association confirms it. Fix by reordering: decode/validate → deskew → ROI/ego → outlier → ground → downsample, and keep ground segmentation in a motion-compensated frame.`,
    terms: ['deskew', 'ground-segmentation', 'voxelization', 'motion-distortion', 'timestamp', 'ego-motion'],
    refs: ['autoware', 'lidar-review'],
    promptFigure: 'fig-preprocessing-pipeline',
    rubric: [['identifies late deskew after geometry-dependent stages, with yaw/pose change during scan causing shear and bad ground', 'proposes A/B ordering experiment on same log measuring wall residual/ground normal/yaw error and logging pose-time'], ['rewrites ground threshold parameters without checking ordering', 'adds more smoothing to fix the lean']],
    tags: ['diagnostic', 'preprocessing', 'deskew'],
  }),
  c({
    id: 'preprocess-design-small-objects', family: 'preprocessing', step: 10, level: 4, type: 'design',
    title: 'Design preprocessing for far-range pedestrian and debris detection at 100 km/h.',
    problem: 'An L2+ highway system must detect 1 m debris and pedestrians from 60 to 180 m at speeds up to 100 km/h, using a 128-beam LiDAR with 0.1° lateral sampling and 0.2° vertical spacing. Downstream detector input is capped at 80k points/frame.',
    question: 'Specify the preprocessing pipeline and defend the choices that protect small and sparse far objects without exceeding the compute budget.',
    answer: `Constraints first: at 180 m, 0.1° lateral spacing is 31 cm and 0.2° vertical spacing is 63 cm; a 1 m debris gets only ~3×2 = 6 samples, a pedestrian (~0.5 m × 1.7 m) about 2×3 = 5–6 samples before occlusion, so far points are precious and 1 cm-level quantisation or aggressive cropping can erase them. In 100 ms the car moves 2.8 m at 100 km/h, so deskew is mandatory for temporal consistency and tracking.
Recommended pipeline: decode/validate with per-point health flags; per-point deskew using tightly synchronised IMU (≥100 Hz, PTP or hardware trigger, <1 ms latency compensation); ROI covering 0–200 m forward, wider near field; remove ego hood via calibrated static mask in sensor frame. For outlier/weather removal only operate on **near-field dense clutter** and keep suspicious far points with a confidence flag; use range-adaptive neighbour thresholds and multi-return cues rather than global SOR. Ground segmentation with Patchwork++ in the motion-compensated frame; do not remove non-ground points above ground too aggressively near far range.
For the 80k budget: preserve far-field forward cone at full resolution (ROI/range-adaptive resolution) and downsample denser near/side regions; use voxelisation only inside the detector (PointPillars/SECOND-style) so point-level precision survives to the network; or feed range image/pillar with ROI-specific feature channels. Keep a high-recall “far-field rail” (maybe 8–12k points) that is never downsampled, plus optional temporal aggregation only for static debris with latency bounded to ≤2 scans. Validate with per-range recall (60/100/150/180 m), frame latency p99, and failure cases for rain, dusk, and reflective signs.`,
    terms: ['roi', 'deskew', 'outlier-removal', 'temporal-aggregation', 'voxelization', 'density', 'angular-resolution', 'timestamp'],
    refs: ['lidar-review', 'autoware', 'nuscenes'],
    promptFigure: 'fig-preprocessing-pipeline',
    rubric: [['quantifies far-field sparsity and motion and protects far points with adaptive ROI/downsampling and range-adaptive filters', 'gives an explicit compute-budget strategy and validation metrics per range/weather/latency'], ['applies uniform voxel downsampling and global outlier removal to the whole cloud', 'ignores motion at 100 km/h or quotes no validation criteria']],
    tags: ['design', 'preprocessing', 'far-range'], artifact: 'design', scope: 'vehicle',
  }),

  // ── representations-features (8) ──────────────────────────────────────
  c({
    id: 'repr-inductive-bias', family: 'representations-features', step: 1, level: 1,
    title: 'Why does the choice of point-cloud representation matter so much?',
    problem: 'Two detectors with similar parameter counts perform very differently on pedestrians versus cars, and the only obvious difference is how they turn points into tensors.',
    question: 'Name the main LiDAR representations and what structural assumption each one builds in.',
    answer: `A representation decides which relationships are cheap to compute and which are lost. **Point sets** (PointNet/PointNet++, point transformers) preserve exact xyz and permutation invariance but need neighbour search and attention to relate distant points. **Range images** keep sensor topology (ring × azimuth) and allow 2D CNNs, at the cost of non-uniform geometry, 360° wraparound, and image interpolation across depth edges. **Voxels** regularise 3D space for sparse 3D convolution or transformers (VoxelNet, SECOND, PV-RCNN, DSVT) but quantise positions and scale with surface area. **Pillars** collapse z into vertical columns for fast 2D BEV CNNs (PointPillars), losing height detail inside the column. **BEV feature maps** are natural for driving boxes and multi-modal fusion (BEVFusion) but discard some vertical structure unless multiple height slices are kept. **Point tokens / superpoints** let transformers attend over learned clusters but need careful tokeniser design and compute. Each representation amplifies some objects (pillars/cars) and weakens others (thin poles, small debris, pedestrians).`,
    terms: ['range-image', 'voxelization', 'pillar', 'bev', 'point-token', 'pointnet', 'pointnetpp'],
    refs: ['lidar-review', 'detection-survey', 'pointpillars'],
    promptFigure: 'fig-representations',
    rubric: [['names point set, range image, voxel, pillar, BEV, and token representations with their core structural assumption', 'connects each representation to which geometry/objects it handles well or poorly'], ['treats all representations as equivalent input formats', 'thinks voxels preserve exact point positions']],
    tags: ['representation', 'fundamentals', 'perception'],
  }),
  c({
    id: 'repr-range-image', family: 'representations-features', step: 2, level: 2,
    title: 'When is a range image the right representation, and when does it mislead a 2D CNN?',
    problem: 'A RangeNet++-style range-image segmenter trains quickly, but a distant pedestrian stretches across pixels while a nearby wall shrinks, and objects at the 360° seam are split.',
    question: 'Explain what a range image stores and its main advantages and geometric pitfalls.',
    answer: `A range image is a 2D grid with rows = beam/channel (elevation) and columns = azimuth sample, each cell holding range, sometimes xyz, intensity, and validity mask. It preserves natural sensor adjacency, so 2D convolutions and range-image segmenters (RangeNet++, SalsaNext) are fast and memory-efficient, and invalid/sky cells are explicit.
Pitfalls: angular sampling is **non-uniform in space**—a fixed pixel covers more area at longer range and at grazing incidence, so kernels mix scales; spherical projection duplicates points near the poles or leaves holes depending on ring elevation spacing; the azimuth seam at 360° breaks spatial continuity under zero padding (use circular padding/cylindrical representations like Cylinder3D); naive interpolation across discontinuities creates mixed/flying pixels; and range values are strongly non-Gaussian (sky/invalid, sky at infinity), needing masked losses. Range images shine for fast semantic segmentation, fast 3D detection front ends, and dense per-pixel fusion with camera images (after projection), but less for exact small-object geometry at range unless combined with point/voxel branches.`,
    terms: ['range-image', 'semantic-segmentation', 'mixed-pixel', 'spherical-coordinates', 'ring', 'cylinder3d'],
    refs: ['rangenet', 'salsanext', 'cylinder3d', 'seg-experiments'],
    promptFigure: 'fig-representations',
    rubric: [['describes ring×azimuth grid storing range/intensity/mask and fast 2D convolution benefits', 'names range-dependent scale, 360° seam, discontinuity interpolation, and invalid cells as pitfalls with fixes'], ['treats the range image as a perspective camera image with uniform pixels', 'ignores validity masks or wraparound']],
    tags: ['range-image', 'representation', 'segmentation'],
  }),
  c({
    id: 'repr-voxel-vs-pillar', family: 'representations-features', step: 3, level: 3, type: 'calculation',
    title: 'Why do pillars run faster than voxels, and what do they lose?',
    problem: 'A team switching from a 0.1 m voxel detector to PointPillars sees latency drop 4× but loses performance on pedestrians and poles.',
    question: 'Compare voxel and pillar grids in tensor size, computation, and geometry preservation, and estimate how many pillars a typical ROI creates.',
    answer: `A **pillar** collapses all z within an (x, y) cell into one feature vector, so the grid is 2D (typically 0.16–0.25 m per side, e.g. a 0.16 m grid over 100 m × 60 m gives 625 × 375 ≈ 234k cells, most occupied only near returns). Features from all points in a pillar are encoded by a small PointNet and scattered into a 2D pseudo-image for a fast 2D CNN. A **voxel** grid keeps z (e.g. 0.05–0.1 m), so the number of cells grows by the number of z slices (~40–80), and sparse 3D convolution touches only occupied voxels: SECOND reports roughly 3–7× speedups over dense 3D convolution, but still more memory than 2D BEV.
What pillars lose: vertical distribution inside a column—pedestrians and poles are thin, so multiple points at different heights collapse to one feature; height is only indirectly encoded through the network's learned pillar feature. Voxels preserve height, vertical shape, and can separate a pedestrian's head from a pole behind; they also handle bridges/overpasses and stacked objects better. Range images preserve full angular resolution but are slower to turn into boxes. Hybrids (PV-RCNN point refinement, PointPillars with z-features, multi-height pillars) try to regain height detail without full 3D cost.`,
    terms: ['pillar', 'voxel-grid', 'voxelization', 'pointpillars', 'second', 'sparse-convolution', 'bev'],
    refs: ['pointpillars', 'second', 'pvrcnn', 'detection-survey'], formula: 'N_{pillars} \\approx \\frac{X}{p}\\times\\frac{Y}{p}',
    rubric: [['explains pillar = collapsed z into 2D BEV cells with learned point encoding and 2D CNN; voxel keeps z with sparse 3D conv', 'gives grid arithmetic or order-of-magnitude cell counts and identifies loss of vertical distribution for pedestrians/poles'], ['says pillars are strictly better because faster', 'confuses pillars with voxels or ignores height loss']],
    tags: ['pillar', 'voxel', 'calculation', 'representation'],
  }),
  c({
    id: 'repr-point-token-vs-grid', family: 'representations-features', step: 4, level: 3, type: 'contrast',
    title: 'Why did detectors move from point sets and voxel grids to sparse transformers?',
    problem: 'PointNet showed points can be processed directly, years later DSVT and voxel transformers top accuracy lists, while still-voxel methods claim better latency. What does each stage actually add?',
    question: 'Contrast point-set networks, voxel CNNs, and sparse voxel transformers in what they model and what they cost.',
    answer: `**Point-set networks** (PointNet/PointNet++) apply shared MLPs per point and aggregate with max-pooling or local set abstraction. They respect permutation invariance and exact coordinates, are good for segmentation and proposals, but lack efficient long-range context and scale poorly to full-scene 150k-point detection.
**Voxel CNNs** (VoxelNet → SECOND → PointPillars → PV-RCNN) regularise space so convolutions can model local 3D/2D geometry efficiently; sparse convolution avoids empty space, and pillars make it cheap. Their limits: hand-designed grid/anchor/proposal heads; quantisation; receptive fields built layer by layer; difficulty with very sparse far points and long-range dependencies.
**Sparse voxel transformers** (Voxel Transformer, DSVT) keep sparse voxel sets and model global or long-range relations via attention; fully sparse convolution detectors such as VoxelNeXt also operate only on occupied voxels but use sparse convolution, not transformer attention. To make attention affordable, DSVT partitions tokens into local windows and alternates two “rotated” set partitions that swap x/y voxel ordering and shift windows across layers, and query-based heads can remove hand-crafted anchors/NMS. Gains of sparse transformers: long-range context and less hand-tuning; VoxelNeXt-style sparse conv gains: simple, fast occupancy-only computation without attention overhead. Costs: attention latency/memory that grows with tokens, trickier deployment on automotive SoCs, and sensitivity to tokenisation/hyperparameters. They are not automatically better for every constraint: pillars/voxel CNNs remain strong when latency and maturity dominate.`,
    terms: ['pointnet', 'pointnetpp', 'voxelnet', 'second', 'dsvt', 'transformer', 'sparse-attention', 'voxelnext'],
    refs: ['pointnet', 'second', 'dsvt', 'voxelnext', 'detection-survey'],
    promptFigure: 'fig-detection-tree',
    rubric: [['contrasts permutation-invariant point MLPs, regularised sparse voxel/2D CNNs (including VoxelNeXt sparse conv), and windowed sparse attention for long-range context', 'names real costs: point scalability, quantisation/anchors, attention latency/memory and deployment difficulty'], ['claims transformers dominate everything with no trade-offs', 'treats PointNet as the same thing as a voxel transformer']],
    tags: ['transformer', 'representation', 'comparison'],
  }),
  c({
    id: 'repr-eigen-features', family: 'representations-features', step: 5, level: 2, type: 'calculation',
    title: 'What do eigenvalues of the local covariance tell you about a neighbourhood?',
    problem: 'A road surface, a pole, a building facade, and tree foliage all need different labels. Their local point distributions look different—can you quantify that difference?',
    question: 'Given eigenvalues λ₁ ≥ λ₂ ≥ λ₃ of the local covariance, interpret linearity, planarity, and sphericity and give an example surface for each.',
    answer: `For each point, take neighbours (e.g. within radius $r$ or k nearest), compute the covariance matrix, and its eigenvalues sorted $\\lambda_1 \\ge \\lambda_2 \\ge \\lambda_3 \\ge 0$ (normalised by their sum where needed). Each eigenvalue is the variance along a principal direction, and the smallest eigenvector approximates the surface **normal**.
- **Linearity** $(\\lambda_1-\\lambda_2)/\\lambda_1$ high, $\\lambda_2\\approx\\lambda_3\\approx0$: points lie on a line—pole, road-sign edge, curb edge, branch, guardrail.
- **Planarity** $(\\lambda_2-\\lambda_3)/\\lambda_1$ high, $\\lambda_3\\ll\\lambda_2$: points lie on a plane—road ground, wall, roof, door panel.
- **Sphericity** $\\lambda_3/\\lambda_1$ high (all similar): isotropic scatter—foliage, bushes, pedestrians/clutter, noisy blobs.
- **Surface variation** $\\lambda_3/(\\lambda_1+\\lambda_2+\\lambda_3)$: roughness/curvature cue; low on smooth ground, higher at edges and vegetation.
Neighbourhood size is a spatial scale: too large smooths over edges and curves, too small makes normals noisy, especially with range-dependent density. FPFH extends these local normal relationships into a rotation-invariant descriptor for registration, while modern detectors learn similar features directly.`,
    terms: ['eigenvalue-features', 'normal-estimation', 'curvature', 'fpfh', 'density', 'registration'],
    refs: ['open3d', 'lidar-review'], formula: '\\text{linearity}=\\frac{\\lambda_1-\\lambda_2}{\\lambda_1},\\quad \\text{planarity}=\\frac{\\lambda_2-\\lambda_3}{\\lambda_1},\\quad \\text{sphericity}=\\frac{\\lambda_3}{\\lambda_1}',
    rubric: [['defines covariance eigenvalues as variances along principal directions and maps smallest eigenvector to normal', 'correctly interprets linearity/planarity/sphericity and gives surface examples, noting neighbourhood scale/density effects'], ['confuses the largest eigenvector with the surface normal', 'treats one fixed neighbour count as valid at all ranges']],
    tags: ['features', 'eigenvalues', 'calculation'],
  }),
  c({
    id: 'repr-intensity-features', family: 'representations-features', step: 6, level: 2,
    title: 'How do intensity features help ground, lane, and object perception—and how do they mislead?',
    problem: 'Lane markings extracted by thresholding high-intensity points disappear at 60 m and appear on shiny guardrails; a network trained on daylight intensity underperforms at dusk.',
    question: 'Explain how intensity is used in geometric/learned perception and the failure modes of raw-intensity thresholds.',
    answer: `Intensity carries material and geometry cues: retroreflective lane paint and signs are brighter than asphalt, metal guardrails and poles have distinctive returns, and grass/dirt differ from pavement. Uses: (1) **lane-marking detection**—extract high-intensity points near the road surface, aggregate over time, and fit lane curves (clothoids/polynomials) or rasterise intensity into a BEV intensity image for CNNs; (2) **ground/drivable segmentation**—intensity helps separate road paint, gravel, and grass; (3) **object detection/classification**—extra feature per point or per pillar; (4) **calibration and registration**—intensity images correlate with camera edges.
Failure modes of raw thresholds: intensity falls with range (roughly 1/R² power, angle losses, threshold crossing), so paint at 60 m may be below the same threshold as near wet asphalt; incidence angle and surface orientation change return strength; wet roads become specular and can look dark or mirror-bright; retroreflectors saturate/clip and bloom; auto-gain and sensor temperature shift the scale; different sensors/reflectivities are not comparable. Fixes: range/angle-aware calibrated reflectivity, per-ring/local normalisation (e.g. subtract local road baseline, quantile scale per scan), multi-return/saturation flags, and training with sensor-specific augmentation rather than fixed absolute thresholds.`,
    promptFigure: 'fig-intensity-normalization',
    terms: ['intensity', 'calibrated-reflectivity', 'intensity-normalization', 'lane-detection', 'intensity-image', 'retroreflector-saturation'],
    refs: ['lane-2018', 'intensity-norm', 'nchrp-748'],
    rubric: [['lists lane markings, road surface, and object features as intensity uses', 'explains distance/incidence/saturation/wet/sensor dependence and proposes reflectance calibration or local normalisation'], ['uses one fixed absolute intensity threshold for all ranges and weather', 'treats brightness as invariant material identity']],
    tags: ['intensity', 'features', 'lane'],
  }),
  c({
    id: 'repr-density-bias', family: 'representations-features', step: 7, level: 3,
    title: 'How does density variation bias learned features, and what can you do about it?',
    problem: 'A voxel model trained on nuScenes learns that cars near the ego have many points per pillar; at 70 m a car shares a pillar with background points and its score collapses.',
    question: 'Explain why density is a confounder for grid-based detectors and list representation or training remedies.',
    answer: `LiDAR point density falls with $1/R^2$ in elevation and azimuth sampling (plus $1/\\cos\\alpha$ incidence spreading and occlusion). Fixed-size voxels/pillars therefore contain many points near the sensor and one or zero points far away; even without that, nearest-neighbour features and pillar encoders see different counts. A network can latch onto **point count/occupancy** as a shortcut for “object nearby and big” rather than learning geometry, so far sparse objects or dense near clutter are mis-scored. The same applies to range images, where pixel footprint grows with range and a far pedestrian is only a few pixels.
Remedies: (1) **normalise counts/statistics**—use mean/centroid features and density-aware normalisation (divide by expected count or encode point count explicitly) rather than raw sums; (2) **range-aware grids**—non-uniform voxel/pillar sizes or log-polar/multi-resolution BEV so far cells cover larger areas; (3) **multi-scan aggregation** or ROI densification for far objects; (4) **point-centric refinement**—PV-RCNN/keypoint sampling from raw points avoids voxel dilution; (5) **augmentation**—simulate range-dependent sparsity, random point dropouts, and density shifts; (6) **training objectives**—per-range loss weighting, focal sampling of far objects, and evaluation stratified by range; (7) **representation**—range images with masks or cylindrical coordinates where angular structure is uniform.`,
    promptFigure: 'fig-density-vs-range',
    terms: ['density', 'voxelization', 'pillar', 'pvrcnn', 'temporal-aggregation', 'angular-resolution'],
    refs: ['pointpillars', 'pvrcnn', 'nuscenes', 'detection-survey'],
    rubric: [['explains 1/R² density and that fixed grid cells see different point counts as a shortcut/confounder', 'gives at least three concrete remedies spanning normalisation, range-aware grids, aggregation, point refinement, augmentation, or stratified evaluation'], ['attributes far-range errors only to lower object size', 'ignores that point count per pillar changes with range']],
    tags: ['density', 'features', 'bias'],
  }),
  c({
    id: 'repr-design-occupancy', family: 'representations-features', step: 8, level: 4, type: 'design',
    title: 'Boxes, BEV features, or occupancy: what representation should an L3 highway system use?',
    problem: 'A safety case must cover not only cars and trucks but debris, fallen cones, construction barriers, and irregular loads on a highway. Box detectors give clean outputs but may miss unusual geometry; occupancy is heavier.',
    question: 'Propose a representation and feature strategy that serves both box-level tracking and irregular-obstacle coverage at highway range, and defend the compute and validation costs.',
    answer: `An L3 highway stack needs multiple outputs, so one representation rarely suffices. A defensible architecture: (1) a shared **voxel/BEV backbone** (sparse 3D conv or pillar/range front end, possibly with camera fusion in BEV via BEVFusion-style lifting) producing multi-scale features; (2) a **3D detection head**—CenterPoint is a heatmap head, not query-based—giving boxes and velocity for vehicles, trucks, and pedestrians needed by tracking and planning (a TransFusion-style transformer decoder is an alternative); (3) a **dense occupancy/semantic-voxel head** at a coarser BEV resolution (e.g. 0.2–0.4 m) predicting occupied/free/unknown and coarsely classes to catch irregular debris, overhangs, and loads outside the closed-set classes; (4) **range-aware features**—voxel/pillar sizes or feature normalisation adapted with range, plus a far-field branch (ROI) that preserves sparse far points; (5) per-point confidence from multi-echo, intensity, and sensor health so the occupancy/box heads can down-weight rain or ghosts.
Why not occupancy only? It is hard to track instances and estimate velocity, memory scales with grid volume, and dense labels are scarce; training often uses boxes→voxel labels (LiDAR-only supervision), which inherits box blind spots. Why not boxes only? Open-set debris and mis-shaped cargo violate the closed-set assumption and have no box prior; SOTIF requires coverage of unknown obstacles. Practical approach: boxes as primary for tracked dynamic objects, occupancy as a safety monitor/fallback channel (including free-space and unknown), plus temporal consistency and disagreement flags between heads. Compute: keep occupancy at coarse BEV (0.2–0.4 m) and only at near/mid range (≤80–100 m) for resolution, with sparse far-field points handled by the detection head; validate p99 latency on the target SoC and per-range/per-class recall including unknown-object injection tests.`,
    promptFigure: 'fig-representations',
    terms: ['occupancy', 'bev', 'centerpoint', 'bevfusion', 'voxel-grid', 'density', 'free-space', 'sotif'],
    refs: ['centerpoint', 'bevfusion', 'detection-survey', 'voxelnext'],
    rubric: [['combines a shared sparse voxel/BEV backbone with a box (heatmap or transformer) head and coarse occupancy/free-space head for irregular obstacles', 'defends range-aware features, compute budget on target SoC, and validation including unknown objects and latency'], ['chooses occupancy-only or boxes-only without addressing tracking/velocity or open-set debris', 'ignores range-dependent sparsity or hardware latency']],
    tags: ['design', 'representation', 'occupancy', 'l3'], artifact: 'design', scope: 'vehicle',
  }),
];
