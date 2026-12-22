import { c } from './helpers';

/** Phase 7: 3D detection (12) and segmentation/tracking (10). 22 cards. */
export const perceptionAppliedCards = [
  // ── detection (12) ────────────────────────────────────────────────────
  c({
    id: 'det-anchor-free-query', family: 'detection', step: 1, level: 2, type: 'contrast',
    title: 'Anchors, centre heatmaps, or object queries: how do detection heads differ?',
    problem: 'Every 3D detector turns features into boxes, yet three families of heads make that final step in very different ways and fail differently.',
    question: 'Compare anchor-based, anchor-free centre-based, and query-based detection heads on what they predict and how boxes are selected.',
    answer: `**Anchor-based** heads (PointPillars, SECOND, PV-RCNN) place predefined rotated 3D boxes at grid locations with several sizes/yaws, and classify each as object/background while regressing deltas (centre, size, yaw). Many anchors share a positive and require IoU-based target assignment; rotation, anchor design, and NMS matter. Robust and mature, but sensitive to anchor hyperparameters and imbalanced positives.
**Anchor-free / centre-based** heads (CenterPoint, VoxelNeXt) represent an object by its BEV centre. A Gaussian heatmap gives the centre location; at the peak the head regresses size, height/offset, yaw, and velocity. No anchors, simpler assignment, naturally handles rotated boxes, and gives a centre-based tracking extension.
**Query-based** heads (DETR-style, TransFusion, sparse query heads) start from a fixed or proposal set of object queries/tokens and refine boxes through layers or attention, with one-to-one Hungarian matching. They avoid hand-crafted anchors and often NMS, and can fuse camera context through cross-attention, but need good queries, careful matching/L1 losses, more epochs or proposals, and may miss small/thin objects without dense supervision.`,
    terms: ['anchor', 'bounding-box', 'centerpoint', 'pointpillars', 'pvrcnn', 'nms', 'hungarian-algorithm', 'transfusion'],
    refs: ['pointpillars', 'second', 'centerpoint', 'transfusion', 'bevfusion'],
    promptFigure: 'fig-anchors-nms',
    rubric: [['contrasts anchor regressions + IoU assignment, centre heatmap peaks + direct regression, and object queries + set matching', 'links each to its post-processing (NMS vs peak extraction vs one-to-one) and main hyperparameter/weakness'], ['says anchor-free means no post-processing at all', 'treats all head families as identical']],
    tags: ['detection', 'head', 'comparison'],
  }),
  c({
    id: 'det-pointpillars-pipeline', family: 'detection', step: 2, level: 2,
    title: 'Walk through PointPillars from raw points to 3D boxes.',
    problem: 'PointPillars is a common speed/accuracy baseline, yet its efficiency and its errors on vertical objects both come from the same design choice.',
    question: 'Describe how PointPillars encodes a point cloud and produces boxes, and explain what the pillar step buys and costs.',
    answer: `PointPillars: (1) crop the cloud to a fixed ROI and convert to Cartesian; (2) grid the BEV plane into pillars of side ~0.16–0.25 m, grouping all points in each occupied pillar (no z grid); (3) encode each pillar with a small PointNet—shared linear layers plus ReLU plus max-pool over points—augmented with pillar xyz offsets and centre offsets, giving a feature per pillar; (4) scatter these features onto a 2D BEV pseudo-image across the full grid; (5) run a 2D CNN backbone/neck (conv + upsampling) for multi-scale BEV features; (6) an SSD-style anchor head predicts class scores and box deltas for 3D anchor boxes (yaw 0° and 90°); (7) decode, apply rotated NMS. Fast (superior speed/accuracy trade-off at publication) and plays well with 2D CNN/BEV architectures.
Cost: collapsing z means points at all heights share one feature; tall/thin objects (pedestrians, poles, cyclists) and overhangs lose vertical details, and the fixed pillar size under-samples far objects. The learned feature must reconstruct height info indirectly, which is harder for small or sparse objects.`,
    terms: ['pointpillars', 'pillar', 'bev', 'pointnet', 'anchor', 'nms', 'point-cloud'],
    refs: ['pointpillars', 'detection-survey', 'lidar-review'],
    promptFigure: 'fig-detection-tree',
    rubric: [['traces ROI → pillars → per-pillar PointNet encoding with offsets → 2D BEV pseudo-image → 2D CNN → anchor box decode/NMS', 'explains z-collapse efficiency and loss of vertical detail for pedestrians/poles'], ['calls PointPillars a 3D voxel CNN', 'omits the per-pillar point encoding or the 2D scatter step']],
    tags: ['pointpillars', 'detection', 'architecture'],
  }),
  c({
    id: 'det-voxelnet-second', family: 'detection', step: 3, level: 3,
    title: 'What did VoxelNet start and how did SECOND make voxel detection practical?',
    problem: 'Voxel grids in a 100 m scene are over 90% empty, so dense 3D convolution is extremely wasteful, and naive 3D detectors are both slow and rotation-sensitive.',
    question: 'Explain the VoxelNet pipeline and SECOND’s key changes: sparse convolution, improved loss, and data augmentation.',
    answer: `**VoxelNet** grouped points into 3D voxels and processed each occupied voxel with a Voxel Feature Encoder (a small PointNet over points inside, plus offsets), producing a 4D sparse feature tensor. A 3D convolutional middle block then produced a dense BEV feature map for a Region Proposal Network. It showed end-to-end voxel detection works, but dense 3D convolutions over a mostly empty grid were slow and memory-hungry.
**SECOND** (Sparsely Embedded Convolutional Detection) keeps the voxel feature encoder but replaces dense 3D conv with **sparse convolution** that evaluates only at occupied voxel locations (using a rulebook of active sites), dramatically cutting compute (~3–7× reported speedups) and memory. It also introduces an improved **loss** formulation—focal-style classification weighting for class imbalance plus a sine-error yaw regression (sine-parameterised angle loss) with a direction classifier—and richer **data augmentation**, notably ground-truth sampling (copying objects from other scenes with per-object rotation/translation). Anchor IoU assignment itself was already standard, not a SECOND novelty. Together these made voxel-based detection accurate and practical, establishing the backbone pattern reused by many later detectors.`,
    promptFigure: 'fig-sparse-convolution',
    terms: ['voxelnet', 'second', 'sparse-convolution', 'voxel-feature-encoder', 'voxelization', 'anchor'],
    refs: ['second', 'voxelnet', 'lidar-review'],
    rubric: [['explains voxel encoder and dense 3D conv bottleneck in VoxelNet', 'names sparse convolution at active voxels, sine-error angle loss with direction classifier, and ground-truth-sampling augmentation as SECOND’s contributions (not IoU anchor assignment)'], ['claims SECOND removes voxelisation or uses 2D pillars', 'cannot say why sparse convolution saves compute']],
    tags: ['second', 'voxelnet', 'detection', 'architecture'],
  }),
  c({
    id: 'det-pvrcnn', family: 'detection', step: 4, level: 3,
    title: 'Why add point-level refinement to a voxel detector like PV-RCNN?',
    problem: 'Voxel encoders blur exact points into cells, and small boxes or precise yaw suffer. A second stage wants raw point features around proposals without running a full point network on the whole scene.',
    question: 'Explain PV-RCNN’s two-stage design: voxel proposal generation plus keypoint and RoI-grid point-set abstraction.',
    answer: `**PV-RCNN** combines voxel and point representations. Stage 1: a sparse 3D voxel CNN produces BEV features and 3D proposals (anchor-based), efficient over the full scene. It also selects a small set of **scene keypoints** by furthest-point sampling on the raw points—2,048 on KITTI and 4,096 on Waymo—and gathers a multi-scale voxel feature at each keypoint by voxel set abstraction.
Stage 2: for each proposal, a **RoI-grid** samples points inside the 3D box, and a point-based set-abstraction step pools features from the proposal grid and the global scene keypoints (via radius search over the few keypoints only, which keeps it cheap), then refines the box (centre, size, yaw, score).
Why: voxel features give an efficient scene overview, while the point/keypoint pathway restores fine-grained, exact-position features around objects and long-range context from the scene keypoints; proposals become more accurate, especially for localisation and orientation. Costs: two stages, extra keypoint/RoI sampling and point ops, larger latency and deployment complexity than single-stage PointPillars/SECOND; still needs anchors/NMS and sparse-conv libraries.`,
    terms: ['pvrcnn', 'sparse-convolution', 'voxelization', 'pointnetpp', 'anchor', 'nms'],
    refs: ['pvrcnn', 'second', 'detection-survey'],
    promptFigure: 'fig-detection-tree',
    rubric: [['describes stage-1 sparse voxel proposals, FPS keypoints on raw points (2,048 KITTI / 4,096 Waymo) gathered multi-scale from voxels, and RoI-grid point set abstraction for box refinement', 'explains why the hybrid recovers fine localisation/context without full-scene point processing and names two-stage cost'], ['says PV-RCNN uses points only and no voxel CNN', 'thinks the second stage re-runs voxelisation on raw points']],
    tags: ['pvrcnn', 'detection', 'two-stage'],
  }),
  c({
    id: 'det-centerpoint', family: 'detection', step: 5, level: 2,
    title: 'How does CenterPoint find and track objects, and what happens when two centres collide?',
    problem: 'A pair of parked cars partly overlap in BEV, and a pedestrian’s box centre is not at a pillar centre. Centre-based detectors handle this differently from anchors.',
    question: 'Explain CenterPoint’s heatmap, regression, and tracking extension, plus its strengths and failure cases around centres.',
    answer: `CenterPoint converts boxes to **BEV centre points**: class-specific Gaussian heatmaps supervised with a penalty-reduced focal loss, with sub-voxel offsets regressed at each peak. From the peak’s backbone feature it also regresses box dimensions, centre height and bottom height, yaw (sometimes via bin-based classification), and **velocity** (vx, vy) for tracking. It is anchor-free, NMS-free among classes (local-max peak extraction, e.g. 3×3 max-pool), and its two-stage variant adds a light ROI head on BEV features.
Tracking is a natural fit: CenterPoint Tracking propagates each previous object centre into the next frame using its predicted velocity and performs greedy closest-distance matching to the new heatmap peaks—simple and fast, without track queries.
Weaknesses: two objects with the **same BEV centre** (e.g. stacked/overlapping or one behind another in a narrow pillar, or a pedestrian in front of a car centre) collapse into one peak; Gaussian heatmap size/overlap and regressed yaw/height matter; small/thin objects have weak peaks under voxelisation, and velocity regression can be inconsistent without temporal context. One-stage localisation precision is lower than RoI-refined or point-refined methods.`,
    terms: ['centerpoint', 'anchor', 'nms', 'bounding-box', 'doppler-velocity', 'kalman-filter'],
    refs: ['centerpoint', 'voxelnext', 'detection-survey'],
    rubric: [['describes class Gaussian centre heatmaps, offset/size/height/yaw/velocity regressions, and greedy closest-distance matching of velocity-projected centres', 'names anchor-free/NMS-free benefits and centre-collision/small-object failure modes'], ['treats the heatmap peak as equivalent to anchor IoU matching', 'claims CenterPoint cannot track without a Kalman filter']],
    tags: ['centerpoint', 'detection', 'tracking'],
  }),
  c({
    id: 'det-voxelnext-fully-sparse', family: 'detection', step: 6, level: 3,
    title: 'What does “fully sparse” detection remove from the CenterPoint-style pipeline?',
    problem: 'A stack still converts sparse voxel features into dense BEV feature maps and runs 2D CNN heads over a grid that is mostly empty, which costs memory on large ROIs.',
    question: 'Explain VoxelNeXt’s fully sparse design and how it predicts boxes without dense BEV feature maps or hand-crafted proposals.',
    answer: `**VoxelNeXt** predicts objects directly from sparse voxel features. A sparse 3D voxel backbone produces features at occupied voxels only. Instead of scattering these into a dense BEV pseudo-image and running a dense 2D detection head (as CenterPoint does after voxelisation), a **sparse head** predicts class and box attributes at each occupied voxel feature using a sparse pillar representation (abstract each voxel feature to its pillar/column), with centre heatmap-style supervision and query-like matching so a voxel near an object centre predicts that object. It removes the dense BEV feature map and dense 2D conv head (and anchor/proposal generation), reducing memory and allowing larger ROIs/higher resolution.
Key ideas: object centres are usually near occupied voxels, so dense empty space need not be materialised; sparse voxel features can learn both detection and tracking (VoxelNeXt supports multi-object tracking with sparse features). Trade-offs: sparse ops/backbones are less universal on automotive hardware than dense 2D CNN blocks, hyperparameter/implementation sensitivity (sparse kernels, grid size), and the head relies on voxel features being rich enough for small objects; deployment tooling and operator support remain practical barriers compared with mature PointPillars/SECOND stacks.`,
    terms: ['voxelnext', 'sparse-convolution', 'centerpoint', 'bev', 'voxelization', 'pillar'],
    refs: ['voxelnext', 'centerpoint', 'second'],
    promptFigure: 'fig-detection-tree',
    rubric: [['explains predicting boxes from occupied sparse voxel features and dropping dense BEV maps/anchor proposals', 'names memory/ROI-resolution motivation and sparse-operator deployment/implementation trade-offs'], ['says VoxelNeXt is a dense BEV detector like CenterPoint', 'thinks removing sparse convolution is the contribution']],
    tags: ['voxelnext', 'sparse', 'detection'],
  }),
  c({
    id: 'det-transfusion', family: 'detection', step: 7, level: 3,
    title: 'How does TransFusion fuse camera features into LiDAR detection, and what happens if the camera fails?',
    problem: 'LiDAR gives accurate geometry but limited semantics; cameras give colour/texture but no depth, are affected by glare and night, and may be delayed or dropped. Fusion must help when camera works and degrade gracefully when it does not.',
    question: 'Explain TransFusion’s proposal-then-cross-attention design and its mechanism for robustness to degraded image features.',
    answer: `**TransFusion** is a soft-association transformer detector. It uses convolutional LiDAR/camera backbones and a transformer decoder. The first decoder layer predicts initial 3D boxes from LiDAR with a sparse set of object queries; the second decoder layer fuses those queries with image features through **spatially modulated cross-attention**, using spatial and contextual relationships so each query can adaptively decide where and what to take from the image (and discount occluded or misaligned image regions). In addition, **image-guided query initialization** seeds object queries with image features to help find objects that are difficult to detect in the point cloud, so proposals are not all camera-independent. Image features also guide classification through the same attention.
Result: image guidance refines class and localisation when aligned and informative, and soft association is more robust to degraded images/calibration error than hard projection fusion; because many boxes start from LiDAR and attention is learned, the detector degrades gracefully when the camera is occluded or dropped. Caveats: needs accurate LiDAR–camera calibration and time sync; cross-attention is heavier than early concatenation; the robustness is soft (not a formal guarantee) and still depends on image features for classes LiDAR struggles with.`,
    terms: ['transfusion', 'sensor-fusion', 'transformer', 'calibration', 'bounding-box', 'sparse-attention'],
    refs: ['transfusion', 'detection-survey', 'calib-survey-2024'],
    promptFigure: 'fig-detection-tree',
    rubric: [['describes LiDAR-proposal decoder layer plus image-guided query initialization and spatially modulated query-to-image cross-attention, noting proposals are not all camera-independent', 'explains graceful degradation if camera is occluded/misaligned and notes dependence on calibration and attention cost'], ['says all boxes come from image features', 'assumes fusion is invariant to calibration error or camera failure']],
    tags: ['transfusion', 'fusion', 'detection', 'transformer'],
  }),
  c({
    id: 'det-bevfusion', family: 'detection', step: 8, level: 3,
    title: 'What is the BEVFusion bet, and why is a shared bird’s-eye-view space powerful?',
    problem: 'A camera perceives pedestrians and lane context, LiDAR gives metric geometry, and tasks include detection and BEV segmentation; fusing in image space or box space forces awkward compromises.',
    question: 'Explain BEVFusion’s unified BEV representation, how it converts camera and LiDAR features into it, and the efficiency challenge it solves.',
    answer: `**BEVFusion** lifts each modality into a shared **bird’s-eye-view (BEV)** feature space and fuses there, then attaches multiple task heads (3D detection, BEV map/segmentation). Camera features are lifted to BEV using depth distribution and camera-to-BEV transforms (a view-transformer-style depth-based splatting, made efficient by precomputing the transformation and optimising BEV pooling); LiDAR features from a voxel/pillar backbone are flattened into BEV. A convolutional BEV encoder fuses them; heads include a CenterPoint-style detection head (adds velocity via temporal fusion in tracking variant) and a BEV map segmentation head.
Why: BEV is a natural common geometry for driving—no perspective ambiguity, easy multi-camera 360° fusion, aligns with planning/mapping and multi-task heads, and camera semantics compensate for sparse/dark/occluded LiDAR regions. It differs from proposal-level fusion (TransFusion), where cross-attention happens per box and often only helps detection. Costs: camera-to-BEV lifting is sensitive to depth error and calibration; BEV pooling in naive implementations is slow (BEVFusion’s optimisation is a key contribution); the shared grid quantises geometry; fusing early means LiDAR errors (ghosts/misalignment) can affect camera-derived BEV and vice versa; training needs multi-task datasets/labels.`,
    terms: ['bevfusion', 'bev', 'sensor-fusion', 'centerpoint', 'calibration', 'density'],
    refs: ['bevfusion', 'centerpoint', 'detection-survey'],
    promptFigure: 'fig-bevfusion',
    rubric: [['explains lifting camera + LiDAR features into shared BEV features for multi-task heads and efficient BEV pooling', 'contrasts with proposal-level fusion and names depth/calibration sensitivity and shared-grid error propagation'], ['says BEVFusion concatenates raw point clouds with pixels', 'ignores camera-to-BEV depth lifting or multi-task benefit']],
    tags: ['bevfusion', 'fusion', 'bev', 'detection'],
  }),
  c({
    id: 'det-dsvt-window-attention', family: 'detection', step: 9, level: 4,
    title: 'How does DSVT make transformer attention affordable over sparse 3D voxels?',
    problem: 'Full attention over tens of thousands of voxels is quadratic and too slow for real-time detection; reducing voxels too aggressively loses small objects.',
    question: 'Explain DSVT’s dynamic sparse window attention with rotated sets, and why rotation/shifting matters for 3D objects.',
    answer: `**DSVT (Dynamic Sparse Voxel Transformer with Rotated Sets)** partitions sparse voxels into local **windows** (sets) and applies self-attention only inside each set—turning quadratic global attention into roughly linear cost in the number of voxels. To avoid boundary effects from one fixed partition, it alternates between two **rotated set partitions** across consecutive layers: the partitions swap the **x/y voxel ordering** and shift/offset the windows (not a yaw-rotation of the point cloud or grid), so voxels split by one partition are grouped together in the other and information crosses window boundaries. It also uses dynamic set pooling / attention-style 3D pooling to handle varying voxel counts and support downsampling while encoding geometry.
Why alternate? Axis-aligned windows cut objects and split neighbours in one ordering; swapping x/y ordering and shifting windows creates cross-set/cross-window connections without rotating the scene, reducing boundary artifacts. It reports strong detection gains with real-time-capable, deployment-friendly inference (e.g. ~27 Hz in the paper’s setting with TensorRT). Costs: custom sparse attention/set-building operations, dynamic shapes/scatter-gather complexity, more complex training, and window/partition hyperparameters—so it is a powerful research approach rather than drop-in automotive middleware.`,
    terms: ['dsvt', 'sparse-attention', 'transformer', 'voxelization', 'waymo-open-dataset', 'sparse-convolution'],
    refs: ['dsvt', 'waymo', 'detection-survey'],
    promptFigure: 'fig-detection-tree',
    rubric: [['explains windowed/local sparse attention and alternating x/y ordering plus shifted set partitions (not yaw-rotating the grid) to cross window boundaries', 'connects to boundary/cross-window effects and deployment/custom-kernel costs'], ['describes full global attention over all voxels', 'says rotation is only test-time augmentation']],
    tags: ['dsvt', 'transformer', 'attention', 'detection'],
  }),
  c({
    id: 'det-metrics-nds', family: 'detection', step: 10, level: 3, type: 'calculation',
    title: 'A paper reports mAP 0.68, mATE 0.28 m, mAOE 0.31, mAVE 0.24 m/s, and mAAE 0.19. What is NDS, and what does it hide?',
    problem: 'nuScenes style leaderboards summarise detection with one number, NDS. But a team building an L3 highway stack needs to know which errors actually affect safety.',
    question: 'Compute the nuScenes detection score from these values and explain what NDS weights, and what it does not tell you.',
    answer: `nuScenes defines NDS as $\\mathrm{NDS}=\\frac{1}{10}\\big(5\\,\\mathrm{mAP}+\\sum_{i} (1-\\mathrm{TP}_i)\\big)$, where true-positive errors are mATE (translation), mASE (scale), mAOE (orientation), mAVE (velocity), and mAAE (attribute), each weight 1 and clipped to [0,1] in the score. The 5× weight is on mAP; all five TP metrics have weight 1. AP matching is averaged over classes and centre-distance thresholds (0.5, 1, 2, 4 m); the TP errors are not averaged over those thresholds (that matching applies to AP only). Using the simplified form typical of tables: $\\text{NDS}\\approx\\frac{1}{10}[5(0.68)+(1-0.28)+(1-\\text{mASE})+(1-0.31)+(1-0.24)+(1-0.19)]$.
With mASE, say, 0.22 (unreported here): terms are 3.40 + 0.72 + 0.78 + 0.69 + 0.76 + 0.81 = 7.16 → **NDS ≈ 0.716** (the exact score also depends on per-class averages and clipping).
What it hides: NDS is a dataset-average weighted toward near/mid-range common classes (cars dominate), uses generous centre-distance matching rather than tight IoU for AP, does not report per-range recall, pedestrian/cyclist performance separately, unknown/irregular obstacles, false positives per frame/kilometre, calibration or weather stratification, latency, or failure severity. A high NDS can coexist with poor far-range small-object recall. NDS should be a benchmark filter, not the safety metric.`,
    terms: ['nds', 'map', 'mate', 'maoe', 'mave', 'nuscenes', 'bounding-box'],
    refs: ['nuscenes', 'detection-survey', 'argoverse2'],
    formula: '\\mathrm{NDS}=\\frac{1}{10}\\left(5\\,\\mathrm{mAP}+\\mathrm{mATE}_{TP}+\\mathrm{mASE}_{TP}+\\mathrm{mAOE}_{TP}+\\mathrm{mAVE}_{TP}+\\mathrm{mAAE}_{TP}\\right)',
    rubric: [['writes the 5×mAP plus five unit-weight TP errors formula and computes about 0.716 with the stated mASE assumption', 'critiques class/range averaging, centre-distance matching, missing stratified recall/false alarms/unknowns/latency'], ['treats NDS as a percentage or as computed from mAP alone', 'claims NDS guarantees safety or that IoU drives nuScenes mAP']],
    tags: ['metrics', 'nds', 'calculation', 'evaluation'],
  }),
  c({
    id: 'det-nms-rotated', family: 'detection', step: 11, level: 3, type: 'figure',
    title: 'Why do two boxes on the same car survive suppression—or one box disappear on two parked cars?',
    problem: 'A visualisation shows two high-scoring boxes on one long truck at slightly different yaws, while a dense row of parked cars on a diagonal loses every other car after NMS.',
    question: 'Explain rotated 3D NMS, why its IoU threshold is hard to set for long/large objects, and how missed suppression creates duplicates or lost objects.',
    answer: `**NMS** sorts detections by score, keeps the top box, and suppresses other same-class (or class-agnostic) boxes whose overlap with a kept box exceeds an IoU threshold. In 3D, overlap must be computed on rotated boxes (BEV rotated IoU, sometimes 3D IoU or GIoU/DIoU). Axis-aligned IoU overestimates overlap for rotated boxes, so using it over-suppresses neighbours and creates lost objects.
The threshold problem: IoU is sensitive to size and yaw error. For a 12 m truck, two boxes offset along the length by 0.5 m still have IoU above 0.9 and are suppressed; duplicates on a long truck instead come from yaw or length error—e.g. a 5–10° yaw difference (or a wrong length estimate) can drop rotated IoU below a strict threshold so both boxes survive. Conversely, adjacent parked cars with correct orientation have near-zero rotated IoU, so a single global threshold cannot explain losing every other car; if axis-aligned boxes are used as the NMS surrogate, their inflated overlap suppresses diagonal neighbours and causes those lost objects. Standard 3D NMS ignores height unless 3D IoU is used, suppresses objects with physically overlapping BEV (pedestrian next to a car, pole in front of a sign), and the highest-scoring box may be the worse-localised one.
Fixes: class-wise rotated NMS with per-class/size-aware thresholds; use 3D IoU or centre-distance/NMS variants; soft-NMS or weighted box fusion; learnable/NMS-free query heads; check duplicates/loss on long and overlapping objects in evaluation. NMS tuning should be validated by range and object size, not on overall mAP alone.`,
    promptFigure: 'fig-anchors-nms',
    terms: ['nms', 'iou', 'rotated-iou', 'bounding-box', 'anchor', 'centerpoint'],
    refs: ['pointpillars', 'centerpoint', 'detection-survey'],
    rubric: [['explains score-sorted suppression using rotated IoU and the trade-off of threshold for large/small/overlapping objects', 'gives failure examples (truck duplicate from yaw/length error vs axis-aligned NMS suppressing diagonal parked cars) and fixes: rotated/3D IoU, size-aware thresholds, soft-NMS, NMS-free heads'], ['computes 2D axis-aligned IoU ignoring yaw', 'says a single global threshold is optimal for all classes']],
    tags: ['nms', 'figure-analysis', 'detection'],
  }),
  c({
    id: 'det-range-recall-gap', family: 'detection', step: 12, level: 4, type: 'diagnostic',
    title: 'Overall mAP rose from 62 to 68, but 100–150 m pedestrian recall fell. What is the defect and how do you fix it?',
    problem: 'A perception team replaces pillars with a larger-voxel transformer backbone plus multi-scan aggregation. Overall nuScenes mAP and NDS improve. Field data from the 100 km/h highway programme show more missed far pedestrians and late detections between 80 and 150 m, plus slightly more ghost boxes after rain.',
    question: 'Diagnose likely causes from the model change, specify the metrics and ablations that prove it, and propose a fix that preserves the overall gains.',
    answer: `Likely mechanisms: (1) **loss of far-field density/resolution**—larger voxels/ROI and multi-scan pooling plus a downsampling backbone favour common near/mid classes; after rain, ghost points or temporal smear may also be aggregated; far pedestrians have only a handful of points so voxel quantisation and point aggregation dilute their peak signals. (2) **dataset/class prior**—overall mAP rises from near/mid cars while pedestrians are rare at 100–150 m; the centre-distance AP and averaging hide the subgroup. (3) **temporal aggregation side effects**—stale scans and motion compensation/trails near moving objects; far cold objects appear late. (4) **evaluation noise/overfit to validation cameras**—check cross-dataset (Argoverse/Waymo or truck-mounted logs) and sensor calibrations.
Evidence to collect: per-range (0–30, 30–60, 60–90, 90–130, 130–180 m) recall/precision for pedestrians, cyclists, small debris and cars; point-count-on-target histograms; false positives per frame and per range in rain; latency p50/p99 on target SoC; ablation of one change at a time (voxel size, backbone, aggregation, augmentation) and retraining with range-stratified evaluation. Also plot recall vs range and time-to-first-detection for tracking.
Fix options: keep the accuracy gains for common classes but add a far-field ROI/high-resolution branch (e.g. 0.1 m ROI/neck/P2 features), use multi-resolution BEV or non-uniform voxels, keep a point-level refinement head/pvrcnn-style keypoints, weight loss/sampling by range and rare classes, restrict temporal aggregation to static regions or use fewer scans with motion compensation, augment with simulated range-dependent point dropout under voxelisation, and filter rain ghosts before aggregation. Gate the model on worst-range recall and ghost FP rate, not NDS alone.`,
    promptFigure: 'fig-range-stratified-recall',
    terms: ['density', 'voxelization', 'temporal-aggregation', 'nuscenes', 'nds', 'outlier-removal', 'argoverse-2'],
    refs: ['nuscenes', 'argoverse2', 'waymo', 'voxelnext'],
    rubric: [['links far-pedestrian decline to sparsity/voxel quantisation/class priors and possible aggregation/rain effects from the change', 'proposes per-range per-class recall/precision, point-count histograms, ablations, latency and cross-dataset checks, and a far-field branch/sampling/aggregation fix'], ['raises the NMS threshold or adds training epochs as the fix', 'accepts overall mAP/NDS improvement as evidence for highway safety']],
    tags: ['diagnostic', 'far-range', 'detection', 'metrics'],
  }),

  // ── segmentation-tracking (10) ────────────────────────────────────────
  c({
    id: 'seg-types', family: 'segmentation-tracking', step: 1, level: 2, type: 'contrast',
    title: 'Semantic, instance, panoptic, and occupancy: which scene questions does each answer?',
    problem: 'A planner asks: where is the road, which individual cars are there, where are unclassified obstacles, and which space is free? No single label type answers all four.',
    question: 'Distinguish semantic segmentation, instance/panoptic segmentation, and occupancy/free-space prediction in output and use.',
    answer: `**Semantic segmentation** assigns a class to every point/voxel (road, sidewalk, car, vegetation, pole, building). It answers “what kind of surface is here?”—useful for drivable surface, ground, and context—but it fuses all cars into one class and does not separate instances.
**Instance segmentation** assigns a separate mask/id to each object instance (each car, pedestrian), typically via clustering/box-based masks or slot/query heads. **Panoptic segmentation** unifies semantic (“stuff”: road, vegetation) and instance (“things”: vehicles, pedestrians) labels into one per-point/voxel output, giving a complete scene description.
**Occupancy / free-space prediction** predicts whether each voxel or BEV cell is occupied (often with semantic class, flow, and free/unknown distinction) rather than focusing on countable objects. It handles irregular geometry/unknown obstacles, supports planning directly (drivable/free), and is often derived from boxes via box-to-voxel labels or learned 3D occupancy networks. It is not the same as semantic segmentation: occupancy is about presence/free space and uncertainty; panoptic is about classifying everything; boxes are about trackable objects. A full stack may combine boxes + panoptic semantics + occupancy/free-space, with consistency checks.`,
    terms: ['semantic-segmentation', 'panoptic-segmentation', 'occupancy', 'free-space', 'occupancy-grid', '3d-object-detection'],
    refs: ['seg-experiments', 'detection-survey', 'lidar-review'],
    rubric: [['defines semantic per-point classes, panoptic = semantic stuff + instance things, occupancy/free-space voxel presence', 'connects each to planner questions: drivable surface, individual objects, unknown obstacles'], ['confuses panoptic segmentation with occupancy prediction', 'says semantic segmentation distinguishes individual cars']],
    tags: ['segmentation', 'occupancy', 'comparison'],
  }),
  c({
    id: 'seg-backbones-compare', family: 'segmentation-tracking', step: 2, level: 3,
    title: 'RangeNet++, SalsaNext, Cylinder3D, SPVNAS: what is the real architectural trade-off?',
    problem: 'A segmentation survey compares projection-based range-image CNNs with voxel and point/voxel architectures; each wins on different datasets and metrics.',
    question: 'Compare spherical range-image segmentation, cylindrical/voxel methods, and point-voxel/sparse methods on representation, boundary quality, speed, and robustness.',
    answer: `**RangeNet++ / SalsaNext** project points to a spherical range image and run 2D CNNs (encoder-decoder) for per-pixel class, then re-project/kNN post-process to points. Fast and simple, benefit from large 2D datasets; weaknesses: range-dependent pixel scale, mixed pixels/interpolation at boundaries, occlusion/azimuth seam, and duplicate projection near poles; SalsaNext adds uncertainty and better context.
**Cylinder3D / voxel 3D CNNs** use cylindrical or Cartesian voxel grids with sparse/asymmetric 3D convolutions, preserving 3D structure, better for ground/structures and vertical separation; heavier memory/compute and quantisation, with cylindrical grids handling 360° wrap better.
**SPVNAS / point-voxel sparse methods** mix sparse point-voxel convolutions and point operations via architecture search for efficiency; stronger accuracy/efficiency trade-offs but complex training and deployment. **Projection + multi-view** fusion or **sparse transformers** also exist. The 2025 experimental study found that differences in accuracy are often smaller than expected and that robustness may depend on training/testing distances, point density, and dataset biases—so architecture choice should be validated on the target sensor and scene distribution, not leaderboard rank.
Practical: range-image for fast/simple/cheap, cylindrical/voxel for accurate 3D, sparse point-voxel for efficient high accuracy with custom op support. Measure latency and memory on the target SoC and evaluate per-class/per-range IoU/mIoU in rain, night, and different sensors; run downstream checks (free-space, ground) because mIoU hides safety-critical class errors.`,
    terms: ['semantic-segmentation', 'range-image', 'cylinder3d', 'spvnas', 'sparse-convolution', 'rangenet', 'salsanext'],
    refs: ['rangenet', 'salsanext', 'cylinder3d', 'spvnas', 'seg-experiments'],
    promptFigure: 'fig-segmentation-tracking',
    rubric: [['maps range-image, cylindrical/sparse voxel, and point-voxel search methods to representation, quality, and cost', 'notes range-dependent artifacts/robustness and validation on target data/hardware'], ['picks the highest mIoU paper result as sufficient for deployment', 'treats Cylinder3D and RangeNet++ as the same representation']],
    tags: ['segmentation', 'architecture', 'comparison'],
  }),
  c({
    id: 'seg-free-space', family: 'segmentation-tracking', step: 3, level: 3,
    title: 'How do you turn a segmented cloud into trustworthy free space?',
    problem: 'A planner receives a drivable-area mask where fog-filtered regions and occlusion shadows are all labelled “non-drivable”; the vehicle stops unnecessarily or, worse, treats an unobserved gap as free.',
    question: 'Explain how ground/drivable segmentation, ray casting, and unknown/occlusion accounting combine into free-space estimation.',
    answer: `Free-space estimation asks: which regions are verified clear of obstacles? Building it: (1) **ground/drivable segmentation** labels ground/road/sidewalk by class or geometry; (2) **ray casting / visibility** along each beam: space between the sensor and the first return is observed free; the first return is occupied; space behind it is **occluded/unknown** until another ray or frame observes it; (3) **occupancy grid** accumulates free/occupied/unknown evidence over time in a fixed frame, updating with ego pose; (4) **obstacle/non-ground points** carve free space; (5) semantic free-space classes separate road/drivable vs sidewalk/terrain; (6) unknown regions remain unknown, not free.
Pitfalls: absence of points is not free (occlusion, absorption, specular, blockage, weather filtering, range limit, sensor FOV); over-aggressive weather/outlier filters can erase thin obstacles (poles, arms, children) and create false free space; ground segmentation itself only identifies a surface class and can miss negative obstacles (potholes, curbs) unless modelled; aggregation with moving objects must avoid smearing occupied space. Safety design uses conservative unknown inflation, temporal visibility checks, and fusion with camera/radar for free-space; monitor coverage and health, and validate on adversarial scenes (pedestrian behind bus, stopped truck, wet night).`,
    terms: ['free-space', 'ground-segmentation', 'occupancy-grid', 'occlusion', 'data-void', 'sensor-fusion'],
    refs: ['autoware', 'lidar-review', 'seg-experiments'],
    promptFigure: 'fig-segmentation-tracking',
    rubric: [['explains ray-cast free/occupied/unknown, ground/drivable segmentation, and temporal occupancy accumulation', 'names absence-of-points, occlusion, filtering, specular, and negative-obstacle pitfalls with conservative safety handling'], ['labels every non-ground point as free', 'treats missing returns as verified free space']],
    tags: ['free-space', 'occupancy', 'segmentation'],
  }),
  c({
    id: 'seg-lane-intensity-pipeline', family: 'segmentation-tracking', step: 4, level: 3,
    title: 'How can LiDAR see lane markings, and where does the pipeline fail?',
    problem: 'Camera lane detection struggles with glare, shadow and worn paint; a LiDAR can return lane paint intensity, but raw intensities at 5 m and 50 m look nothing alike.',
    question: 'Describe a LiDAR lane-marking detection pipeline from points to lane curves and the main failure modes.',
    answer: `Lane markings are typically higher-reflectivity paint on darker asphalt, so LiDAR can identify them as high-reflectivity ground returns. A typical pipeline: (1) isolate ground/road points using geometry or ground segmentation relative to the local road plane; (2) normalise/compute **reflectivity**—raw intensity varies strongly with range and incidence so use reflectance calibration or local/statistical normalisation, minor multi-return handling, and saturation/weather flags; (3) generate a **BEV intensity image** or raster (e.g. 5 cm/pixel) of the normalised intensity, or per-point features; (4) detect candidate lane points/pixels with thresholds/learned segmentation (2D CNN on intensity BEV or point network), rejecting curbs, arrows, crosswalks, shadows, retroreflective debris, and ego noise; (5) cluster points into lane-marking segments and fit lane geometry—polynomial, spline, or **clothoid/Euler-spiral** lane models; (6) track lanes temporally to cope with sparse/short visible markings and missing frames.
LiDAR lanes complement cameras because they use active illumination—independent of lighting/shadow and directly in vehicle coordinates—and can be accurate at night and into sun glare. Failure modes: worn/missing paint (no return), bright aggregate, glass/reflections, wet road specular (paint appears dark or roads mirror bright), retroreflector saturation, intensity range decay, sparse markings at distance (0.2° vertical/azimuth spacing can miss thin lines), occlusion by traffic, and wrong ground normal on slopes. It is usually fused with camera lanes and map priors, not used alone.`,
    terms: ['lane-detection', 'intensity-image', 'intensity-normalization', 'calibrated-reflectivity', 'clothoid', 'ground-segmentation', 'specular-reflection'],
    refs: ['lane-2018', 'intensity-norm', 'lidar-review'],
    promptFigure: 'fig-lane-intensity',
    rubric: [['outlines ground isolation, reflectivity/intensity normalisation, BEV intensity image/learning, candidate filtering, curve fitting, temporal tracking', 'explains LiDAR vs camera complementarity and names worn paint, wet/specular, saturation, sparse far sampling failures'], ['thresholds raw intensity to find lanes at all ranges', 'claims LiDAR lane detection removes the need for cameras or maps']],
    tags: ['lane-detection', 'intensity', 'pipeline'],
  }),
  c({
    id: 'seg-lane-curves', family: 'segmentation-tracking', step: 5, level: 3, type: 'calculation',
    title: 'How do you parameterise a lane as a curve, and how much does sparse far-field sampling hurt?',
    problem: 'Lane-marking points are dense from 3–15 m and sparse beyond 30 m; a high-order polynomial fit to noisy short segments can bend wildly at range.',
    question: 'Compare polynomial, spline, and clothoid lane representations and explain fitting/filtering choices for sparse LiDAR lane points.',
    answer: `Lane curves in a road-aligned frame (forward $x$, lateral $y$) are often modelled as $y(x)=c_0+c_1x+c_2x^2+c_3x^3$ (offset, heading, $c_2\\approx\\kappa/2$, $c_3\\approx\\dot{\\kappa}/6$) or in arc length. Cubic polynomials are simple and differentiable but extrapolate poorly at range; higher-order fits explode with sparse points. **Splines** (piecewise cubic/B-spline) are flexible for complex/sharp lanes but need control-point regularisation and reliable knot placement. **Clothoid (Euler spiral)** models curvature varying linearly with arc length ($\\kappa(s)=\\kappa_0+\\dot{\\kappa}s$), matches road design (straight → transition spiral → constant-radius arc) and gives physically plausible extrapolation with just a few parameters; it is the standard for road geometry and comfortable lane-fit priors.
Fitting: parameterise with a road frame, estimate curvature from the ground-normalised lane points with robust loss (Huber/RANSAC to reject non-lane bright points), enforce smoothness/temporal continuity, and use a Kalman/particle filter on lane parameters (offset, heading, curvature, width) with process noise growing with speed and distance. Sparse far-field points (angular spacing growth, fewer illuminations) make curvature and curvature-rate weakly observable—so constrain curvature rate and weight fit by measurement uncertainty that increases with range. Don't overfit visible length; evaluate lateral error at 10/30/60 m and detect when lane fit is extrapolating beyond data.`,
    terms: ['clothoid', 'lane-detection', 'kalman-filter', 'ransac', 'density', 'observability'],
    refs: ['lane-2018', 'intensity-norm', 'lidar-review'],
    formula: 'y(x)=c_0+c_1x+c_2x^2+c_3x^3,\\qquad \\kappa(s)=\\kappa_0+\\dot{\\kappa} s\\;\\text{(clothoid)}',
    rubric: [['compares polynomial/spline/clothoid and links clothoid curvature-linear-in-arc-length to road design and extrapolation', 'addresses robust fitting + temporal filtering + range-dependent uncertainty/observability for sparse far points'], ['uses a degree-6 polynomial fit on 10 m of data and extrapolates to 80 m', 'treats lane fitting as independent per frame with no uncertainty']],
    tags: ['lane', 'clothoid', 'calculation', 'geometry'],
  }),
  c({
    id: 'track-kalman-hungarian', family: 'segmentation-tracking', step: 6, level: 2,
    title: 'How do Kalman filtering and Hungarian matching combine into multi-object tracking?',
    problem: 'Per-frame detections flicker—a car missed for two frames reappears 1.5 m farther—and without persistent IDs, velocity, prediction, and occlusion reasoning are unreliable.',
    question: 'Explain the predict–associate–update loop for 3D MOT and what each step contributes.',
    answer: `Tracking maintains a state per object, typically $[x,y,z,\\dot{x},\\dot{y},\\dot{z},\\text{yaw},\\text{size}]$ or BEV box + velocity, with covariance. **Predict:** propagate each track forward with a motion model (constant velocity or constant turn-rate + velocity) over $\\Delta t$; covariance grows. **Associate:** score each track–detection pair by a cost—3D/rotated IoU, BEV centre distance (Mahalanobis with covariance), appearance/class consistency, and velocity/yaw agreement. The **Hungarian algorithm** finds the one-to-one assignment minimising total cost, with a gating threshold (cost > threshold → unmatched) and handling for unmatched tracks/detections.
**Update:** matched detections correct the state via the Kalman gain (blending prediction with noisy measurement weighted by covariance); unmatched tracks coast with increased uncertainty and can be kept alive for a few frames (occlusion), then deleted; unmatched detections start new tentative tracks (confirmed after hits to avoid false positives).
Why: motion prediction bridges missed detections, filters jitter, yields stable velocity/heading, and enforces one-object-one-track identity. Limits: constant-velocity fails in sharp turns/braking unless turn-rate/CTRV or learned motion; IoU matching fails when boxes jump or objects overlap; heavy occlusion causes ID switches; false positives/track initiation need logic. AB3DMOT is a strong simple baseline; modern trackers add learned appearance/motion or transformer query-based tracking (e.g. TrackFormer-style), while CenterPoint Tracking uses velocity-projected greedy centre matching.`,
    terms: ['kalman-filter', 'hungarian-algorithm', 'id-switch', 'ab3dmot', 'motion-distortion', 'bounding-box'],
    refs: ['ab3dmot', 'centerpoint', 'lidar-review'],
    rubric: [['describes predict, cost-based gate + Hungarian assignment, Kalman update, track birth/death, and coasting through misses', 'explains motion model limits, gating, occlusion/ID-switch trade-offs, and simple-vs-learned trackers'], ['describes matching detections independently per frame with no prediction or gating', 'uses Hungarian algorithm to update the Kalman gain']],
    tags: ['tracking', 'kalman', 'association'],
  }),
  c({
    id: 'track-ab3dmot-baseline', family: 'segmentation-tracking', step: 7, level: 2,
    title: 'Why is AB3DMOT still a strong baseline, and when does its simplicity break?',
    problem: 'A team wants to deploy a new learned tracker but must first reproduce a simple baseline to understand where gains actually come from.',
    question: 'Explain AB3DMOT’s tracker (3D Kalman + constant velocity + Hungarian on 3D IoU), its evaluation metric sAMOTA, and scenarios where it fails.',
    answer: `**AB3DMOT** treats each detected 3D box as a measurement $[x,y,z,\\text{yaw},l,w,h]$ (with score) and attaches a constant-velocity Kalman state for 3D position and velocity (and yaw rate in some variants). For each frame: predict tracks; compute 3D IoU (or BEV/3D IoU variant) between predicted boxes and detections; build the cost matrix and solve Hungarian assignment with an IoU gate; update matched tracks; start new tracks for unmatched detections, coast unmatched tracks for a short window. It is simple, CPU/GPU-light, dataset-agnostic, and often competitive because detection quality dominates tracking metrics.
It introduced/evaluated **sAMOTA** (scaled average MOTA over recall thresholds) and a 3D MOT benchmark protocol. Simplicity breaks when: objects manoeuvre (sharp turns, lane changes, braking that constant-velocity predicts poorly); detections jitter or jump between frames (IoU gating misses); heavy occlusion/close interactions swap IDs; camera/LiDAR frequency differences or variable $\\Delta t$ cause poor prediction; and appearance cues would help re-identify (AB3DMOT is purely geometric/kinematic). It also assumes reliable box velocity from detections; noisy centre detections amplify velocity error unless filtered. Modern improvements add learned motion/appearance, velocity-projected greedy matching (CenterPoint Tracking) or transformer track queries, and better association—often needing only modest gains over a well-tuned AB3DMOT.`,
    terms: ['ab3dmot', 'kalman-filter', 'hungarian-algorithm', 'amota', 'mota', 'iou'],
    refs: ['ab3dmot', 'nuscenes', 'centerpoint'],
    rubric: [['explains 3D Kalman constant-velocity + Hungarian on 3D IoU gates + sAMOTA and its dataset-agnostic baseline role', 'names manoeuvre, jitter, occlusion/ID swap, timing, and missing appearance as break points'], ['claims AB3DMOT uses appearance embeddings or deep features', 'says sAMOTA is the same as mAP']],
    tags: ['tracking', 'ab3dmot', 'baseline'],
  }),
  c({
    id: 'track-metrics-mota-amota', family: 'segmentation-tracking', step: 8, level: 3, type: 'calculation',
    title: 'Compute MOTA: which error dominates when false positives, misses, and ID switches are counted?',
    problem: 'A tracker reports 1,000 ground-truth object-frames, with 60 misses, 90 false positives, and 30 identity switches. Another tracker has 20 fewer switches but 40 extra false positives.',
    question: 'Compute MOTA for the first tracker and explain what AMOTA adds and where MOTA hides identity failures.',
    answer: `$\\mathrm{MOTA}=1-\\dfrac{\\mathrm{FN}+\\mathrm{FP}+\\mathrm{IDSW}}{\\mathrm{GT}} = 1-\\dfrac{60+90+30}{1000} = 1-0.18 = 0.82$ (82%). MOTA is dominated by detection errors (FN+FP = 150 here, 5× ID switches); a tracker with 40 extra false positives and 20 fewer ID switches has total error $60+130+10=200$, lowering MOTA to **0.80**—the false-positive penalty outweighs the ID-switch saving.
**AMOTA** (average MOTA) in nuScenes is the average of MOTAR (MOTA normalized by recall) over 40 recall thresholds in [0.1, 1], rewarding high-recall operating points; it is reported alongside AMOTP (localisation error). Methods also report IDS/IDF1, fragmentations, and per-class results.
Limits: MOTA ignores localisation quality, doesn't handle the “no-ID” or false-positive-heavy regimes well, and at very high recall a single missed frame can create both FN and IDSW; identity continuity can be hidden inside the aggregate, so report IDS/IDF1 directly. For L3 safety, also track time-to-first-detection, longest ID continuity, false-track duration, and recall/ID switch stratified by range, occlusion duration, and class—not a single average.`,
    terms: ['mota', 'amota', 'id-switch', 'mave', 'nuscenes'],
    refs: ['ab3dmot', 'nuscenes', 'centerpoint'],
    formula: '\\mathrm{MOTA}=1-\\frac{\\mathrm{FN}+\\mathrm{FP}+\\mathrm{IDSW}}{\\mathrm{GT}}',
    rubric: [['computes 1 − (60+90+30)/1000 = 0.82 and shows 40 extra FP with 20 fewer IDSW lowers MOTA to 0.80', 'explains nuScenes AMOTA as mean MOTAR over 40 recall thresholds in [0.1,1] and recommends stratified ID/false-track/occlusion metrics'], ['computes MOTA from recalls only or divides by frames', 'claims MOTA directly measures localisation or safety']],
    tags: ['tracking', 'metrics', 'calculation'],
  }),
  c({
    id: 'track-occlusion-id-switch', family: 'segmentation-tracking', step: 9, level: 3, type: 'diagnostic',
    title: 'A tracked car vanishes behind a truck and returns with a new ID and wrong velocity. Diagnose and fix it.',
    problem: 'In a 10 Hz highway log, a car occluded by a truck for 0.4 s reappears about 10 m farther; the tracker creates a new ID, and the old track is deleted after 2 missed frames. The planner sees a “new” stationary object with zero velocity and brakes hard.',
    question: 'Explain the failure chain and propose tracking, motion-model, and system-level mitigations.',
    answer: `**Chain:** the truck occludes the car for ~0.4 s (at 10 Hz that is ~4 frames of misses). The tracker coasts tracks for only 2 frames before deletion, so the old track dies; when the car reappears, its shifted box does not match an existing track and is initialised as a new track with zero/unknown velocity and high covariance. With constant-velocity prediction over 0.4 s and noisy detections, matching also needs a gate wide enough for motion; pure IoU with the last box is too small a target after a 10 m shift. If the new track needs hits to confirm, it is tentative for a few frames, delaying velocity; the naive planner treats the new stationary track as a hazard.
**Fixes:** (1) extend coasting/occlusion memory to e.g. 0.5–1.0 s with uncertainty growth and re-association by predicted position (Mahalanobis + IoU), not original box; (2) use a motion model with CTRV or learned motion for manoeuvres, and propagate velocity; (3) appearance/geometry re-ID or stronger tracking (e.g. velocity-projected matching as in CenterPoint Tracking, or query-based TrackFormer-style) to recover ID; (4) track-level uncertainty and velocity covariance must be passed to the planner—never treat a tentative/reappearing track as stationary; (5) planner should use temporal logic (do not hard brake on a single new track; blend/confirm). Also check detection recall under occlusion and sensor/LiDAR mounting: if the truck is adjacent, multi-LiDAR coverage can reduce the occlusion gap. Validate with occlusion-stratified ID switches and time-to-confirm.`,
    promptFigure: 'fig-tracking-occlusion',
    terms: ['id-switch', 'kalman-filter', 'hungarian-algorithm', 'occlusion', 'sensor-fusion', 'bounding-box'],
    refs: ['ab3dmot', 'centerpoint', 'nuscenes'],
    rubric: [['traces occlusion length > track coast window → deletion → new ID/zero velocity → planner hard brake', 'proposes longer/motion-aware coasting with growing uncertainty, re-association gate, learned/appearance cues, and uncertainty-preserving planner logic'], ['only increases the detection threshold or NMS', 'treats the new track as valid stationary velocity immediately']],
    tags: ['diagnostic', 'tracking', 'occlusion', 'id-switch'],
  }),
  c({
    id: 'track-design-highway', family: 'segmentation-tracking', step: 10, level: 4, type: 'design',
    title: 'Design the segmentation, lane, and tracking layer for an L3 highway system that must stop for debris.',
    problem: 'An L3 traffic-jam/highway system needs free space, lane geometry, persistent object identities, and detection of debris and stopped vehicles—even when camera lanes vanish in glare and objects are occluded for 0.5 s. A 10 Hz 3D detector provides boxes.',
    question: 'Specify the scene-understanding layer (segmentation, lane, tracking) and how its outputs, uncertainties, and consistency checks feed safe degraded-mode decisions.',
    answer: `A defensible design combines geometry and semantics with explicit uncertainty:
(1) **Scene and free-space layer:** coarse semantic/panoptic segmentation on BEV/voxel at 0.2–0.4 m in near/mid field (road, sidewalk, vegetation, vehicle, pedestrian, unknown), plus geometric ground segmentation with Patchwork++ and ray-based free-space/unknown occupancy. Free/occupied/unknown are maintained in a fixed frame; unknown is inflated conservatively and never labelled free.
(2) **Lane layer:** LiDAR intensity-based lane marking detection (normalised BEV intensity image + learned segmentation + clothoid/polynomial lane fitting with range-weighted uncertainty), fused with camera lanes and map priors; output lane geometry, curvature, confidence, and which part is extrapolated. If camera lanes drop in glare, LiDAR lanes and map carry; if paint is worn, camera/map carry.
(3) **Object layer:** box detection (e.g. CenterPoint-style heatmap head + sparse voxel/BEV backbone, optionally camera-fused) → 3D MOT with constant-turn-rate or learned motion, Hungarian/learned association, long-term occlusion coasting (≥1 s) with growing covariance, track confirmation (N hits) and tentative state, ID re-association/query tracking, and velocity covariance; track-level class/attributes.
(4) **Debris/unknown channel:** class-agnostic residual occupancy—voxels/cells occupied in free-space or occupancy head but unsupported by boxes or negative obstacles (potholes/curb) flagged as unknown obstacles; fed to planner with conservative handling.
(5) **Consistency and health:** check lane vs free-space, track vs occupancy, static-map discrepancy; production gates and calibration checks; cross-sensor agreement with camera/radar; report per-range/per-class recall.
(6) **Outputs & degraded mode:** emit free-space polygons/occupancy, lane curves with uncertainty, tracks with IDs, velocities, occlusion state and time-in-track, unknown obstacles, and sensor-health/coverage flags. Define fail-degraded behaviour (reduce speed, request takeover, minimal-risk stop) tied to evidence gaps (e.g. unknown region exceeding limit, track velocity uncertainty too high, blockage).
Validate with: occlusion/ID switch rates, time-to-confirm/velocity convergence, debris/unknown recall by range and weather, free-space false-free rate, lane fit error per range and extrapolation flags, latency p99 on target compute, and scenario-based SOTIF analysis including adversarial occlusion and worn paint.`,
    terms: ['free-space', 'lane-detection', 'kalman-filter', 'id-switch', 'occupancy', 'sotif', 'degraded-mode', 'clothoid'],
    refs: ['autoware', 'centerpoint', 'ab3dmot', 'nuscenes', 'lane-2018'],
    promptFigure: 'fig-segmentation-tracking',
    rubric: [['specifies free-space/occupancy with unknown, LiDAR+camera lane layer with extrapolation uncertainty, and long-horizon MOT with occlusion/tentative states', 'includes residual/unknown obstacle channel, consistency/health checks, explicit planner-facing uncertainty and degraded-mode policy, and validation metrics'], ['assumes perfect boxes and tracks with no occlusion or unknown region', 'treats camera lanes or LiDAR lanes alone as always available']],
    tags: ['design', 'tracking', 'lane', 'free-space', 'l3'], artifact: 'design', scope: 'vehicle',
  }),
];

