# LiDARLab — Staff ADAS Engineer & Educator Review

**Reviewer Persona:** Staff Software Engineer (ADAS / Automotive Perception) & Technical Educator  
**Target Audience of Repo:** Candidates preparing for **Senior Software Engineer** interviews in the LiDAR / ADAS domain  
**Date:** 2026-12-31  
**Repo Snapshot:** `11 phases · 22 families · 191 cards · 40 labs · 298 glossary terms · 42 SVG figures · 12 atlas entries · 72 sources · 4 visual lessons (29 steps) · 5 flagship projects · 5 decision challenges`  
**Baseline Checks Run:** `npm run validate` (pass), `npm test` (pass), `npm run verify:stats` (pass)

---

## 1. Executive Summary

LiDARLab has an unusually strong foundation: the **photon → point → perception → safety** framing, local-first architecture, SM-2 scheduling, reproducible Python-generated SVG figures, Artifact Atlas, flagship projects, decision challenges, and validation scripts are far ahead of typical interview-prep repos. In particular, [`content/cards/05-software.ts`](file:///home/yassin/lidar/content/cards/05-software.ts) and [`content/labs-e.ts`](file:///home/yassin/lidar/content/labs-e.ts) read like real senior-level automotive engineering.

However, **for a candidate preparing specifically for Senior Software Engineer interviews in LiDAR**, there is a sharp gap between the repo's *advertised* experience and its *actual* runtime behavior, content depth, and curriculum balance:

1. **The 10-week Software Engineer Interview Track and all 3 learning profiles are completely hidden in the UI.** They are defined in [`content/curriculum.ts`](file:///home/yassin/lidar/content/curriculum.ts) and exported by [`content/index.ts`](file:///home/yassin/lidar/content/index.ts), but never imported or rendered anywhere in `src/`.
2. **Real correctness bugs break grading, formulas, and progress backups:** a wrong KaTeX formula for nuScenes NDS, a `'pointcloud'` vs `'point-cloud-anatomy'` bug in the competence matrix (duplicated across two files), two competence dimensions (`perception`, `cpp`) that are **mathematically capped at Level 3/5**, Decision Challenge progress excluded from JSON export/import/reset, and 4 `figure` cards missing `promptFigure` (hiding the diagram until *after* the user answers).
3. **88% of cards and 97.5% of labs have boilerplate `levelSignals` and auto-truncated `answerLayers`.** Only the 23 software cards have authored `followUps`, `levelSignals`, and true 30-second / 3-minute spoken layers.
4. **The curriculum is heavily skewed toward recall-based physics/concepts** (`111/191` cards are `concept`, `0` cards have `code`, `0` are `predict`, `0` use `solutions`), while omitting several staple senior LiDAR SWE topics (CUDA/TensorRT internals, `SE(3)`/deskew C++ math, LIO/FAST-LIO, memory pools, MCAP/serialization, gPTP/TSN/UDP fragmentation, and AUTOSAR E2E protection).

---

## 2. Repo Snapshot & Audit Metrics

| Metric | Value | Assessment |
| --- | ---: | --- |
| Total cards | 191 | Strong breadth |
| Cards with authored `followUps` | **23 / 191 (12%)** | Critical gap — only `05-software.ts` |
| Cards with unique (non-boilerplate) `levelSignals` | **23 / 191 (12%)** | 168 cards share identical template text |
| Cards with authored (non-truncated) `answerLayers` | **23 / 191 (12%)** | 168 cards auto-sliced by `deriveLayers()` |
| Labs with unique (non-boilerplate) `levelSignals` | **1 / 40 (2.5%)** | Only `lab-frame-overrun-wcet` is custom |
| Cards by type | `concept` 111 · `calculation` 23 · `contrast` 16 · `diagnostic` 14 · `design` 11 · `interview` 7 · `figure` 4 · `review` 3 · `incident` 2 · `predict` **0** | Too concept-heavy for senior interviews |
| Cards with `code` snippet | **0 / 191** | Missed opportunity for C++/Python intuition |
| Cards using `solutions` schema | **0 / 191** | Dead feature despite UI & validator support |
| `type: 'figure'` cards with `promptFigure` | **0 / 4** | Diagram hidden until answer is revealed |
| Labs by kind | `calculation` 7 · `diagnostic` 10 · `code` 10 (5 C++, 5 Python) · `design` 8 · `incident` 5 | Good mix overall, uneven per dimension |

---

## 3. Critical Findings (P0 — Must Fix First)

### P0-1. Wrong Highlighted KaTeX Formula for nuScenes NDS
- **Where:** [`content/cards/03-perception-b.ts:130`](file:///home/yassin/lidar/content/cards/03-perception-b.ts#L130)
- **Issue:** The prose correctly states $\mathrm{NDS} = \frac{1}{10}(5\,\mathrm{mAP} + \sum_i (1 - \mathrm{TP}_i))$, but the highlighted `formula` field displays:
  ```latex
  \mathrm{NDS}=\frac{1}{10}\left(5\,\mathrm{mAP}+\mathrm{mATE}_{TP}+\mathrm{mASE}_{TP}+\mathrm{mAOE}_{TP}+\mathrm{mAVE}_{TP}+\mathrm{mAAE}_{TP}\right)
  ```
  It omits `1 - min(1, mTP)`. Learners memorizing the highlighted equation box will get this backwards in an interview (where lower error improves NDS, not higher error).
- **Secondary issue in same card:** The card title lists `mATE`, `mAOE`, `mAVE`, `mAAE` and omits `mASE`; the answer then silently assumes `mASE = 0.22` to reach `0.716`.
- **Fix:** Update the formula to use `1 - \min(1, \mathrm{mTP}_i)` and either include `mASE` in the card title or explicitly frame the prompt as *"what missing metric is required to compute NDS, and what happens if you assume mASE = 0.22?"*

### P0-2. 10-Week Software Engineer Track & Learning Profiles Are Unrendered Dead Exports
- **Where:** [`content/curriculum.ts`](file:///home/yassin/lidar/content/curriculum.ts), [`content/index.ts:14`](file:///home/yassin/lidar/content/index.ts#L14), [`content/index.ts:53`](file:///home/yassin/lidar/content/index.ts#L53)
- **Issue:** `softwareEngineerTrack`, `tracks`, `learningProfiles` (`software-entering`, `lidar-experienced`, `senior-staff`), and `competenceLevels` are exported and advertised in [`README.md`](file:///home/yassin/lidar/README.md), yet **zero files in `src/` import or render them**. A learner using the app has no way to follow the 10-week track or select a role-specific study profile.
- **Fix:** Add a dedicated Track / Study Plan view (e.g., `#/track` or a prominent tab on Dashboard/Roadmap) rendering the 10-week syllabus with week-level progress checkboxes, family/lab links, outcomes, and optional hardware reading, plus a profile switcher that orders recommendations.

### P0-3. Competence Matrix Bug: `'pointcloud'` Is a Domain, Not a `familyId`
- **Where:** [`src/lib/competence.ts:48-52`](file:///home/yassin/lidar/src/lib/competence.ts#L48-L52) **and duplicated in** [`src/pages/Dashboard.tsx:30`](file:///home/yassin/lidar/src/pages/Dashboard.tsx#L30)
- **Issue:** Both files filter with `'pointcloud'` instead of `'point-cloud-anatomy'`. As a result, all **10 cards in `point-cloud-anatomy`** (and any future labs in that family) are silently excluded from the **Point-cloud processing** competence dimension.
- **Additional omission:** In [`src/lib/competence.ts:41`](file:///home/yassin/lidar/src/lib/competence.ts#L41), `fundamentals.labMatch` omits `'scanning-architectures'`, even though `fundamentals.cardMatch` includes it via `card.domain === 'hardware'`.
- **Fix:** Fix `'pointcloud'` → `'point-cloud-anatomy'`, add `'scanning-architectures'` to `fundamentals.labMatch`, and **delete `DIMENSION_SPECS` from `Dashboard.tsx`** so both pages consume a single shared source of truth from `src/lib/competence.ts`.

### P0-4. Two Competence Dimensions Are Mathematically Capped at Level 3
- **Where:** [`src/lib/competence.ts:124-131`](file:///home/yassin/lidar/src/lib/competence.ts#L124-L131)
- **Issue:** Advancing to Level 4 (**Engineering judgment**) requires `judgmentLabs.length >= 1` (`kind === 'design' || kind === 'incident'`), and Level 5 (**Ownership**) requires an L3+ design/incident lab. Based on the current lab bank:
  - **`perception`** (`detection`, `segmentation-tracking`): 4 labs, **0 design/incident labs** → **capped at Level 3**.
  - **`cpp`** (`software-geometry` + selected `rt-*` IDs): 6 labs, **0 design/incident labs** → **capped at Level 3**.
- **Fix:** Add at least one L3+ `design` or `incident` lab to `perception` (e.g., *design a far-range pedestrian recall recovery & tracking architecture*) and to `cpp` (e.g., *design a zero-allocation deterministic point-cloud geometry library with ABI/ownership contracts*), **or** add a validator check asserting every competence dimension has a reachable Level 5 path.

### P0-5. All 4 `type: 'figure'` Cards Hide Their Figure Until After Reveal
- **Where:** `art-bloom-vs-ghost-figure`, `det-nms-rotated`, `calib-online-misalignment-loop`, `adas-fail-operational-architecture`
- **Issue:** All four are marked `type: 'figure'`, and prompts like `adas-fail-operational-architecture` literally say *"Look at the architecture..."*, yet **none of them sets `promptFigure`**. The diagram only appears in `figures` *after* the user reveals the answer.
- **Fix:** Populate `promptFigure` on all 4 `type: 'figure'` cards (and add a rule in [`scripts/validate-content.ts`](file:///home/yassin/lidar/scripts/validate-content.ts) requiring `promptFigure` whenever `card.type === 'figure'`).

### P0-6. Decision Challenges State Is Excluded from Export / Import / Reset
- **Where:** [`src/pages/Decisions.tsx:9`](file:///home/yassin/lidar/src/pages/Decisions.tsx#L9), [`src/pages/Dashboard.tsx:58`](file:///home/yassin/lidar/src/pages/Dashboard.tsx#L58), [`src/lib/progress.ts:12`](file:///home/yassin/lidar/src/lib/progress.ts#L12)
- **Issue:** Progress is split across two `localStorage` keys: `lidarlab.progress.v1` and `lidarlab.decisions.v1`. Exporting/importing or resetting progress in Settings operates only on `ProgressStore` (`lidarlab.progress.v1`), silently dropping or retaining Decision Challenge answers and reveals.
- **Fix:** Fold `decisions: Record<string, DecisionEntry>` into `ProgressStore` (keeping `sanitizeStore` backwards-compatible for existing exports) and remove the standalone `lidarlab.decisions.v1` key.

### P0-7. `defaultSettings.roles` Excludes `'software'` (and `'research'`)
- **Where:** [`src/lib/progress.ts:21`](file:///home/yassin/lidar/src/lib/progress.ts#L21)
- **Issue:**
  ```ts
  roles: ['broad', 'hardware', 'perception', 'systems', 'validation'],
  ```
  New users who go straight to `#/mock` without visiting Settings do **not** get software-engineering weighting enabled by default, even though the repo targets software engineers preparing for LiDAR interviews.
- **Fix:** Include `'software'` in `defaultSettings.roles`, or prompt new users on first visit to pick a role/profile (entering LiDAR / experienced LiDAR / senior-staff).

---

## 4. High-Impact Pedagogical & Content Findings (P1)

### P1-1. Auto-Truncated `answerLayers` (88% of Cards)
- **Where:** [`content/cards/helpers.ts:107-118`](file:///home/yassin/lidar/content/cards/helpers.ts#L107-L118), [`content/labs-helpers.ts:46-57`](file:///home/yassin/lidar/content/labs-helpers.ts#L46-L57)
- **Issue:** `deriveLayers()` slices the opening paragraph at 380/950 characters using `.lastIndexOf('. ')` or `.lastIndexOf('; ')`. On structured/numbered answers like `det-pointpillars-pipeline`, `thirtySeconds` literally cuts off mid-enumeration after step `(3)` with a trailing semicolon `;`.
- **Teacher impact:** In real interviews, a 30-second answer is a *synthesis* (conclusion → mechanism → trade-off), not the first 380 characters of a textbook paragraph.
- **Fix:** Author genuine `thirtySeconds` and `threeMinutes` layers starting with the 50 highest-value cards (`must-know` families and `level >= 3`). Add a validator warning if a derived layer ends with `;`, `:`, or `…`.

### P1-2. Boilerplate `levelSignals` (88% of Cards, 97.5% of Labs)
- **Where:** [`content/cards/helpers.ts:154-158`](file:///home/yassin/lidar/content/cards/helpers.ts#L154-L158), [`content/labs-helpers.ts:86-90`](file:///home/yassin/lidar/content/labs-helpers.ts#L86-L90), [`content/labs-e.ts`](file:///home/yassin/lidar/content/labs-e.ts)
- **Issue:**
  - **168/191 cards** display the exact same generic mid/senior/staff blurb.
  - **29/40 labs** (`labs-a..d`) share one boilerplate triplet, and **10/40 labs** (`labs-e`) share another. Only `lab-frame-overrun-wcet` has lab-specific calibration signals.
- **Teacher impact:** Senior candidates use `levelSignals` to calibrate *"What separates a Senior answer from a Mid answer on **this exact question**?"* Generic advice loses all diagnostic power after the second card.
- **Fix:** Replace boilerplate on all `level >= 3` cards and all 40 labs with concrete, topic-specific differentiators (e.g., naming the exact formula, failure mode, benchmark bias, or safety gate expected at Senior vs Staff).

### P1-3. Missing Follow-Up Probes on 168 / 191 Cards
- **Issue:** Only the 23 cards in [`content/cards/05-software.ts`](file:///home/yassin/lidar/content/cards/05-software.ts) define `followUps`.
- **Teacher impact:** Senior ADAS interviews are won in the *follow-up drill* ("What breaks when reflectivity drops to 10% in rain?", "What if the camera timestamp drifts 25 ms?", "How would you prove that on the target SoC?").
- **Fix:** Add 2 sharp, adversarial follow-up questions per card across all `must-know` families (especially `preprocessing`, `detection`, `segmentation-tracking`, `calibration`, `sensor-health`, `adas-safety`, `system-design`).

### P1-4. Heavy `concept` Skew & Unused Schema Features
- **Issue:** `111/191` cards (58%) are `type: 'concept'`. Meanwhile:
  - `predict`: **0 cards** (great for active recall: *"Predict what happens to the point cloud when…"*).
  - `code`: **0 cards** (even `software-geometry` and `software-runtime` cards have zero inline code snippets).
  - `solutions`: **0 cards** (even though [`src/components/CardContent.tsx:175`](file:///home/yassin/lidar/src/components/CardContent.tsx#L175) already renders side-by-side design alternatives with `approach` / `useWhen` / `tradeoff`!).
- **Fix:** Convert 15–20 high-value `concept` cards into `predict`, `contrast`, or `diagnostic` framing; add short C++/Python code snippets to `05-software.ts` and `preprocessing`/`detection` cards; use `solutions` on architecture trade-off cards (e.g., spatial index choice, ground segmentation, ICP vs NDT, fusion architecture, overload policy).

### P1-5. Minor C++ Bug in Starter Code for `lab-software-kdtree-radius-cpp`
- **Where:** [`content/labs-e.ts:15-20`](file:///home/yassin/lidar/content/labs-e.ts#L15-L20)
- **Issue:** `struct Node` declares `{ Point p; int axis; Node* left; Node* right; }`, but line 20 accesses `n->id` which does not exist on `Node` (nor is it `n->p.id`). Candidates reading closely will stumble on a non-bug typo.
- **Fix:** Add `int id;` to `Node` (or change to `n->p.id` and note `id` on `Point`).

### P1-6. Duplicated Labs & Missing Core Families in `softwareEngineerTrack`
- **Where:** [`content/curriculum.ts:127-225`](file:///home/yassin/lidar/content/curriculum.ts#L127-L225)
- **Issues:**
  - `lab-software-kdtree-radius-cpp` appears in both **Week 1** and **Week 2**.
  - `lab-software-assurance-sil-hil` appears in both **Week 6** and **Week 8**.
  - `lab-latency-pipeline-budget` (Week 5) and `lab-software-icp-ndt-cpp` (Week 4) are repeated in **Week 10**, while **Week 10** doesn't link `#/mock`, any `decisionChallenges`, or any `flagshipProjects`.
  - Crucially, the 10-week software track **never schedules** `preprocessing` (deskew, ground segmentation), `detection` (PointPillars, CenterPoint, rotated NMS, BEVFusion), `calibration`, or `sensor-health` as core families! A software engineer interviewing for a *LiDAR perception* role following this track would miss core perception interview staples.
- **Fix:** Rebalance the 10-week track to eliminate duplicate lab slots, weave in `preprocessing`, `detection` (at least core architectures + rotated NMS + metrics), `calibration` (time sync + extrinsics), and `sensor-health`, and make Week 10 explicitly drive `#/mock`, `decisions`, and flagship project review.

---

## 5. Roadmap & Domain Coverage Gaps (Senior LiDAR SWE Lens)

### 5.1 Phase Ordering vs. Audience
The 21-week `phases` roadmap is strictly **physics-first** (Weeks 1–6 cover optics, ranging, emitters, detectors before a single point cloud or line of C++). That works well for hardware/optics engineers, but for **software engineers** it risks early attrition. Once `softwareEngineerTrack` and `learningProfiles` are wired into the UI (P0-2), make the **software-first order** the prominent entry point on the Dashboard.

### 5.2 High-Value Missing Topics for Senior LiDAR Software Engineers
These frequently appear in Staff/Senior ADAS LiDAR software interviews and are currently missing or only mentioned in passing:

| Gap Area | Specific Topics Missing | Recommended Addition |
| --- | --- | --- |
| **GPU / CUDA & TensorRT Internals** | Memory coalescing, shared memory, warp divergence, pinned host memory, CUDA streams/events, overlapping H2D/compute/D2H, custom TensorRT plugins (`Scatter`, `SpConv`, `RotatedNMS`) | 2 cards in `software-runtime` + 1 CUDA/profiling diagnostic lab |
| **C++ LiDAR Geometry & Numerics** | `SE(3)` / quaternion SLERP deskewing in C++, `float32` catastrophic cancellation at UTM coordinates (~500 km), C++ versions of RANSAC ground plane and rotated BEV IoU/NMS | 2 C++ code labs (deskew + rotated IoU/NMS) + 1 numerics card |
| **LiDAR-Inertial Odometry (LIO / SLAM)** | Tightly-coupled LIO (FAST-LIO2, IESKF, `ikd-Tree`, voxel-map), loop closure, drift bounds, degeneracy-aware fusion with IMU/wheel odometry | 2–3 cards bridging `software-geometry` and `calibration` |
| **Production C++ Memory & Determinism** | `std::pmr` / arenas / fixed-block memory pools, eliminating `malloc` on hot paths, bit-exactness & floating-point non-associativity across CPU/GPU in regression replay | 1–2 cards in `software-runtime` |
| **Serialization, Logging & Wire Formats** | MCAP vs rosbag2, FlatBuffers / Protobuf / CDR zero-copy trade-offs, LiDAR compression (Draco, LAZ, range-image quantisation), ring-buffer incident triggers | 1 card + 1 calculation/design trade-off |
| **Automotive Networking & Safety Comms** | `1000BASE-T1` / `10GBASE-T1`, gPTP (IEEE 802.1AS-2020), TSN (`802.1Qbv`/`Qav`), **UDP MTU/jumbo-frame IP fragmentation bugs**, **AUTOSAR E2E protection** (CRC, alive counter, data ID) | 1 diagnostic lab (UDP fragmentation / gPTP drop) + 1 card |
| **Modern 2024–2026 Perception & Sim** | Defending LiDAR vs vision-only BEV (LSS/BEVFormer) in interviews, 4D imaging radar + LiDAR fusion, 3D occupancy networks, 3D Gaussian Splatting / neural sensor sim, auto-labeling in the data loop | 2–3 cards in `detection` / `system-design` |

---

## 6. Documentation, Hygiene & Dead-Code Findings (P2)

| Finding | Location | Details |
| --- | --- | --- |
| **README route drift** | [`README.md:54-59`](file:///home/yassin/lidar/README.md#L54-L59) | Lists `#/journey`, `#/learn`, `#/learn/:cardId`, `#/walkthrough/:lessonId` (all redirects in [`src/App.tsx`](file:///home/yassin/lidar/src/App.tsx)); omits the canonical `#/roadmap` and `#/roadmap/:cardId` routes. |
| **README lab count mismatch** | [`README.md:71`](file:///home/yassin/lidar/README.md#L71) | Says `Diagnostic (9)` while the generated stats table and validator report **`10`**. |
| **Orphaned page components** | [`src/pages/GuidedJourney.tsx`](file:///home/yassin/lidar/src/pages/GuidedJourney.tsx) (145 lines), [`src/pages/VisualLesson.tsx`](file:///home/yassin/lidar/src/pages/VisualLesson.tsx) (390 lines) | Never imported anywhere in `src/`. Remove them or document/re-link them intentionally. |
| **Duplicate dimension definitions** | [`src/pages/Dashboard.tsx:25-39`](file:///home/yassin/lidar/src/pages/Dashboard.tsx#L25-L39) | Duplicates `DIMENSIONS` from [`src/lib/competence.ts`](file:///home/yassin/lidar/src/lib/competence.ts) — caused the `'pointcloud'` bug to appear twice. |
| **Unused bibliography entries** | [`content/sources.ts`](file:///home/yassin/lidar/content/sources.ts) | `pointnetpp` and `apollo` are never cited by any card, lab, term, project, decision, or visual lesson. |
| **Stale "18 families" comments** | [`content/families.ts:4`](file:///home/yassin/lidar/content/families.ts#L4), [`scripts/validate-content.ts:456`](file:///home/yassin/lidar/scripts/validate-content.ts#L456) | Still say `18` instead of `22`. |
| **Duplicate phrase typo** | [`content/cards/05-software.ts:326`](file:///home/yassin/lidar/content/cards/05-software.ts#L326) | `CERT C++, CERT C++` in `qa-misra`. |
| **Inline TODOs inside Python lab starter code** | [`content/labs-b.ts:295`](file:///home/yassin/lidar/content/labs-b.ts#L295), [`content/labs-c.ts:119`](file:///home/yassin/lidar/content/labs-c.ts#L119) | Intentional starter hints (acceptable), worth double-checking they read clearly as student exercises. |

---

## 7. Prioritized Remediation Roadmap

### Phase 1 — Quick Wins & Correctness (1–2 days)
- [ ] Fix nuScenes NDS `formula` (and `mASE` in title/prompt) in [`content/cards/03-perception-b.ts`](file:///home/yassin/lidar/content/cards/03-perception-b.ts).
- [ ] Fix `'pointcloud'` → `'point-cloud-anatomy'` and `scanning-architectures` in [`src/lib/competence.ts`](file:///home/yassin/lidar/src/lib/competence.ts); remove duplicate `DIMENSION_SPECS` from [`src/pages/Dashboard.tsx`](file:///home/yassin/lidar/src/pages/Dashboard.tsx).
- [ ] Add `promptFigure` to all 4 `type: 'figure'` cards and enforce it in [`scripts/validate-content.ts`](file:///home/yassin/lidar/scripts/validate-content.ts).
- [ ] Move `lidarlab.decisions.v1` into `ProgressStore` so JSON export/import/reset preserves Decision Challenges.
- [ ] Add `'software'` to `defaultSettings.roles` in [`src/lib/progress.ts`](file:///home/yassin/lidar/src/lib/progress.ts).
- [ ] Fix `Node::id` in `lab-software-kdtree-radius-cpp` and `CERT C++, CERT C++` in `qa-misra`.
- [ ] Sync [`README.md`](file:///home/yassin/lidar/README.md) routes/counts, clean stale `18`-family comments, prune or link unused sources (`pointnetpp`, `apollo`), and delete or archive orphaned `GuidedJourney.tsx` / `VisualLesson.tsx`.

### Phase 2 — Unlock the Software-Engineer Experience (1 week)
- [ ] Render `softwareEngineerTrack` (10-week track) and `learningProfiles` in the UI, linked from the Dashboard.
- [ ] Deduplicate labs in `softwareEngineerTrack`, add `preprocessing`, `detection`, `calibration`, and `sensor-health` to the track, and wire Week 10 to `#/mock`, Decisions, and Projects.
- [ ] Add `design`/`incident` labs for `perception` and `cpp` so **all 8 competence dimensions** can reach Level 5.
- [ ] Add validator assertions in [`scripts/validate-content.ts`](file:///home/yassin/lidar/scripts/validate-content.ts) for:
  - Every `type: 'figure'` card has `promptFigure`.
  - Every competence dimension can reach Level 5.
  - No `answerLayers.thirtySeconds` ends abruptly with `;`, `:`, or `…`.

### Phase 3 — Elevate Content to True Senior/Staff Teacher Grade (2–3 weeks)
- [ ] Replace boilerplate `levelSignals` and truncated `answerLayers` on all `level >= 3` cards and all 40 labs.
- [ ] Add 2 targeted `followUps` per card across all `must-know` families.
- [ ] Populate `solutions` on trade-off cards, add `code` snippets to `05-software.ts`, and introduce `predict` cards.
- [ ] Author high-leverage missing modules: CUDA/TensorRT internals, C++ deskew/`SE(3)` & rotated IoU/NMS labs, LIO/FAST-LIO2, `pmr`/memory pools, MCAP/serialization, gPTP/TSN/UDP fragmentation & AUTOSAR E2E, and 4D-radar/vision-only/occupancy/neural-sim defense.
