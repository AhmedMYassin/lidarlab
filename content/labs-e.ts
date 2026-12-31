import { lab } from './labs-helpers';

/** Software-engineering labs: C++ geometry, real-time runtime, profiling, assurance and leadership. */
export const labsPartE = [
  lab({
    id: 'lab-software-kdtree-radius-cpp',
    family: 'software-geometry',
    kind: 'code',
    level: 3,
    title: 'C++ k-d tree radius search: fix the traversal and benchmark the query mix',
    scenario:
      'A C++ module uses a hand-written k-d tree to find all points within 0.5 m of each point for normal estimation on a 120k-point scan. Results are sometimes missing points near the boundary, and p99 frame time is 80 ms.',
    prompt:
      'Review the recursive radius search below. Find the correctness and performance issues, state what tests you would add, and propose either a fixed k-d tree or a better index for this workload.',
    code: {
      language: 'cpp',
      caption: 'Starter k-d tree radius search (buggy)',
      content: `struct Node { Point p; int id; int axis; Node* left; Node* right; };

void radius(const Node* n, const Point& q, float r, std::vector<int>& out, int depth = 0) {
  if (!n) return;
  float d2 = dist2(n->p, q);
  if (d2 <= r * r) out.push_back(n->id);
  int axis = depth % 3; // BUG: rebuild assumes node->axis matches depth
  float delta = q[axis] - n->p[axis];
  if (delta < 0) {
    radius(n->left, q, r, out, depth + 1);
    if (std::abs(delta) <= r) radius(n->right, q, r, out, depth + 1);
  } else {
    radius(n->right, q, r, out, depth + 1);
    if (std::abs(delta) <= r) radius(n->left, q, r, out, depth + 1);
  }
}`,
    },
    hints: [
      'Compare the axis used by the query with the axis stored in the node when the tree was built.',
      'The split distance test must compare the query plane to the node plane; check how equal/NaN/duplicate coordinates are handled.',
      'For one radius query per point on a 120k scan, output size k can be large; consider batching/voxel grid or neighbourhood queries.',
    ],
    modelAnswer: `**Bugs.** (1) The traversal computes \`axis = depth % 3\`, but a balanced k-d tree built with median splits can store an explicit node axis; if split axis is not exactly cycling with depth (e.g., splitting only x/y for ground, or alternate-axis with ties), pruning the wrong plane drops valid points. Use \`n->axis\` consistently. (2) The far-side test only checks \`abs(delta) <= r\`; with a tight query radius floating-point and box pruning, include an epsilon and, more robustly, test squared distance to the node’s split plane (or bounding box) so boundary points are not excluded. (3) Null/NaN/duplicate coordinates: NaNs break comparisons and can corrupt ordering; duplicates on the split plane must go to a deterministic side. (4) Recursion depth could be large if unbalanced; use median build/leaf buckets or iterative stack.
**Tests.** Brute-force reference on random, collinear, planar, duplicate, NaN-filtered and boundary-distance cases; compare exact sets (sorted ids) not just counts; assert p99 build/query on target hardware with deterministic tie-breaking.
**Performance.** Per-point radius search with k ~ tens–hundreds can degenerate toward O(nk) or worse if r is large relative to density; a uniform voxel grid / voxel hash gives O(1) cell neighbourhood lookup and better cache locality; a k-d tree with leaf buckets and radius-limited queries is still good for sparse nearest-neighbour. Measure build+query p99, memory, and output size rather than only point count; parallelise per-query safely with immutable tree and preallocated per-thread output buffers.`,
    checklist: [
      'Uses the node’s stored split axis consistently in build and query',
      'Handles boundary/epsilon, duplicates, NaNs and deterministic ordering, with brute-force reference tests',
      'Benchmarks build + query p99 on the real radius/workload and compares grid/voxel-hash alternatives',
    ],
    terms: ['kd-tree', 'voxel-hashing', 'cache-locality', 'normal-estimation'],
    refs: ['nanoflann', 'pcl-docs'],
    answerLayers: {
      thirtySeconds: 'The query recomputes depth % 3 instead of using the node’s stored split axis, and pruning can miss boundary points without epsilon/bounding logic; duplicates/NaN and recursion depth need handling. Test against brute force on edge cases and deterministic ids, then benchmark p99; for many fixed-radius queries a voxel hash/grid may beat the tree.',
      threeMinutes: 'Walk through correctness first: stored axis, squared plane/box pruning, tie/NaN policy, stack depth. Explain why per-point radius search on dense near-field scans explodes output size and why a uniform grid/hash is often better for fixed radius, while k-d tree excels at kNN/adaptive queries. Propose brute-force oracle, edge-case tests, deterministic ordering, and profiling build+query p99 and memory before and after.',
    },
    rubric: [
      ['Identifies split-axis mismatch and boundary/pruning bug, plus duplicate/NaN/depth issues', 'Adds brute-force reference tests with deterministic edge cases and benchmarks build+query p99 against a grid/voxel hash'],
      ['Only changes axis/depth without tests or pruning analysis', 'Accepts recursion as production-ready without determinism, memory, or p99 evidence'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'code', 'cpp', 'kd-tree', 'geometry'],
  }),
  lab({
    id: 'lab-software-voxel-hash-cpp',
    family: 'software-geometry',
    kind: 'code',
    level: 3,
    title: 'Voxel hashing in C++: fix collisions, iteration order, and memory growth',
    scenario:
      'A sparse map module hashes 0.1 m voxels to aggregate point counts and mean intensity. It occasionally merges unrelated cells, produces different outputs run-to-run, and memory grows without bound on long drives.',
    prompt:
      'Review the hash-map implementation. Identify the correctness/robustness issues, fix the key and hash, and specify bounded-memory and deterministic behaviour.',
    code: {
      language: 'cpp',
      caption: 'Starter voxel hash (simplified)',
      content: `struct Key { int x, y, z; };
struct KeyHash {
  size_t operator()(const Key& k) const {
    return k.x ^ k.y ^ k.z;           // collisions: (1,0,0) vs (0,1,0)
  }
};
std::unordered_map<Key, Voxel> map;
void insert(const Point& p) {
  Key k{int(p.x / 0.1f), int(p.y / 0.1f), int(p.z / 0.1f)};
  auto& v = map[k];
  v.count++;
  v.intensity_sum += p.intensity;
}`,
    },
    hints: [
      '`operator==` is missing; define equality and use a stronger mixed hash; negative coordinates need floor, not truncation.',
      'unordered_map iteration order is unspecified and may vary with rehash/insertion; sort keys or use a deterministic container before emitting ordered output.',
      'Bound map size by spatial range/age and define merge/evict policy; consider quantization boundaries and sensor-origin changes.',
    ],
    modelAnswer: `**Issues.** (1) Key equality is missing and the XOR hash has trivial collisions and poor spatial distribution; use \`operator==\` plus a strong mixed 64/128-bit hash (combine coordinates with primes/splitmix64). (2) \`int(p.x / 0.1f)\` truncates toward zero and uses float division; for negative coordinates it puts -0.05 and +0.05 into the same cell. Use \`floor(p.x / v)\` after converting to double, with a defined cell origin. (3) \`unordered_map\` iteration order is nondeterministic across insertions/rehashes; if output order affects tracking/tests, collect keys and sort or use a deterministic ordered structure. (4) Unbounded growth leaks memory; impose a spatial ROI/range and/or LRU/age eviction with a documented policy, and reserve capacity. (5) Thread safety: if multiple threads insert, shard by key/per-thread maps and merge deterministically, or use locks around short critical sections.
**Tests.** Compare aggregates against a dense/reference grid on random and negative coordinates; check boundary points near cell planes; verify deterministic serialized output; soak-test memory over a long trajectory; fuzz collisions.`,
    checklist: [
      'Defines equality and a strong mixed hash; uses floor division with explicit origin for negative coordinates',
      'Produces deterministic output order and bounds memory with a stated eviction/ROI policy',
      'Includes reference-grid correctness tests, boundary/negative tests, and long-run soak test',
    ],
    terms: ['voxel-hashing', 'voxelization', 'voxel-grid', 'cache-locality'],
    refs: ['pcl-docs', 'cpp-core-guidelines'],
    answerLayers: {
      thirtySeconds: 'Fix key equality and use a strong spatial hash; replace truncating float division with floor-based integer cells; sort keys or use deterministic containers for reproducible output; bound memory with ROI/age eviction and define thread-sharding. Test against a dense grid on negative/boundary coordinates and soak-test memory.',
      threeMinutes: 'Explain why XOR and truncation break (collisions; -0.05/+0.05 same cell), then collision handling/equality and hash mixing. Discuss deterministic iteration (sort keys or flat sorted keys), quantisation origin/boundary artifacts, memory growth/eviction, and concurrency via sharded maps with merge rules. Outline reference-grid tests, negative-coordinate tests, output determinism, and long-drive memory soak.',
    },
    rubric: [
      ['Fixes equality/hash mixing and signed floor quantisation with explicit origin', 'Adds deterministic output ordering, memory bounds/eviction, and concurrency/merge policy'],
      ['Keeps XOR/truncation or ignores unordered_map ordering', 'No memory bound, thread-safety analysis, or reference/soak tests'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'code', 'cpp', 'voxel-hashing', 'data-structures'],
  }),
  lab({
    id: 'lab-software-dbscan-cpp',
    family: 'software-geometry',
    kind: 'code',
    level: 3,
    title: 'C++ DBSCAN for LiDAR: fix range-dependent density and deterministic clusters',
    scenario:
      'An obstacle clustering module runs DBSCAN per scan on non-ground points. On highway logs it merges two cars at 45 m and drops distant pedestrians; cluster ids change between identical runs, breaking tracking association.',
    prompt:
      'Critique the starter DBSCAN implementation and parameters, then propose a production-ready design and evaluation plan.',
    code: {
      language: 'cpp',
      caption: 'Starter DBSCAN (fixed global eps)',
      content: `std::vector<int> cluster(const std::vector<Point>& pts, float eps = 0.8f, int minPts = 5) {
  // O(n^2) neighbourhood query; fixed eps for all ranges
  std::vector<int> labels(pts.size(), -1); // -1 noise, -2 unvisited
  int cid = 0;
  for (size_t i = 0; i < pts.size(); ++i) {
    if (labels[i] != -2) continue;
    auto neigh = rangeQuery(pts, i, eps);
    if ((int)neigh.size() < minPts) { labels[i] = -1; continue; }
    labels[i] = cid;
    std::vector<int> stack = neigh;
    while (!stack.empty()) {
      int j = stack.back(); stack.pop_back();
      if (labels[j] == -1) labels[j] = cid;
      if (labels[j] != -2) continue;
      labels[j] = cid;
      auto n2 = rangeQuery(pts, j, eps);
      if ((int)n2.size() >= minPts) stack.insert(stack.end(), n2.begin(), n2.end());
    }
    ++cid;
  }
  return labels;
}`,
    },
    hints: [
      'Check the unvisited/noise state transitions and whether border points are correctly assigned.',
      'The main LiDAR issue is density changing with range; a fixed 0.8 m eps on 0.2° angular sampling has expected neighbour counts that fall sharply with range.',
      'Use a spatial index; avoid stack duplication/explosion; make cluster ids deterministic (scan order or canonical point ordering).',
    ],
    modelAnswer: `**Algorithm issues.** The state machine conflates “unvisited” and “noise” inconsistently and can revisit points/duplicate stack entries, causing blow-up; rangeQuery is called O(n²) without an index. Border points expanded from core points must be assigned but not used to expand unless they are core; canonical DBSCAN logic uses a visited array and a queue with membership checks. Cluster ids depend on arbitrary point order when parallelised—sort points or assign deterministic canonical IDs (e.g. min point id per cluster) for tracking stability.
**LiDAR-specific design.** Fixed eps at 0.8 m is wrong for range-dependent density: angular spacing θ gives lateral separation ≈ R·θ; a 0.2° beam is ~0.14 m at 40 m but ~0.7 m at 200 m, and vertical ring spacing adds more gaps. Two near cars 0.6 m apart merge at near range, while far pedestrians have too few neighbours. Remove ground first; choose **range-adaptive eps** (e.g. \`eps(R) = max(eps_min, k·R·θ + margin)\` or use expected point spacing/neighbour-count normalisation), or voxelise to a range-compensated resolution; set minPts with a minimum cluster size guard; consider dual-branch far-range clustering or a learned detector for safety-critical detection.
**Evaluation.** Run on stratified logs by range, density, weather, and object class; measure under-/over-segmentation, deterministic cluster IDs across reruns, and p99 latency; keep a brute-force reference for small clouds to verify correctness.`,
    checklist: [
      'Fixes visited/core/border state transitions and uses spatial indexing to avoid O(n²)',
      'Uses range-adaptive density/eps and ground removal, with deterministic cluster IDs',
      'Evaluates under/over-segmentation and p99 latency on range/weather-stratified logs',
    ],
    terms: ['dbscan', 'clustering', 'kd-tree', 'voxel-hashing', 'point-density'],
    refs: ['sklearn-dbscan', 'pcl-docs', 'lidar-review'],
    answerLayers: {
      thirtySeconds: 'Fix DBSCAN’s visited/core/border state machine and stack duplication, index neighbourhood queries, and make ids deterministic. Fixed eps cannot serve LiDAR’s range-dependent density—use ground removal plus range-adaptive eps/voxelisation, and validate under/over-segmentation and latency per range.',
      threeMinutes: 'Debug the state transitions and complexity, then show why angular sampling makes fixed radius merge near cars and split far pedestrians. Propose range-aware radii or density normalisation, minPts/min cluster size, spatial index, deterministic ids, and evaluation across range/weather including under/over-segmentation and p99. Note where learned detection or multi-scale clustering is needed.',
    },
    rubric: [
      ['Fixes DBSCAN state machine and O(n²) queries, and ensures deterministic cluster ids', 'Diagnoses fixed-eps failure from range-dependent angular density and proposes range-adaptive/voxel or multi-scale approach with stratified evaluation'],
      ['Only tunes eps/minPts once on one log', 'Ignores ground removal, determinism, or p99/complexity'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'code', 'cpp', 'dbscan', 'clustering'],
  }),
  lab({
    id: 'lab-software-icp-ndt-cpp',
    family: 'software-geometry',
    kind: 'code',
    level: 3,
    title: 'Fix an ICP scan matcher and decide when NDT is a better fit',
    scenario:
      'A localisation module aligns consecutive scans with point-to-point ICP. In a long tunnel it drifts along the tunnel axis; in a courtyard with dynamic cars it sometimes locks onto a shifted pose.',
    prompt:
      'Review the starter ICP loop, explain each failure with geometry/observability, and propose robustness plus a decision rule for ICP vs NDT.',
    code: {
      language: 'cpp',
      caption: 'Starter ICP loop (simplified)',
      content: `Transform align(Cloud src, Cloud dst) {
  Transform T = identity();        // no motion prediction
  for (int iter = 0; iter < 50; ++iter) {
    auto corr = nearestNeighbors(transform(src, T), dst, /*maxDist*/ 10.0f);
    T = leastSquaresRigid(corr);   // all pairs, no outlier rejection
  }
  return T;
}`,
    },
    hints: [
      'Identical walls/tunnel leave translation along the tunnel unobservable; look at the Hessian/conditioning, not just residual.',
      'No initial guess and no outlier gate cause local minima and dynamic-object pull; point-to-plane or NDT changes convergence on planar scenes.',
      'Check convergence criteria (cost change, transform increment, inlier count) and cap max correspondence distance coarse-to-fine.',
    ],
    modelAnswer: `**Failure explanations.** (1) Tunnel: a smooth repeated cylinder/planes constrain lateral/vertical/orientation but weakly constrain along-axis translation; the registration cost is nearly flat along that direction, so noise/dynamic objects cause drift. No iteration count fixes a rank-deficient Hessian—diagnose via smallest eigenvalue/condition number and fuse odometry/IMU/loop closure or detect degeneracy. (2) Dynamic cars: nearest-neighbour correspondences match moving surfaces; no max-distance gate or robust kernel lets them pull the transform. Use motion prediction for initial T, coarse-to-fine inlier distance, trimming/robust loss (Huber/Tukey), normal/plane compatibility, and RANSAC/teaser-style or ICP with correspondences filtered by motion/occupancy. (3) \`leastSquaresRigid(corr)\` recomputes absolute T from all correspondences rather than composing incremental update—check formulation; require enough unique correspondences and check cost decreases.
**ICP vs NDT.** Use point-to-plane ICP when surfaces are planar and normals reliable and initial pose close; NDT when scans are dense/structured and you want smoother voxel likelihood with coarser initial guess, at the cost of voxel-size tuning and patchy-cell artifacts. For either, enforce convergence checks, output covariance/conditioning, and reject/low-weight frames when observability is poor.`,
    checklist: [
      'Identifies tunnel degeneracy/unobservable direction via Hessian conditioning and proposes the correction/detection',
      'Adds motion prediction, inlier gating/robust loss, convergence criteria and explains ICP vs NDT trade-offs',
      'Specifies tests (synthetic transforms, degeneracy, dynamic objects) with error/observability metrics',
    ],
    terms: ['icp', 'ndt', 'registration', 'observability', 'calibration'],
    refs: ['open3d', 'pcl-docs'],
    answerLayers: {
      thirtySeconds: 'The loop has no motion prediction, uses a 10 m correspondence gate, includes outliers, and lacks convergence checks. In a tunnel, translation along the axis is unobservable—more iterations do not help; detect via Hessian conditioning and fuse odometry or gate the frame. Use robust/iterative distance gating and point-to-plane/NDT where suited, and test on synthetic and degenerate scenes.',
      threeMinutes: 'Walk the geometric objective: ICP closes nearest-neighbour correspondences; tunnel geometry makes the cost flat along axis so noise pulls the pose. Dynamic cars corrupt correspondences; add initial guess, shrinking max distance, robust kernel/normal checks, and verify transform increments/cost/inliers. Compare point-to-plane and NDT (voxel Gaussians, smoother but voxel-sensitive), and propose observability monitoring plus test cases.',
    },
    rubric: [
      ['Diagnoses tunnel degeneracy/unobservability and dynamic-object/initial-guess failure with concrete mechanisms', 'Improves robustness (prediction, gating, robust loss, convergence checks) and gives a justified ICP vs NDT choice with tests'],
      ['Suggests simply increasing iterations or uses all correspondences', 'Ignores observability/covariance or never validates against synthetic/ground truth'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'code', 'cpp', 'icp', 'ndt', 'registration'],
  }),
  lab({
    id: 'lab-software-spsc-ring-cpp',
    family: 'software-runtime',
    kind: 'code',
    level: 3,
    title: 'Lock-free SPSC ring buffer: fix memory ordering, false sharing, and overload',
    scenario:
      'A LiDAR receive thread hands buffers to perception through a lock-free SPSC ring. On x86 it mostly works; on an ARM automotive SoC frames are occasionally skipped or read torn, and during logging bursts the producer overwrites data still in use.',
    prompt:
      'Review the ring buffer and ownership model below. Identify the concurrency bugs, propose a correct bounded design with overload semantics, and list tests.',
    code: {
      language: 'cpp',
      caption: 'Starter SPSC ring (buggy)',
      content: `struct Ring {
  Entry buf[8];
  volatile size_t head = 0, tail = 0;   // not atomic; same cache line
  bool push(const Entry& e) {
    if ((head + 1) % 8 == tail) return false;
    buf[head] = e;                       // copy payload
    head = (head + 1) % 8;
    return true;
  }
  bool pop(Entry& out) {
    if (tail == head) return false;
    out = buf[tail];
    tail = (tail + 1) % 8;
    return true;
  }
};`,
    },
    hints: [
      'Use std::atomic with acquire/release on head/tail, and separate them onto different cache lines (alignas(64)).',
      'The ring stores copies; zero-copy means swapping buffer ownership/descriptors, not payload copies, and ensuring the consumer cannot be overwritten.',
      'Define what happens when full: drop oldest with counter, drop newest, or back-pressure—never overwrite while in use.',
    ],
    modelAnswer: `**Bugs.** \`volatile\` is not synchronization: without release on head publish and acquire on tail/head reads, the compiler/CPU can reorder payload writes after the index update (or read payload before seeing the index), causing torn data on weakly ordered ARM. Producer and consumer indices on the same cache line cause false sharing and cache-line ping-pong. Payload copies are unnecessary for large point buffers and add latency; the design also silently drops when full without metrics, and there is no ownership/lifetime contract.
**Correct design.** Preallocate a pool of fixed-size buffers plus an SPSC ring of buffer descriptors; receiver claims a free buffer, writes DMA/recv directly, fills metadata(PTP timestamp, length, sequence), then publishes index with \`std::memory_order_release\`. Consumer reads index with \`acquire\`, processes, and returns descriptor to a free queue (or a return ring) with release/acquire. Align producer and consumer indices on separate cache lines; make capacity a power of two using monotonic counters and mask. On full: policy must be explicit—drop newest and increment drop counter, or drop oldest only if consumer has released it; never overwrite an owned buffer. For fan-out (perception + logging), use ref-counted immutable buffers so logging cannot block or corrupt perception. Tests: stress with producer/consumer thread pinning, ThreadSanitizer, sequence/loss checks under overload, throughput/latency histograms, and memory-order/TSO-vs-ARM review.`,
    checklist: [
      'Replaces volatile with correct acquire/release atomics, separates cache lines and avoids copying payloads',
      'Specifies explicit buffer ownership/lifetime and overload/drop policy with counters and fan-out handling',
      'Tests with sanitizers, stress/overload, sequence integrity and latency/drop metrics on target architecture',
    ],
    terms: ['zero-copy', 'lock-free-queue', 'real-time-scheduling', 'cpp-raii', 'cache-locality'],
    refs: ['cpp-core-guidelines', 'realtime-linux'],
    answerLayers: {
      thirtySeconds: 'volatile is not synchronization; use release/acquire atomics, cache-line-separated indices, and a preallocated buffer/descriptor pool so ownership—not payload copies—moves through the ring. Define an explicit overload/drop policy and never overwrite owned buffers. Test with TSan, overload sequences and latency histograms on the target architecture.',
      threeMinutes: 'Explain why payload writes can be reordered before publishing head and why volatile fails; give the release/acquire protocol and cache-line padding. Replace copies with buffer descriptors and a free-return path; handle fan-out with immutable ref-counting so logging cannot block. Choose drop-newest/drop-oldest/back-pressure and count drops. Describe topology: receiver thread pinned, preallocated, no allocation/locks; validate with TSan/stress/overload and p99.',
    },
    rubric: [
      ['Identifies volatile/memory-ordering, false sharing, payload copy, and missing ownership/overload policy', 'Designs atomics/ring ownership/return path with explicit drop semantics and fan-out approach'],
      ['Fixes only one bug or keeps blocking/unbounded queue', 'Provides no tests for multiple producers, overload, sanitizers, or ARM ordering'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'code', 'cpp', 'concurrency', 'zero-copy', 'real-time'],
  }),
  lab({
    id: 'lab-software-ros2-dds-diagnostic',
    family: 'software-runtime',
    kind: 'diagnostic',
    level: 3,
    title: 'Diagnose ROS 2/DDS no-data and stale-data across the vehicle network',
    scenario:
      'In the lab, a perception node receives 20 Hz LiDAR and camera messages over ROS 2. On the vehicle, the LiDAR subscriber receives nothing after a software update; the camera topic works but occasionally delivers a 10-second-old frame after a sensor restart. The network team confirms multicast is disabled on the vehicle VLAN.',
    prompt:
      'Diagnose both failures, list the ROS 2/DDS evidence and checks you would run, and recommend fixes and design guards.',
    hints: [
      'No data: domain ID, RMW implementation, QoS compatibility, multicast/discovery, namespace/type, security/access control, resource limits.',
      'Stale data: durability (transient local), history depth, liveliness, not checking source timestamp in the consumer.',
      'Consider executor/callback group effects and whether intra-process zero-copy changes lifetime.',
    ],
    modelAnswer: `**No data on LiDAR.** Likely discovery failure: DDS relies on multicast discovery by default; with multicast disabled, nodes need explicit unicast peer lists, discovery server, or a shared-memory/transport configuration that works on that VLAN. Check also ROS_DOMAIN_ID/RMW mismatch, topic namespace/type, QoS incompatibility (writer best-effort vs reader reliable; durability mismatch), firewall/VLAN, and ROS 2 security (DDS security plugins/access control). Gather evidence with \`ros2 topic list/info --verbose\`, \`ros2 doctor\`, RMW debug logs, and a minimal listener on the vehicle; check discovery traffic/ports and whether the publisher and subscriber see each other at all. Fix by configuring supported discovery transport (discovery server/peer list or vendor middleware appropriate for the network) rather than opening multicast blindly; validate under the vehicle's security/network segmentation.
**Stale camera frame.** Likely durability/history/liveliness: a transient-local/latched publisher replays its last sample to a late-joining subscriber, or the subscriber does not check the sensor timestamp/staleness; after a sensor restart the last old sample can be delivered before fresh data. Check QoS (durability, history depth, deadline, liveliness), publisher restart behaviour, and consumer logic. Fix: use appropriate durability (usually volatile for live sensor streams, with explicit state replay if needed), set deadline/liveliness and monitor missed deadlines, and **always validate source timestamp/PTP age and sequence numbers** in the consumer; drop/flag stale data and trigger health/degraded mode.
**Guards.** Add integrate-with-vehicle network tests, QoS contract checks in CI, staleness/latency metrics, restart tests, and document domain/RMW/discovery config per platform. Also review executors: a slow callback in a single-threaded executor can block the sensor callback; separate callback groups or nodes, avoid blocking/allocation on hot path, and measure middleware latency separately.`,
    checklist: [
      'Diagnoses discovery/QoS/domain/RMW/multicast/security causes for no data and names concrete ROS 2 inspection commands',
      'Diagnoses durability/liveliness/staleness and requires timestamp/sequence validation on the consumer',
      'Adds network/QoS contract checks, restart and latency tests, and executor/callback-group review',
    ],
    terms: ['ros2', 'dds-qos', 'ptp', 'real-time-scheduling', 'degraded-mode'],
    refs: ['ros2-docs', 'dds-spec'],
    answerLayers: {
      thirtySeconds: 'No data is likely DDS discovery blocked without multicast, or a QoS/domain/RMW mismatch—use ros2 topic info --verbose/doctor and test discovery. Stale frames come from durability/history replay or not checking source timestamps; use volatile live-stream QoS, deadline/liveliness monitoring, and reject stale frames by timestamp/sequence. Add integration and restart tests.',
      threeMinutes: 'Separate discovery from delivery and content. Walk through domain ID, RMW, multicast/firewall/security, type/namespace, QoS compatibility and resource limits, with the commands/evidence for each. For stale data explain transient-local replay and why sensor consumers must validate timestamp/sequence and deadline/liveliness; cover publisher restart. Add CI QoS contract checks, vehicle-network integration tests, and check executor/callback groups and hot-path latency.',
    },
    rubric: [
      ['Diagnoses the no-data case across discovery transport, domain/RMW, QoS compatibility, security and type/namespace with concrete checks', 'Diagnoses staleness via durability/history/liveliness and timestamp validation, and adds integration/restart/QoS contract guards'],
      ['Suggests “just re-publish” or disabling security without evidence', 'Ignores QoS compatibility, staleness checks, or executor/latency effects'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'diagnostic', 'ros2', 'dds', 'middleware'],
  }),
  lab({
    id: 'lab-gpu-int8-profiling',
    family: 'software-assurance',
    kind: 'design',
    level: 4,
    title: 'Profile an SoC perception model and gate an INT8 deployment',
    scenario:
      'A LiDAR detector runs at 25 ms p50 on a desktop GPU but 55 ms p99 on the vehicle SoC, missing a 40 ms budget. An INT8 variant hits 28 ms p99 but loses 6% far-pedestrian recall on night/rain clips. The team wants to ship INT8 for the next OTA.',
    prompt:
      'Design the profiling investigation, quantisation plan, validation gate, and rollout decision. Include what you would measure and what would block release.',
    hints: [
      'Break down preprocessing/transfers/inference/postprocess/NMS/tracking, memory bandwidth vs compute, thermal/co-tenant contention, sync stalls.',
      'For INT8: calibration set coverage and size, per-channel scales, QAT, operator support/fallback on target compiler, FP16/mixed fallback for sensitive heads.',
      'Gate by stratified recall/precision at range, weather, lighting, class, calibration, tracking IDs, plus latency across temperatures/load.',
    ],
    modelAnswer: `**Profiling plan.** First establish a per-stage timeline on the vehicle SoC under representative conditions: sensor ingest/wait, CPU preprocessing/deskew/voxelisation, host-to-device copies, inference kernels, NMS/postprocess, tracking, and output. Use target profiler/traces and hardware counters to distinguish compute-bound scaling from memory-bandwidth and launch/sync overhead; check CPU preprocessing (often the hidden bottleneck), unsupported ops falling back to CPU/FP32, shared DRAM contention with other ECUs/processes, thermal throttling, and logging bursts. Run soak and worst-case load to get p99/max, not just desktop p50. Fix the biggest bottleneck first (pipeline overlap, pinned/preallocated buffers, batch/stream, kernel fusion, ROI, fewer copies).
**Quantisation plan.** Start with post-training INT8 using a stratified calibration set covering near/far, day/night, rain/spray, dark/low-reflectivity, pedestrians/cyclists/debris, dense and sparse scenes; use per-channel weight scales and check activation ranges/layers with outliers. Identify sensitive layers/heads and consider mixed precision/FP16 for them or QAT if accuracy loss is unacceptable. Verify target compiler support and inspect the final engine—unsupported ops may silently fall back and hurt latency; check numerics/bit-exactness across engines.
**Validation gate and rollout.** Compare INT8 against FP baseline per critical slice (far/night/rain pedestrian recall and false-negative rate, near false positives per frame), not just overall mAP; also check confidence calibration, tracking ID switches, determinism/reproducibility, and latency across temperature/load. Define pass/fail thresholds with safety/product owners and require shadow/canary evidence before wide OTA, with rollback and monitoring by weather/condition. In this scenario, 28 ms p99 looks acceptable but the far-pedestrian night/rain regression blocks release unless the slice is outside ODD or mitigated (QAT/mixed precision/fallback). Reports must state assumptions and not trade a safety-critical recall drop for an average speed win.`,
    checklist: [
      'Builds a per-stage SoC profiling plan covering CPU preprocessing, copies, kernels, contention and thermal, with p99 under worst-case load',
      'Designs INT8 calibration/mixed-precision/QAT and verifies target operator support/fallbacks',
      'Gates deployment on stratified far/night/rain recall, calibration, tracking, and latency, with shadow/canary and rollback; blocks the unsafe recall regression',
    ],
    terms: ['profiling', 'int8-quantisation', 'gpu-roofline', 'mixed-precision', 'shadow-mode', 'ota-update'],
    refs: ['cuda-guide', 'onnx-quant', 'tensorrt-guide'],
    answerLayers: {
      thirtySeconds: 'Profile every pipeline stage on the vehicle SoC under real load/thermal with counters and p99, not desktop p50—find copies, CPU preprocessing, unsupported-op fallbacks, contention. Quantise with a stratified calibration set or QAT/mixed precision, verify compiler support, and gate on far/night/rain recall, calibration, tracking and latency. The 6-point recall loss should block release until fixed or scoped out; use shadow/canary and rollback.',
      threeMinutes: 'Lay out the profiling matrix (stage, metric, conditions, tool), likely bottlenecks, and how each fix changes the bound. Then quantisation details: scales/zero-points, per-channel, outlier layers, QAT/mixed precision, operator fallback checks. Define the validation slices and thresholds tied to ODD/safety, plus rollout/monitoring. Make the decision explicitly: latency passes, but safety-critical far-pedestrian recall regression fails the gate unless mitigated and revalidated.',
    },
    rubric: [
      ['Diagnoses SoC p99 gap with a per-stage profiling plan including memory bandwidth, CPU/GPU contention, thermal and p99 under load', 'Designs calibration/mixed-precision/QAT and checks compiler operator support/fallbacks'],
      ['Ships INT8 because mean latency improves while ignoring stratified far/night/rain regression', 'Uses only desktop timing or overall mAP without calibration/shadow/rollback plan'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'design', 'gpu', 'int8', 'profiling', 'mlops'],
  }),
  lab({
    id: 'lab-software-assurance-sil-hil',
    family: 'software-assurance',
    kind: 'design',
    level: 4,
    title: 'Build a SIL/HIL and ASPICE evidence plan for a perception release',
    scenario:
      'A perception software release changes preprocessing and adds a GPU detector plus a new health monitor. The supplier claims “MISRA compliant” and “SIL-tested”, but last release had a timing bug only seen under vehicle load, and the OEM audit found requirements not traced to tests.',
    prompt:
      'Design the verification and process evidence plan: SIL vs HIL coverage, load/timing/fault tests, traceability, MISRA handling, and release gate. Explain what you would reject from the supplier evidence.',
    hints: [
      'Layer unit/property, SIL scenario/regression, HIL timing/interface/fault, vehicle, and fleet/shadow evidence; each has blind spots.',
      'Add measurable latency/jitter assertions under worst-case load, thermal and logging bursts; fault injection for health monitor.',
      'ASPICE: bidirectional traceability requirements ↔ architecture ↔ implementation ↔ tests, change/config management, reviews; MISRA: version/profile/tool/deviations.',
    ],
    modelAnswer: `**Verification layers.** Unit/property and code-level tests for geometry, parsers, ring/ownership, and numerical equivalence; SIL on host for mass scenario regression, replay of fleet logs, synthetic weather/interference, edge cases, and fault injection—fast and broad but not timing-realistic. HIL on target ECU/compute with real-time sensor/vehicle simulation, production drivers and network load, logging bursts, thermal throttling, and fault injection—catches interface/concurrency/timing issues but depends on sensor-model fidelity. Vehicle/track and shadow/fleet campaigns cover real physics, weather, and distribution. Every layer needs explicit entrance/exit criteria and coverage rationale.
**Timing/load/fault plan.** Add end-to-end latency and jitter assertions with p99/max budgets against the vehicle timing budget under combined LiDAR/camera/radar traffic, logging, thermal soak, and worst-case CPU/GPU load; include watchdog/deadline-miss behaviour and health-monitor false/missed triggers with injected faults (packet loss, clock skew, stalled sensor, corrupted timestamp, GPU stall, low memory). Record traces/artifacts for reproducibility.
**Process/standards evidence.** Enforce ASPICE-style bidirectional traceability from requirements (safety/ODD/perf) through architecture/design, code/configuration, and tests/results; change impact analysis for this release; peer reviews/decision records; known-anomaly/deviation log. For MISRA, require the exact version/profile, configured analysis tool with rule mapping, CI reports, and justified/reviewed deviations—reject “MISRA compliant” without these. Confirm tool qualification and compiler flags/optimisation reproducibility; ensure third-party/model/quantised artifacts have provenance and versioning.
**Release gate.** Block release if any critical requirement/test lacks trace or pass evidence, if p99 deadlines fail in HIL load/thermal tests, if health-monitor fault tests fail, or if material MISRA deviations are unapproved. Require documented residual risk, rollback plan, and targeted shadow/canary monitoring before full OTA. The supplier statement alone is not acceptable evidence; request raw reports, coverage, traceability matrix, and defect/deviation records.`,
    checklist: [
      'Layers SIL/HIL/vehicle/fleet with coverage and blind spots, and rejects supplier claims without raw evidence/traceability',
      'Includes load/thermal/concurrency timing assertions, deadline-miss behaviour and health/fault injection tests',
      'Requires bidirectional requirements-test traceability, change/config/review records and MISRA version/tool/deviation evidence with clear release blockers',
    ],
    terms: ['sil', 'hil', 'aspice', 'misra', 'regression-test', 'fault', 'latency-budget'],
    refs: ['dspace-hil', 'aspice', 'misra-cpp', 'realtime-linux'],
    answerLayers: {
      thirtySeconds: 'Combine unit/SIL for broad scenario regression, HIL for real hardware timing/interfaces/faults, and vehicle/fleet evidence. Add p99 deadline assertions under worst-case load/thermal/logging and inject health/clock/packet faults. Require ASPICE traceability across requirements→design→code→tests and MISRA version/tool/deviation evidence; reject unsupported supplier claims. Block release on any failed critical timing, health, or traceability gate.',
      threeMinutes: 'Walk the evidence pyramid and each layer’s blind spot. Describe HIL load/soak/fault scenarios including deadline-miss and GPU stall, and the artifacts produced. Then cover process: bidirectional trace matrix, change impact analysis, config/versioning of models/quantisation, peer reviews, deviation logs, tool qualification and reproducibility. Define objective release blockers and residual-risk/rollback/shadow requirements, explicitly rejecting “SIL-tested/MISRA compliant” without evidence.',
    },
    rubric: [
      ['Designs layered verification with explicit blind spots and includes worst-case timing, thermal, load and fault-injection assertions', 'Requires bidirectional traceability, change/config review, and concrete MISRA version/tool/deviation evidence; rejects claims without artifacts'],
      ['Accepts supplier “SIL-tested/MISRA compliant” at face value', 'Omits load/timing/fault tests or traceability and has no objective release blockers'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'design', 'sil', 'hil', 'aspice', 'assurance'],
  }),
  lab({
    id: 'lab-latency-pipeline-budget',
    family: 'software-runtime',
    kind: 'calculation',
    level: 3,
    title: 'Latency-budget a sensor-to-actuation pipeline and find the real bottleneck',
    scenario:
      'A highway L3 feature at 130 km/h has a 250 ms allocation from photon emission to full brake response, including 100–150 ms actuation/brake build-up. Measured stage p50/p99 from a vehicle run: LiDAR acquisition 100 ms full 360° scan (forward ROI could complete in 40 ms with pipelining), transport/reassembly 5/15 ms, preprocessing/deskew 8/20 ms, inference 25/55 ms, postprocess/NMS 4/12 ms, tracking/fusion 3/8 ms, planning 6/18 ms. p99 worst-case stack is currently failing; a middleware copy adds 6 ms p50/20 ms p99.',
    prompt:
      'Compute the p50 and p99 sensing-through-planning latency under the current 100 ms scan wait and under ROI/pipelined acquisition. Check the 250 ms vehicle budget at 130 km/h, quantify remaining margin, and identify the highest-leverage changes.',
    hints: [
      'Sum stage p50s and p99s separately; full scan wait is a fixed 100 ms added before all downstream stages, whereas ROI acquisition may run concurrently with transport/inference of earlier partial data.',
      'At 130 km/h = 36.1 m/s, 250 ms is 9.0 m total; sensing + actuation must fit. Compute travel per 10 ms = 0.36 m.',
      'Copy removal saves 20 ms p99; ROI scan saves 60 ms if acquired data can pipeline; still compare p99 to 250 ms minus 100–150 ms actuation.',
    ],
    modelAnswer: `Speed: 130/3.6 = 36.1 m/s. Full budget 250 ms = 9.03 m; actuation 100–150 ms leaves **100–150 ms** for sensing-through-planning at p99.
**Current 100 ms full-scan wait, p50:** 100 + 5 + 8 + 25 + 4 + 3 + 6 = **151 ms**; with 100–150 ms actuation total = **251–301 ms**, already at/over the 250 ms allocation before p99. **p99:** 100 + 15 + 20 + 55 + 12 + 8 + 18 = **228 ms**; + actuation = **328–378 ms** (11.8–13.6 m of travel before full brake response), failing the budget by ~78–128 ms over the 250 ms target.
**Remove the 20 ms p99 middleware copy** (zero-copy path): p99 → **208 ms**; p50 → **145 ms**. Still over 100–150 ms sensing budget.
**ROI/pipelined acquisition (40 ms)** instead of waiting for full 100 ms scan: if forward ROI data is available at 40 ms and transport/preprocessing begin on partial data (pipeline rather than serial barrier), the latency path becomes ~40 ms acquisition + downstream stages (or max overlapped): p50 = 40 + 5 + 8 + 25 + 4 + 3 (copy removed) = **85 ms**; p99 = 40 + 15 + 20 + 55 + 12 + 8 = **150 ms** before copy removal—or **170 ms** with copy. Without copy and with ROI, p99 hits the 150 ms upper sensing budget; with copy it misses by 20 ms. Note if transport cannot start until full scan is assembled, the 40 ms saving does not apply; pipelining/partial-frame ROI output is essential.
**Margin and levers.** Removing copy is the cheapest deterministic p99 win (~20 ms); ROI/pipeline + copy removal saves ~98 ms p99 vs current and gets to ~150 ms sensing. Next biggest p99 stages are inference (55 ms) and preprocessing (20 ms): target them with model/ROI, pinned/preallocated buffers, hardware/thermal headroom validation. Report both p50/p99 and travel distance: at p99 150 ms sensing + 150 ms actuation = 300 ms → 10.8 m, exceeding 250 ms by 50 ms (~1.8 m); to guarantee the 250 ms budget with 150 ms worst-case actuation, sensing p99 must be ≤100 ms—so plan for margin/actuation assumptions or reduce further (e.g., faster inference/early forward path). State the trade and measure on target.`,
    checklist: [
      'Computes p50 and p99 stage sums correctly and converts 130 km/h to 36.1 m/s and budget to 9.0 m',
      'Shows current full-scan p99 exceeds 100–150 ms sensing budget and quantifies copy and ROI/pipeline savings including serial-vs-pipelined caveat',
      'Identifies next bottlenecks and margin against both 250 ms total and actuation assumptions, with target-hardware measurement caveat',
    ],
    terms: ['latency-budget', 'zero-copy', 'real-time-scheduling', 'profiling', 'roi-scanning'],
    refs: ['realtime-linux', 'autosar-adaptive'],
    answerLayers: {
      thirtySeconds: '130 km/h = 36.1 m/s; 250 ms total leaves 100–150 ms for sensing if actuation is 100–150 ms. Current sums: p50 151 ms and p99 228 ms before actuation—well over. Removing the 20 ms p99 copy gets 208 ms; ROI/pipelining 40 ms plus zero-copy gets p99 to ~150 ms. To guarantee 250 ms with worst-case actuation, sensing must be ≤100 ms, so more margin is needed.',
      threeMinutes: 'Do the arithmetic stage by stage for p50 and p99, keeping acquisition/transport serial unless pipelined. Convert to travel distance to show safety impact. Quantify zero-copy and ROI/pipeline scenarios and state the overlap assumption. Then prioritise by p99 contribution—copy, acquisition, inference, preprocessing—and discuss verification under load/thermal plus actuation uncertainty. Do not claim success on mean latency.',
    },
    rubric: [
      ['Correctly sums p50/p99 and computes travel/budget including actuation range', 'Quantifies copy removal and ROI/pipelining with the serial-vs-overlap caveat and checks margin against 100–150 ms sensing budget'],
      ['Uses p50 or ignores actuation/serial acquisition barrier', 'Reports latency in ms without converting to distance or identifying target-hardware measurement'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['software', 'calculation', 'latency', 'real-time', 'zero-copy'],
  }),
  lab({
    id: 'lab-incident-software-leadership',
    family: 'engineering-leadership',
    kind: 'incident',
    level: 4,
    title: 'Lead the software incident review: deadlock/priority inversion causes missed frames',
    scenario:
      'During a fleet OTA, a new logging feature introduces a mutex shared with the LiDAR callback. Under heavy logging, a low-priority logging thread holds the mutex while preempted, delaying the high-priority perception callback; some vehicles drop frames for 400 ms and enter degraded mode. A junior engineer noticed it in pre-release stress logs but did not escalate because the release lead dismissed it as “lab noise”. Leadership asks who is responsible.',
    prompt:
      'Describe how you would lead the immediate response, investigation and postmortem, address the responsibility question, and prevent recurrence. Include technical fix and organisational learning.',
    hints: [
      'Immediate: pause rollout/roll back, quantify affected vehicles and safety impact, preserve logs/traces, communicate.',
      'Root cause: priority inversion/mutex contention in the new logging path; contributing factors: stress-test sign-off, escalation culture, release gate missing p99/jitter assertion.',
      'Responsibility: blameless but accountable; no scapegoating the junior engineer; leaders own gate/culture; actions need owners/dates and verification.',
    ],
    modelAnswer: `**Immediate response.** Pause further rollout and roll back the OTA where safe/possible; identify affected vehicles/builds/feature state and quantify duration/severity (frame drops, degraded-mode entries, any missed detections); ensure safety containment and inform field/support/leadership with facts and a clear update cadence. Preserve logs, traces, configs, build artifacts, and channel state; assign incident roles (commander, technical lead, scribe, comms).
**Technical investigation and fix.** Reproduce under HIL/stress with logging bursts. Confirm priority inversion: shared mutex between low-priority logging and high-priority sensor callback; preemption leaves perception waiting. Fix immediate: remove mutex/locking from hot path, use lock-free bounded SPSC queue/ring with drop policy for logging, preallocate buffers, enforce priority separation; add watchdog/deadline-miss handling. Verify with traces, TSan/stress, p99/max latency under worst-case logging and thermal load. Re-run safety validation for changed concurrency path.
**Postmortem.** Build a factual timeline: change introduced, stress evidence that existed, why dismissed (“lab noise”), review/test/sign-off gaps, rollout gate. Separate trigger (logging mutex under burst) from systemic causes: test oracle lacked deadline/jitter assertion under load; stress logs weren’t triaged by an objective rule; escalation path failed and a junior’s signal was dismissed; release checklist didn’t require concurrency/timing review for hot-path changes. Treat the junior as a psychological-safety failure to fix, explicitly thank/reinforce them—do not blame them. Accountability is concrete: release lead owns gate failure, author owns change, test owner owns missing oracle; leadership owns culture and follow-through. “Who is responsible?” → the organisation’s process and the accountable owners, not scapegoating the reporter.
**Actions and prevention.** (1) Fix code and add CI/HIL stress tests asserting p99 deadlines and drop thresholds. (2) Require hot-path/concurrency design review for logging/queue changes. (3) Define unambiguous release-blocking triage for stress anomalies; no dismissal without recorded rationale. (4) Add production telemetry for queue depth/lock wait/deadline misses and canary/shadow gates. (5) Run a blameless postmortem review with the team, publish actions with owners/dates, verify closure, and follow up on psychological safety (leaders model bad-news welcoming). (6) Update onboarding/mentoring on real-time concurrency and escalation.`,
    checklist: [
      'Takes immediate containment/rollback, impact quantification, evidence preservation and clear communication',
      'Identifies priority inversion/mutex root cause and adds lock-free bounded logging with p99/jitter verification',
      'Runs blameless-but-accountable postmortem covering stress-sign-off, escalation culture and release gate; protects junior reporter and assigns owned follow-up actions',
    ],
    terms: ['blameless-postmortem', 'psychological-safety', 'ownership', 'real-time-scheduling', 'priority-inversion', 'zero-copy'],
    refs: ['sre-postmortem', 'realtime-linux', 'cpp-core-guidelines'],
    answerLayers: {
      thirtySeconds: 'Contain first—pause/roll back, quantify impact, preserve evidence, communicate. Reproduce priority inversion from the logging mutex and move logging to a bounded lock-free queue off the hot path, verified with p99/jitter stress tests. In the postmortem separate trigger from systemic gaps (missing timing oracle, dismissed stress logs, escalation culture); protect the junior engineer, hold accountable owners, and publish concrete corrective actions with dates.',
      threeMinutes: 'Walk incident roles and first 30 minutes, then technical root cause and fix. For the postmortem, assemble timeline and evidence, explain why “who is responsible?” is answered by accountable owners and process design—not scapegoating. Cover contributing factors across code review, stress-test oracle, release gate, and culture; define actions (test assertions, review trigger, triage policy, telemetry, canary), owners, verification, and a follow-up on psychological safety and mentoring.',
    },
    rubric: [
      ['Prioritises containment/rollback, impact assessment and evidence preservation; fixes priority inversion with lock-free bounded logging', 'Separates trigger from process/culture causes, protects the reporter from blame, and assigns accountable owned actions with verification'],
      ['Blames or disciplines the junior engineer or focuses only on the code fix', 'Runs a “postmortem” with vague actions and no ownership/dates or release-gate change'],
    ],
    levelSignals: {
      mid: 'Fixes the immediate bug or applies the main concept with limited edge-case awareness.',
      senior: 'Quantifies the issue, covers edge cases/failure modes, and proposes concrete tests and verification.',
      staff: 'Sets the system-level contract/gate, makes trade-offs and organisational follow-through explicit, and defines measurable evidence across teams.',
    },
    tags: ['leadership', 'incident', 'postmortem', 'real-time', 'concurrency'],
  }),
  lab({
    id: 'lab-frame-overrun-wcet',
    family: 'software-runtime',
    kind: 'diagnostic',
    level: 3,
    title: 'Engineering decision: 100 ms frames, occasional 130 ms processing',
    scenario:
      'A 10 Hz LiDAR pipeline has a 100 ms frame interval. Measured stage times: preprocessing 18 ms typical / 34 ms p99, detector 28 ms / 58 ms p99, postprocess 6 ms / 12 ms p99, tracking 4 ms / 9 ms p99. Stage p99 sums exceed 100 ms; the process has an unbounded queue, a logging thread copying payloads under a shared mutex, and a GPU detector that shares DRAM with other ECUs. Downstream planning consumes detections at 10 Hz and cannot tell whether a frame is stale.',
    prompt:
      'Commit to an overload policy and diagnosis plan: explain what happens to latency/freshness, what you measure first, which fixes you try in what order, how you define WCET verification, and what downstream contract you would require. Explain why you would not simply add threads or drop every other frame.',
    hints: [
      'Separate average utilisation from transient overload, queue growth, and frame age.',
      'Look at p99 sums, not just typical sums: sum typical ~56 ms, p99 ~113 ms before copy/lock effects.',
      'Consider bounded queue policies (drop-oldest/drop-newest/back-pressure), freshness budget, and logging/GPU contention; measure then optimise bottleneck and verify worst-case under stress/thermal.',
    ],
    modelAnswer: `**Frame budget arithmetic.** Typical sum before extra logging/GPU effects = 18 + 28 + 6 + 4 = **56 ms** (plus copies), leaving nominal margin during a 100 ms period. But p99 stages = 34 + 58 + 12 + 9 = **113 ms**, already over the 100 ms frame period even before queue wait and the mutex/logging contention. Once a frame overruns, an unbounded queue makes subsequent frames wait: latency accumulates and downstream receives detections describing progressively older scenes.
**What happens without a policy.** If arrival = 10 Hz and processing occasionally >100 ms, queue depth is transiently >0 and frame age grows. If average service exceeds capacity or spikes cluster, growth is sustained. Downstream planning sees delayed measurements and cannot distinguish stale from current; safety and comfort degrade.
**Diagnosis before fixes.** Instrument end-to-end arrival→publish latency, per-stage p50/p99/max, queue depth/age, drops, CPU/memory bandwidth, GPU/DRAM contention, lock wait/priority inversion, allocator/copy counts, thermal/frequency, and concurrency/overlap. Replay recorded frames with controlled load; inject logging bursts and co-running GPU/CPU load; run TSan/ASan where applicable. Determine whether p99 is caused by CPU compute, memory bandwidth, copy/logging lock, GPU scheduling, or queue wait.
**Policy and downstream contract.** Require downstream to receive **frame timestamp, age, and sequence**, with a maximum acceptable age and defined behavior for missed deadlines (e.g., do not use stale >120 ms data; degraded mode/alarm). Evaluate:
- **Drop newest:** if busy, skip incoming; output stays fresh but update rate drops during bursts. Simple, bounded, but may miss dynamics.
- **Drop oldest:** process only latest queued frame; bounded latency/freshness but discards intermediate frames. Useful if latest scene state matters most.
- **Back-pressure:** can block producer/driver causing packet loss/timeouts—only with end-to-end design.
Never use an unbounded queue. Increment counters and expose health/degraded state on drops; test downstream behavior with dropped frames and stale timestamps.
**Order of fixes.** (1) Remove copies/mutex from hot path with lock-free bounded handoff/logging; (2) instrument and fix largest p99 contributor (likely detector/preprocessing) via preallocation/SIMD/cache/roofline optimisations; (3) check GPU/DRAM contention/isolation; (4) reduce/parallelise only measured bottlenecks while preserving deterministic output ordering; (5) evaluate model/ROI or mixed precision if still over. Adding threads blindly can increase variance/contention and nondeterminism; dropping every other frame changes effective rate/safety without understanding acceptable age.
**WCET verification.** Define deadline and worst-case conditions (max load, thermal soak, logging burst, co-running GPU/CPU, fault injection); measure max/p99.9 end-to-end and deadline misses over long runs; verify bounded queue/drop policy and recovery. Use HIL/bench with production drivers and load. Accept only if worst-case meets the safety/latency contract and stale/drop behavior is validated.
**Senior signal.** Start from evidence and requirements, reason about throughput versus latency and freshness, state the trade-offs, and verify worst-case behavior rather than proposing a knee-jerk thread/GPU/drop fix.`,
    checklist: [
      'Computes typical (~56 ms) vs p99 (~113 ms) stage sums and explains queue growth/stale frame age',
      'Compares bounded overload policies and defines timestamp/age/deadline contract with downstream',
      'Orders fixes after profiling/copy/lock/contention evidence and verifies WCET under stress/thermal with health counters',
    ],
    terms: ['wcet', 'backpressure', 'real-time-scheduling', 'lock-free-queue', 'latency-budget'],
    refs: ['realtime-linux', 'cpp-core-guidelines', 'autoware'],
    answerLayers: {
      thirtySeconds: 'Typical stage sum is ~56 ms, but p99 is ~113 ms—already over the 100 ms frame interval. An unbounded queue accumulates latency and sends stale frames. Profile end-to-end and bottlenecks first, remove copies/mutex and bound the queue with an explicit drop/back-pressure policy, define a maximum frame age with downstream, and verify WCET under stress/thermal. Do not blindly add threads or drop every other frame.',
      threeMinutes: 'Show the arithmetic, then explain queue dynamics and frame age. Evaluate drop-newest, drop-oldest, and back-pressure against downstream freshness/safety requirements. Detail diagnosis: per-stage p50/p99/max, queue age, copies, lock wait, GPU/DRAM contention, thermal, replay with load. Prioritise measured fixes, preserve deterministic output, and validate worst-case deadlines with counters, health signals, and fault/load tests.',
    },
    levelSignals: {
      mid: 'Spots that 113 ms exceeds 100 ms and suggests reducing processing time.',
      senior: 'Quantifies queue/freshness, compares policies, profiles system bottlenecks, and verifies bounded WCET and downstream contract.',
      staff: 'Negotiates the cross-team latency/freshness and degraded-mode contract, sets timing/verification standards, and uses fleet/HIL evidence for release gates.',
    },
    rubric: [
      ['Quantifies typical/p99 sums and explains unbounded queue growth, stale frames, and throughput-vs-latency', 'Compares bounded policies and defines timestamp/age/deadline behavior with downstream; orders profiling/copy/lock/contention fixes and verifies WCET under stress/thermal'],
      ['Immediately adds threads or drops frames without profiling or an age/safety contract', 'Ignores p99/queue/freshness, downstream staleness, or worst-case verification'],
    ],
    tags: ['software', 'diagnostic', 'decision', 'real-time', 'wcet', 'latency'],
  }),


  lab({
    id: 'lab-zero-alloc-deterministic-geometry-design',
    family: 'software-geometry',
    kind: 'design',
    level: 4,
    title: 'Design a zero-allocation, deterministic C++ point-cloud geometry library',
    scenario:
      'A perception team’s C++ geometry module (voxel hashing, k-d tree, RANSAC ground plane, DBSCAN, rotated IoU/NMS) is called every 100 ms on 120k-point scans. Under load it shows p99 latency spikes, occasional out-of-memory kills, and non-reproducible cluster/box ordering between runs and across x86/ARM builds. The module uses new/delete per point/node, std::unordered_map iteration for output, float32 absolute coordinates around 500 km UTM, and mutex-protected shared scratch vectors across worker threads. Design a replacement library contract and implementation strategy suitable for automotive production and safety-related verification.',
    prompt:
      'Define the module’s ownership, memory, determinism, numerical, concurrency and API/ABI contracts. Choose data layouts and spatial structures for the workloads (kNN/radius, voxel hash, RANSAC, DBSCAN, rotated NMS), specify how to eliminate hot-path allocation and nondeterminism, and lay out a test/benchmark/fault-injection plan that proves the contract on target hardware.',
    hints: [
      'Separate per-frame scratch arenas from persistent map/state storage; use std::pmr/fixed-block pools or caller-provided spans, preallocated capacities and explicit error/overflow results.',
      'Determinism requires stable ordering: sort keys/ids or use flat sorted arrays; avoid unordered iteration, pointer-address ordering, uninitialised padding and nondeterministic parallel reductions.',
      'Large UTM coordinates lose float32 precision: subtract a per-map/vehicle local origin (double) before converting to float32 local coordinates; define units/frames and document cancellation limits.',
    ],
    modelAnswer: `**1. Requirements and contracts.** Define the library as a pure-ish, bounded-latency geometry component: inputs are immutable spans of points in an explicitly named frame (local metric, float32; optional double origin), with units, coordinate convention, timestamp/ring/id fields; outputs are spans/ids in deterministic order with explicit status (OK, CAPACITY_EXCEEDED, INVALID_INPUT, DEGRADED) rather than exceptions on hot paths. No hidden global mutable state; all scratch storage is owned by a per-thread/per-frame arena passed in by the caller. API/ABI versioning, error codes, thread-safety guarantees (reentrant per-instance, no shared mutable scratch), and measurable bounds (worst-case memory, operation counts, p99/max latency) are part of the contract. No RTTI/exceptions in the hot path if required by the project; compile-time configuration for capacity limits and feature flags.
**2. Memory and ownership.** Use SoA point layout (x/y/z, intensity, ring, timestamp/id) with alignment/padding documented; accept caller-provided std::span<const Point> and output std::span<Result> or a bounded result builder. Allocate all per-frame buffers up front in a monotonic arena / std::pmr pool sized from configured maxima (max points, max nodes, max hash entries, max candidates); reset by offset rather than free. Persistent maps (voxel/occupancy) use bounded capacity with explicit eviction/ROI policy and reserve; never allocate per point/node in the hot path. Avoid std::vector growth in loops; track high-water marks and return CAPACITY_EXCEEDED instead of crashing/OOM. Validate capacities in tests and telemetry; expose memory high-water and overflow counters.
**3. Determinism and numerical policy.** Define deterministic ordering: sort points/keys by stable IDs/tie-breakers (e.g. point id, voxel key lexicographic, score then box id) before any unordered-map iteration or parallel reduction; replace std::unordered_map iteration with flat sorted key arrays or sort output keys. Parallelise only over independent ranges with deterministic merge order (fixed partition, per-thread buffers merged by index), avoid floating-point non-associativity differences (fixed reduction order or integer/fixed-point where needed), avoid uninitialised padding in hashes/structs, and document math flags (no fast-math if bit-exact replay required). For large UTM coordinates, subtract a double local origin before float32 conversion (per map/vehicle) to avoid catastrophic cancellation; define local-frame bounds and residual error budget; keep double where needed for transform accumulation. Define NaN/Inf/duplicate/zero-range policies explicitly and deterministic tie-breaking in k-d tree/RANSAC/DBSCAN/NMS. RANSAC uses a deterministic seeded PRNG (seed recorded in result metadata) for reproducible debugging, while still sampling uniformly.
**4. Data structures and algorithms.**
- *Voxel hash:* flat open-addressing table or sorted key array with 64/128-bit mixed key, signed floor quantisation with explicit origin, deterministic iteration order, bounded capacity/eviction; optionally sharded by spatial sector.
- *k-d tree:* build in caller arena with median split/leaf buckets, store split axis; iterative or bounded-depth traversal; radius/kNN with squared distances, epsilon/bounding-box pruning, deterministic result sorting; compare against a uniform voxel grid for fixed-radius queries.
- *RANSAC ground:* deterministic seed, bounded iterations/candidate points, inlier selection by deterministic index order, SVD/least-squares with stable normalisation; output status when plane confidence/coverage insufficient.
- *DBSCAN/clustering:* spatial grid/k-d tree neighbours with range-aware eps/minPts policy (or explicit caller-supplied per-range parameters), deterministic cluster ids ordered by smallest point id/centroid tie-breaker, bounded queue/stack, explicit noise handling and max-cluster guard.
- *Rotated IoU/NMS:* exact convex polygon clipping in float/double with documented tolerance, deterministic tie-breaking by score then box id, class/range-aware thresholds, O(n²) worst-case cap or spatial prefilter; benchmark candidate counts and bounded memory.
- *Ground/plane and transform math:* SE(3)/quaternion operations with explicit conventions, double accumulation where needed, unit tests against closed-form/known transforms.
**5. Concurrency and real-time behaviour.** Each worker owns a scratch arena and immutable input view; no mutex on hot path. Parallelise per-query/per-sector work with fixed partitioning and deterministic reduction; pre-size queues and reject/drop with explicit status if capacity exceeded. Avoid blocking allocations, syscalls, logging and exceptions in the loop; expose counters (bytes used, high-water, overflows, operations, timings) for telemetry and WCET profiling. Bound worst-case work per call (max neighbours, iterations, candidates) and document overflow/degraded behaviour.
**6. Verification and evidence.** (a) Unit/property tests vs brute-force reference on random, collinear, planar, duplicate, NaN, negative-coordinate and boundary cases; exact deterministic output comparison across repeated runs, thread counts and architectures (fixed math flags/order); (b) golden replay logs with per-stage hashes/checksums and tolerance policy (bit-exact where required, documented ULP tolerance for float transcendentals); (c) sanitizer/fuzzer runs (ASan/UBSan/TSan, property fuzzing for parsers/indices/overflow), fault injection (capacity exhaustion, bad input, NaN, allocation failure if allowed); (d) benchmarks on target SoC: p50/p99/max latency, cache misses, memory bandwidth, high-water memory, thermal/load soak, worst-case input sizes; (e) code review/static analysis (MISRA/C++ guidelines as applicable), ABI/API compatibility checks and requirement traceability; (f) integration tests with production drivers/load and replay of fleet edge cases.
**7. Trade-offs and rollout.** Flat/sorted arrays give determinism/cache locality but require sorting/merge overhead; k-d tree excels at adaptive kNN but can degrade for dense fixed-radius queries vs voxel grid; arenas reduce allocation but need capacity planning and explicit overflow behavior; deterministic reductions can reduce parallel speedup; double/local-origin adds cost but prevents precision failures. Start by instrumenting current module (allocations, p99, nondeterminism source, capacity), replace one algorithm at a time behind stable interfaces, and gate rollout on determinism, memory/latency bounds, sanitizer/fuzz results and replay equivalence on target hardware.`,
    checklist: [
      'Defines explicit API/ABI, ownership, capacity/error-status, frame/unit and bounded-memory contracts with per-frame arenas/pools and no hot-path allocation',
      'Specifies deterministic ordering/reduction, seeded RANSAC, local-origin float32 precision policy, and data-structure choices for hash/k-d/DBSCAN/NMS',
      'Covers concurrency with per-thread scratch and deterministic merge, bounded worst-case work and telemetry counters',
      'Provides verification: brute-force/property tests, determinism across runs/threads/architectures, sanitizers/fuzzing, replay checksums, target-SoC benchmarks and rollout gates',
    ],
    terms: ['zero-copy', 'ownership', 'cache-locality', 'kd-tree', 'voxel-hashing', 'ransac', 'dbscan', 'rotated-iou', 'nms', 'wcet', 'real-time-scheduling'],
    refs: ['cpp-core-guidelines', 'pcl-docs', 'nanoflann', 'realtime-linux', 'autoware'],
    figures: ['fig-preprocessing-pipeline', 'fig-system-architecture'],
    tags: ['design', 'cpp', 'geometry', 'determinism', 'real-time', 'architecture'],
    answerLayers: {
      thirtySeconds: 'Define a bounded, deterministic library contract: caller-owned SoA inputs and per-frame arena scratch, no hot-path allocation, explicit CAPACITY_EXCEEDED status, stable sorting/tie-breakers and seeded RANSAC, local-origin float32 with double where needed, per-thread scratch with deterministic merge, and bounded worst-case work. Prove it with brute-force/property tests, cross-run/thread/architecture determinism checks, sanitizers/fuzzing, replay hashes and target-SoC p99/memory benchmarks.',
      threeMinutes: 'Walk through ownership/memory (arena/pool, capacities, high-water/overflow), determinism (sorted keys, stable reductions, seeded RNG, math flags, NaN/duplicate policies), numerics (UTM local origin, units/frames, tolerance policy), algorithms (flat voxel hash, k-d tree vs grid, RANSAC, DBSCAN, rotated NMS), concurrency (per-thread scratch, fixed merge), and verification/rollout (property tests, sanitizers, replay, benchmarks, static analysis, staged replacement). Highlight trade-offs and measurable gates.',
    },
    levelSignals: {
      mid: 'Uses preallocation or a pool and mentions deterministic sorting for one algorithm.',
      senior: 'Defines ownership, bounded memory, deterministic ordering/reduction, numerical policy and target-hardware p99/memory verification across the geometry APIs.',
      staff: 'Sets the cross-team API/ABI, capacity/degraded-mode and verification contracts, with replay/determinism evidence, fault injection and staged rollout gates.',
    },
    rubric: [
      ['Defines API/ownership/capacity/error and no-hot-path-allocation contracts with per-frame arena/pool and bounded memory', 'Specifies deterministic ordering/reduction, seeded RNG, local-origin float precision, and suitable data structures/algorithms', 'Covers per-thread scratch/deterministic concurrency and bounded worst-case work', 'Provides brute-force/property tests, cross-run/thread/architecture determinism, sanitizers/fuzzing, replay checks and target-SoC benchmarks'],
      ['Only says “use a pool” or “sort the output” without capacity/overflow, numerical or determinism contracts', 'Ignores nondeterminism sources (unordered iteration, parallel reductions, padding/hash, fast-math) or target-SoC verification'],
    ],
  }),
];
