import type { CardSeed } from './helpers';
import { c } from './helpers';

/**
 * Software-engineering, runtime, assurance, and leadership cards.
 * These fill the software-engineer track without duplicating the physics
 * cards; answers are layered into 30-second, 3-minute, and full depth.
 */
const seeds: CardSeed[] = [
  // ── software-geometry ────────────────────────────────────────────────────
  {
    id: 'sw-kdtree',
    family: 'software-geometry',
    step: 1,
    type: 'concept',
    level: 2,
    title: 'How does a k-d tree answer LiDAR nearest-neighbour queries, and when does it break?',
    problem: 'Radius search over 120k points with a linear scan misses a 20 ms frame deadline; the team proposes a k-d tree without stating its failure cases.',
    question: 'Explain k-d tree construction, nearest-neighbour and radius search, complexity, and the LiDAR conditions that degrade it.',
    answer: `A k-d tree recursively splits a point set by a median along alternating axes, storing a splitting plane at each node. Each node keeps one point (or a leaf bucket); a query descends toward the query point and backtracks only into subtrees whose bounding box can contain a closer/radius-valid point.
- **Complexity:** build O(n log n) with median selection (O(n log² n) if naively sorting each level); nearest-neighbour average O(log n), worst O(n); radius search O(log n + k) on average for k outputs, but many collisions/full-radius queries approach O(n).
- **Where it breaks for LiDAR:** dynamic per-frame clouds need rebuild or incremental/rebalancing cost; clustered scene geometry skews splits; very large radius queries (e.g. every point's 5 m ground neighbourhood) return so many candidates that a grid/hash may win; floating-point ties and duplicate points stress balance; deterministic tie-breaking is required for reproducible perception outputs.
- **Engineering choice:** compare on target hardware against voxel hashing/grid for the actual query mix (kNN, fixed radius, range-limited), measure build + query p99, and cap radius/leaf size. `,
    terms: ['kd-tree', 'voxel-hashing', 'dbscan', 'cache-locality'],
    refs: ['pcl-docs', 'nanoflann'],
    rubric: [['explains recursive median splitting, backtracking with bounding boxes, and average vs worst-case query cost', 'names LiDAR-specific degradations (rebuild cost, radius queries, skew, duplicates, determinism) and a way to benchmark against hashing/grids'], ['calls k-d tree O(log n) unconditionally', 'ignores build cost or dynamic cloud updates']],
    tags: ['software', 'geometry', 'kd-tree', 'data-structures', 'cpp'],
    answerLayers: {
      thirtySeconds: 'A k-d tree splits points by median along alternating axes; nearest or radius queries descend and prune subtrees whose bounds cannot qualify. Average O(log n) but worst O(n), and per-frame rebuilds, huge radius queries, skew, and float ties can make a grid or voxel hash faster—always benchmark the real query mix and worst-case p99.',
      threeMinutes: 'Build by median splitting, storing a bounding box/plane per node. Query descends toward the target, then backtracks only if the plane/bound distance is within the search radius. Build is O(n log n) with efficient median selection. For LiDAR, a 120k-point scan rebuild per frame is cheap but not free; large neighbourhood queries and dense ground planes return broad candidate sets, while dynamic maps need incremental structures. Require deterministic tie-breaking and test build+query p99 on target, comparing fixed-radius k-d tree vs voxel hash/grid.',
    },
    levelSignals: {
      mid: 'Explains construction and nearest-neighbour search correctly with basic complexity.',
      senior: 'Selects leaf size/split strategy, benchmarks build+query p99, and handles dynamic clouds and determinism.',
      staff: 'Defines the spatial-index abstraction and performance envelope for the team; makes the build-vs-query trade-off explicit across map, perception, and planning consumers.',
    },
    followUps: [
      'How would you answer 50k radius queries with a 4 m radius—would a k-d tree still win?',
      'What changes if the map is built once offline and queried for weeks?',
    ],
  },
  {
    id: 'sw-voxel-hashing',
    family: 'software-geometry',
    step: 2,
    type: 'concept',
    level: 2,
    title: 'When is voxel hashing better than a dense voxel grid or a k-d tree?',
    problem: 'A dense 0.1 m voxel grid over a 200 × 200 × 20 m ROI allocates 800 million cells; most are empty, and the car runs out of memory.',
    question: 'Describe voxel hashing for sparse point clouds, its operations, and its correctness and memory pitfalls.',
    answer: `Quantise each point to integer voxel coordinates (e.g. floor(x/v)), then store occupied voxels in a hash table keyed by those coordinates rather than allocating the full Cartesian array. Expected insert/lookup is O(1); iteration visits only occupied voxels.
- **Operations:** point-to-voxel aggregation (mean, intensity, timestamp), deduplication/downsampling, neighbourhood lookup (check 26 neighbours or use a rolling buffer), occupancy/ray-casting grids, and incremental map updates.
- **Pitfalls:** hash collisions require key equality checks and a robust hash (e.g. spatial prime mixing); iteration order depends on bucket layout, so sort keys or use deterministic containers when output order affects downstream results; unbounded map growth needs an LRU/range eviction and memory cap; quantisation creates boundary artifacts and sensitivity to sensor origin; thread-safe updates need sharding or per-thread tables with merge rules.
- **Choice rule:** use dense arrays when the ROI is small and fixed (fastest, predictable); hashing when coordinates are sparse/wide or maps are unbounded; k-d tree when exact arbitrary-radius nearest-neighbour dominates.`,
    terms: ['voxel-hashing', 'voxelization', 'voxel-grid', 'kd-tree'],
    refs: ['pcl-docs', 'open3d'],
    rubric: [['explains integer-voxel keys plus hash table and expected O(1) sparse insert/lookup', 'covers collisions, deterministic iteration, memory bounds/eviction and quantisation artifacts'], ['allocates dense arrays for sparse wide ROIs', 'forgets hash collision/equality handling or deterministic output order']],
    tags: ['software', 'geometry', 'voxel-hashing', 'data-structures', 'cpp'],
    answerLayers: {
      thirtySeconds: 'Hash quantised integer voxel coordinates into a sparse table: expected O(1) insert/lookup and iteration only over occupied cells. It beats dense grids for wide sparse scenes and k-d trees for occupancy/downsampling, but needs collision-safe keys, deterministic iteration, eviction/memory caps, and awareness of quantisation boundary artifacts.',
      threeMinutes: 'Pick voxel size from target/feature scale and memory budget; map point coordinates with floor division to integer keys. Use a hash table storing aggregates (count, mean, intensity, timestamp). Neighbourhood queries touch 3×3×3 cells. For production, shard or lock updates, define merge rules across threads, sort keys for reproducible output, and bound memory with range-based eviction. Choose dense grids for fixed small ROIs, hashing for sparse/wide maps, and k-d trees for exact nearest-neighbour.',
    },
    levelSignals: {
      mid: 'Explains keys, hashing, and basic insert/lookup operations.',
      senior: 'Handles thread-safety, deterministic iteration, eviction, and benchmarks memory/latency against dense grids.',
      staff: 'Sets map representation standards and memory budgets across lifecycle and vehicle variants, including reproducible offline maps.',
    },
    followUps: ['What hash function would you use for signed 3D integer voxel keys?', 'How does eviction interact with temporal reasoning or map persistence?'],
  },
  {
    id: 'sw-dbscan',
    family: 'software-geometry',
    step: 3,
    type: 'concept',
    level: 3,
    title: 'How does DBSCAN cluster LiDAR obstacles, and how do eps and minPts fail at range?',
    problem: 'A C++ DBSCAN pipeline merges two parked cars 0.6 m apart into one obstacle at 40 m but splits a truck into fragments at 120 m.',
    question: 'Explain DBSCAN core/border/noise points, parameter effects, and how LiDAR density should change your clustering design.',
    answer: `DBSCAN treats points as connected if they are density-reachable: a **core point** has at least minPts neighbours within eps; clusters grow from core points through any point within eps (border points); everything else is noise. **Euclidean cluster extraction** in PCL is the same connected-components-on-radius-graph idea (often with a large enough min cluster size).
- **Parameter reality:** fixed eps cannot match LiDAR’s range-dependent density: angular sampling gives sparse far points (a pedestrian at 100 m may be 5–10 points), while near road/ground is dense. Fixed eps either merges nearby objects (two cars, a person beside a post) or fragments far vehicles. minPts too low turns noise into clusters; too high loses far pedestrians.
- **Practical design:** remove ground first; use range-dependent eps (grow with range or use expected angular footprint), or voxelise/adaptive density; use spatial index (k-d tree/voxel hash) to avoid O(n²); cap cluster size; replay determinism (stable ordering); in production, learned detectors often replace or complement clustering, but clustering remains useful for segmentation, debris, and non-learned safety monitors.
- **Edge cases:** low-reflectivity surfaces drop points and split objects; multi-return creates parallel ghost fragments; occlusion creates partial clusters; bridge/large connected objects need splitting heuristics.`,
    terms: ['dbscan', 'kd-tree', 'voxel-hashing', 'point-density', 'clustering'],
    refs: ['sklearn-dbscan', 'pcl-docs', 'lidar-review'],
    rubric: [['defines core/border/noise and density reachability and explains eps/minPts effects on merging vs fragmentation', 'connects fixed eps to range-dependent density, ground removal, spatial indexing, determinism, and evaluation by range/weather'], ['tunes eps only on near-field examples or ignores ground/noise', 'claims DBSCAN works with one global eps for all ranges without evidence']],
    tags: ['software', 'clustering', 'dbscan', 'geometry', 'cpp'],
    answerLayers: {
      thirtySeconds: 'DBSCAN connects core points that have minPts neighbours within eps, grows clusters through border points, and marks the rest noise. Fixed eps fights LiDAR’s range-dependent density—merging nearby objects near the car and fragmenting far ones—so remove ground, use range-adaptive/voxel density, index neighbourhoods, and evaluate per range.',
      threeMinutes: 'Explain core/border/noise, then the failure mode: angular resolution means spacing grows linearly with range, while near ground and vehicle surfaces are dense. Choosing eps at near range merges two cars; choosing it for far range merges everything near. Use range-dependent eps or density normalisation, remove ground, index with k-d tree/voxel grid, and test on stratified ranges including sparse/dark surfaces and multi-return fragmentation. Keep deterministic cluster ordering for downstream tracking.',
    },
    levelSignals: {
      mid: 'Defines DBSCAN and explains eps/minPts with an example.',
      senior: 'Diagnoses merging/fragmentation, implements range-adaptive clustering, and benchmarks complexity and determinism.',
      staff: 'Decides when clustering vs learned detection is appropriate for the safety case and sets evaluation gates across range and weather.',
    },
    followUps: ['How would you make eps a function of range without breaking connected components?', 'What safety risk arises if clusters are ordered nondeterministically between frames?'],
  },
  {
    id: 'sw-icp-ndt',
    family: 'software-geometry',
    step: 4,
    type: 'concept',
    level: 3,
    title: 'ICP vs NDT: how do you register two LiDAR scans and debug non-convergence?',
    problem: 'A scan-matching module locks onto a wall or diverges when the car turns; the engineer proposes “just run more ICP iterations”.',
    question: 'Compare point-to-point ICP, point-to-plane ICP, and NDT; describe their failure modes, diagnostics, and when each is appropriate.',
    answer: `All registration methods seek a rigid transform aligning a source scan to a target/reference by minimising a correspondence objective.
- **ICP (point-to-point):** find nearest neighbours, solve least-squares rigid transform (SVD/Umeyama), iterate. Simple but converges slowly on smooth walls and needs a good initial guess; symmetric nearest-neighbour bias and outliers hurt. **Point-to-plane** minimises distance to surface normals—faster/accuracy better on planar scenes but tile walls/ground can make motion along the plane unobservable and normals noisy.
- **NDT:** voxelise target, fit a Gaussian per voxel, and optimise the source-pose likelihood (Newton/LM). Smooths discrete correspondences and often tolerates coarser initial pose; sensitive to voxel size, poor Gaussians in sparse voxels, and can converge to local minima.
- **Failure modes:** wrong initial guess (motion prediction needed), geometry degeneracy (tunnel/corridor/empty plane—translation along the corridor unobservable), dynamic objects, weather noise, and too few/too many outliers. More iterations do not fix a bad objective or local minimum.
- **Debugging:** log per-iteration cost, correspondence residual histogram, inlier ratio, transform increment, Hessian/conditioning (degeneracy directions), and compare against ground truth/IMU/odometry; use robust kernels/RANSAC-style trimming, multi-resolution (coarse-to-fine), and reject scans when observability is poor.`,
    terms: ['icp', 'ndt', 'registration', 'calibration', 'observability'],
    refs: ['open3d', 'pcl-docs'],
    rubric: [['contrasts correspondences/objective of point-to-point ICP, point-to-plane, and NDT plus convergence behaviour', 'diagnoses initialisation, degeneracy, outliers, voxel/normal settings using residuals, inliers, and Hessian conditioning'], ['suggests more iterations without checking initial guess, cost decreasing, or degeneracy', 'claims ICP/NDT always converge to the global optimum']],
    tags: ['software', 'registration', 'icp', 'ndt', 'cpp'],
    answerLayers: {
      thirtySeconds: 'ICP alternates nearest-neighbour correspondences with least-squares pose updates; point-to-plane uses normals and is faster on planar scenes; NDT fits Gaussians per voxel and optimises likelihood. All need a good initial guess and can fail on outliers or degenerate geometry—diagnose with residual/cost trends, inlier ratios, and Hessian conditioning, not more iterations.',
      threeMinutes: 'Describe the objectives, then why failure is structural: a corridor or tunnel leaves along-axis translation unobservable, dynamic objects create wrong correspondences, and a poor initial guess lands in a local minimum. Debug by logging per-iteration cost, residuals, inlier ratio, and pose increment; check Hessian eigenvalues for degeneracy. Use robust weights, coarse-to-fine voxelisation, motion prediction, and gate/reject when observability is weak.',
    },
    levelSignals: {
      mid: 'Explains ICP iterations and NDT in outline.',
      senior: 'Implements robust/coarse-to-fine registration and diagnoses convergence with quantitative diagnostics.',
      staff: 'Designs multi-sensor localisation fallback and observability monitors, and defines acceptance tests across tunnels, ramps, and dynamic scenes.',
    },
    followUps: ['What does a near-zero smallest Hessian eigenvalue mean for a pose estimate?', 'How would you use IMU/odometry to reduce ICP local minima?'],
  },
  {
    id: 'sw-cpp-performance',
    family: 'software-geometry',
    step: 5,
    type: 'concept',
    level: 2,
    title: 'Why can structure-of-arrays and value semantics beat “clever” C++ in a LiDAR pipeline?',
    problem: 'A point-cloud preprocessing loop is 4× slower than expected; it passes clouds by value, uses a linked list of points, and allocates per point.',
    question: 'Explain cache locality, allocation, copies, padding, and measurement-driven optimisation for C++ point-cloud code.',
    answer: `Modern CPUs are memory-bound: a cache miss can cost ~100 ns, so layout matters more than instruction count. Use **structure-of-arrays (SoA)** or tightly packed point structs so coordinates/intensity/ring/time used together sit contiguously; avoid linked lists and per-point heap allocations (use contiguous buffers/arenas/reserve). Pass by const reference or move, return by value relying on RVO/move, and use \`std::span\`/views for zero-copy slices. Watch padding/alignment (e.g. float x,y,z,intensity plus uint32 fields) and 16-bit point formats on disk vs float32 in compute. Parallelise only after profiling: false sharing, thread overhead, and nondeterminism can hurt. Measure with a representative workload (build + preprocessing + transform) and report p50/p99, memory bandwidth, and cycles/point; use sanitizers and tests for UB/aliasing and numeric equivalence. Avoid premature micro-optimisation that breaks readability or MISRA/verification.`,
    terms: ['cache-locality', 'cpp-raii', 'zero-copy', 'profiling', 'preprocessing'],
    refs: ['cpp-core-guidelines', 'nanoflann'],
    rubric: [['explains cache locality/SoA, avoiding copies and per-point allocations, RAII/value semantics, and padding', 'proposes representative profiling and p99/memory measurement before and after optimisation with correctness checks'], ['optimises by guesswork or uses raw owning pointers/exceptions unsafely', 'ignores memory layout/copies and reports only average timing']],
    tags: ['software', 'cpp', 'performance', 'cache', 'zero-copy'],
    answerLayers: {
      thirtySeconds: 'Point-cloud code is usually memory-bound. Prefer contiguous SoA or packed structs, pass const references/views instead of copies, avoid per-point heap allocation, and reserve buffers. Measure p50/p99 and memory traffic on a realistic frame before optimising; keep correctness and resource ownership explicit with RAII.',
      threeMinutes: 'A linked list or vector-of-vectors scatters points across heap pages, causing cache misses and allocator overhead. SoA stores all x together, then y, etc., suiting vectorisation and coalesced access; a packed AoS is fine when all fields are consumed together. Avoid hidden copies at API boundaries using const&, move, span/views. Profile representative frames, check false sharing in parallel loops, and verify numeric equivalence with tests and sanitizers.',
    },
    levelSignals: {
      mid: 'Knows references vs copies, RAII, and basic cache-friendly layouts.',
      senior: 'Profiles bottleneck and memory traffic, refactors data layout/API ownership, and proves speedup with benchmarks and tests.',
      staff: 'Sets performance budgets and review standards for interfaces shared across teams, including deterministic real-time constraints.',
    },
    followUps: ['When would you keep 16-bit coordinates instead of float32, and what accuracy risk does that add?', 'How do you benchmark a preprocessing stage without network/filesystem noise?'],
  },

  // ── software-runtime ─────────────────────────────────────────────────────
  {
    id: 'rt-concurrency-zero-copy',
    family: 'software-runtime',
    step: 1,
    type: 'concept',
    level: 3,
    title: 'How do you hand a sensor buffer to perception with bounded latency and no hidden copies?',
    problem: 'A LiDAR receiver copies each UDP payload into a vector, then into a middleware message, then into a preprocessing buffer; p99 latency spikes and CPU is saturated.',
    question: 'Design the ownership, queuing, and synchronization model for a sensor-to-preprocess pipeline using zero-copy and bounded queues.',
    answer: `Use a **single-producer single-consumer (SPSC) ring buffer** of preallocated buffer descriptors; the receiver writes directly into a free buffer (or DMA/zero-copy receive), stamps a hardware/PTP timestamp, publishes the index with release semantics, and the consumer acquires it. Consumers return buffers to a free queue; if the free queue is empty, apply an explicit policy (drop oldest/newest, back-pressure) rather than blocking a real-time receive thread.
Key correctness points: memory ordering for the publish/acquire index (avoid naive \`volatile\`), cache-line separation of producer/consumer indices to prevent false sharing, buffer lifetime enforced by owner handles/RAII, and no allocations or locks on the hot path. If multiple consumers need the same frame (perception, logging, health), use reference-counted immutable buffers or explicit fan-out copies only where required (logging can be asynchronous and lossy). Measure end-to-end latency from sensor timestamp to stage entry, queue depth, and drop count; test under overload deterministically. `,
    terms: ['zero-copy', 'lock-free-queue', 'real-time-scheduling', 'latency-budget', 'ros2'],
    refs: ['cpp-core-guidelines', 'realtime-linux', 'ros2-docs'],
    rubric: [['proposes preallocated SPSC/owned buffers with explicit free-list/return path and a defined overload/drop policy', 'addresses memory ordering, false sharing, lifetime/RAII, fan-out to logging/health, and measures end-to-end latency/queue depth/drops'], ['uses mutex + unbounded queue or copies on the hot path', 'claims zero-copy without ownership/lifetime or overload policy']],
    tags: ['software', 'concurrency', 'zero-copy', 'real-time', 'cpp'],
    answerLayers: {
      thirtySeconds: 'Preallocate buffers, pass descriptors through a lock-free SPSC ring from the receive thread, and return them via a free list. Use release/acquire ordering, cache-line padding, and RAII ownership; define drop/back-pressure policy and measure p99 from sensor timestamp, not from message arrival.',
      threeMinutes: 'The hot path must avoid allocation, blocking locks, and copies. Receiver writes into a loaned buffer, stamps time, publishes index; consumer takes ownership, processes, and returns buffer. Separate producer/consumer indices by cache lines, and use atomics with correct memory order. For fan-out, use immutable ref-counted frames or a lossy logging tee. Under overload, drop deterministically and increment a health counter—do not block the driver. Validate with fault injection and latency histograms.',
    },
    levelSignals: {
      mid: 'Explains lock-free ring concepts and avoiding copies.',
      senior: 'Implements correct atomics/lifetime/overload policy and validates p99/drops under stress.',
      staff: 'Sets IPC/ownership contracts across middleware, drivers, and accelerators, with system-level latency budget and failure semantics.',
    },
    followUps: ['What happens if the logging consumer holds a buffer for 500 ms?', 'Why is memory_order_relaxed unsafe for the publish index?'],
  },
  {
    id: 'rt-scheduling',
    family: 'software-runtime',
    step: 2,
    type: 'concept',
    level: 3,
    title: 'Why is average CPU usage a poor real-time guarantee, and how do you bound jitter?',
    problem: 'A node reports 40% CPU but misses frame deadlines during logging bursts and thermal throttling.',
    question: 'Describe real-time scheduling on Linux/automotive SoCs: policies, priorities, affinity, priority inversion, and measurement of worst-case latency.',
    answer: `Real-time correctness depends on **worst-case response time and jitter**, not mean utilisation. Sources of tail latency: scheduler preemption latency, interrupts, page faults/allocation, kernel work, frequency scaling/thermal throttling, cache/memory-bandwidth contention, priority inversion, and shared accelerator queues.
Practices: lock pages/warm up allocations; pin latency-critical threads with explicit affinity; use SCHED_FIFO/deadline or a vendor RTOS/real-time core where certified; combine high-priority perception pipeline with isolated logging; use priority inheritance/ceiling mutexes or lock-free handoff; bound queue depths and memory budgets; isolate GPU/NPU work or reserve timeslices. Measure with ftrace/perf and end-to-end timestamps across stages under worst-case load, fault injection, and thermal soak, reporting p99.9/max and miss counts over long runs—not a 10-second average. In safety architectures, define what happens on a missed deadline (fail-safe/degraded, watchdog, redundant path).`,
    terms: ['real-time-scheduling', 'priority-inversion', 'latency-budget', 'profiling'],
    refs: ['realtime-linux', 'autosar-adaptive'],
    rubric: [['explains why mean CPU is insufficient and names sources of tail latency/jitter', 'proposes concrete isolation/priority/allocation measures and end-to-end worst-case measurement under stress/thermal/fault conditions'], ['reports average latency or assumes a faster CPU fixes jitter', 'ignores priority inversion, interrupts, memory bandwidth or deadline miss handling']],
    tags: ['software', 'real-time', 'scheduling', 'latency', 'systems'],
    answerLayers: {
      thirtySeconds: 'Deadlines are about worst-case latency and jitter, not average CPU. Interrupts, page faults, allocations, shared caches/accelerators, thermal throttling, and priority inversion create tails. Isolate and pin critical threads, preallocate/lock memory, bound queues, handle priority inversion, and measure p99.9/max under worst-case load and thermal soak.',
      threeMinutes: 'Explain the sources—scheduler/interrupt latency, page faults, frequency scaling, cache/bus contention, priority inversion, lock contention—and why logging can starve a perception task. Layer mitigations: preallocate and mlock, pin/isolate cores, use RT policies or certified RTOS cores, priority inheritance or lock-free handoff, bounded queues, GPU/NPU reservation, and watchdogs for missed deadlines. Measure end to end with traces and fault injection, not microbenchmarks alone.',
    },
    levelSignals: {
      mid: 'Understands priorities and that worst-case matters.',
      senior: 'Configures isolation/scheduling and builds stress/thermal tests with p99.9 evidence.',
      staff: 'Defines system timing architecture, deadline-miss semantics, and certification evidence across ECUs and suppliers.',
    },
    followUps: ['How would you detect priority inversion in production without a debugger?', 'Which is more dangerous: 20 ms p50 with 200 ms p99, or 40 ms p50 with 45 ms p99?'],
  },
  {
    id: 'rt-packet-driver',
    family: 'software-runtime',
    step: 3,
    type: 'concept',
    level: 3,
    title: 'What actually happens between LiDAR Ethernet packets and a timestamped scan in your process?',
    problem: 'Points arrive with jitter and occasional burst gaps; the application points at the middleware, while the NIC is dropping packets under interrupt load.',
    question: 'Describe the receive path (NIC → kernel → socket → parser → middleware), common failure modes, and debugging evidence.',
    answer: `Path: sensor sends UDP/TSN packets with hardware/PTP timestamps → NIC DMA to ring descriptors → interrupt or NAPI poll → kernel network stack/BPF → socket receive buffer → application recv loop → packet reassembly/scan DataFrame → middleware/pub-sub.
Failure modes: NIC ring/frame-size/offload mismatch; socket buffer overflow when polled too slowly; interrupt/moderation causing bursty latency; CPU affinity/cache contention; fragmented/missing or out-of-order packets; timestamp taken in user space instead of hardware/PTP; parser assuming one packet per scan or wrong endianness/version. TSN/QoS misconfiguration or PTP drift adds time errors.
Debug with drop counters (NIC, socket, application), packet capture with hardware timestamps, per-stage traces, sequence numbers and gaps, and replay of a recorded packet stream. Design batched receive with preallocated buffers, checksum/offload handling, sequence validation, and a clear drop/health path; validate p99 packet-to-scan latency and time sync under load.`,
    terms: ['zero-copy', 'real-time-scheduling', 'ptp', 'packet-reassembly', 'latency-budget'],
    refs: ['realtime-linux', 'ros2-docs', 'autoware'],
    rubric: [['traces NIC DMA/interrupt/NAPI, kernel socket buffers, app recv/reassembly, and timestamp origin', 'identifies concrete drop/jitter/timestamp causes and proposes counters, pcap, replay, and p99 validation'], ['blames only the middleware without checking NIC/socket counters or timestamps', 'ignores packet loss/reordering and hardware timestamping']],
    tags: ['software', 'drivers', 'networking', 'packets', 'latency'],
    answerLayers: {
      thirtySeconds: 'From NIC DMA through interrupts/NAPI, socket buffers, and your recv loop to reassembly and timestamping. Most “middleware latency” is socket buffer overflow, interrupt/moderation jitter, drops, or user-space timestamping. Check NIC/socket drop counters, capture with hardware timestamps, and replay packet logs to measure p99 and gaps.',
      threeMinutes: 'Walk the path and name rings/buffers. Then diagnose: compare NIC drop counters, socket drops, application sequence gaps, and timestamp accuracy against PTP. Use packet capture, per-stage tracing, and recorded-stream replay. Fix with adequate ring/socket sizes, batched preallocated receives, affinity and interrupt moderation tuning, checksum/offload correctness, and hardware timestamps propagated through the stack.',
    },
    levelSignals: {
      mid: 'Knows sockets/UDP and basic packet flow.',
      senior: 'Debugs with counters/tcpdump/replay and tunes receive path for p99.',
      staff: 'Specifies sensor network contracts, TSN/PTP architecture, and fleet-wide observability for packet loss and timing.',
    },
    followUps: ['How do you distinguish packet loss from parser rejection?', 'Why does running tcpdump sometimes make latency worse?'],
  },
  {
    id: 'rt-ros2-dds',
    family: 'software-runtime',
    step: 4,
    type: 'concept',
    level: 3,
    title: 'ROS 2/DDS in production: how do executors, QoS, and discovery cause field bugs?',
    problem: 'A new subscriber never receives LiDAR messages on the vehicle, though it works in the lab; another topic shows stale data after a sensor restart.',
    question: 'Explain ROS 2/DDS communication, QoS contracts, executor models, and how to debug discovery/latency/staleness problems.',
    answer: `ROS 2 uses DDS (via an RMW implementation) for discovery and publish/subscribe. DDS matches a reader and writer only if QoS are compatible (e.g. reliable writer vs best-effort reader may match, but a best-effort writer cannot satisfy a reliable reader; durability/transient-local, ownership, deadline, liveliness, and history affect behaviour).
- **Stale data:** durability/history can replay old samples; liveliness/deadline detect silent publishers; use sensor timestamp/staleness checks in the consumer rather than trusting arrival time.
- **Discovery failure:** mismatched ROS domain ID, DDS multicast blocked/VLAN isolation, incompatible QoS, wrong topic type/namespace, or resource limits. Check \`ros2 topic info --verbose\`, \`ros2 doctor\`, and RMW discovery settings.
- **Executors and real-time:** single-threaded executor serialises callbacks—slow logging blocks perception; multi-threaded executor needs callback groups to avoid races/priority issues; composition/intra-process communication and loaned messages cut copies but change lifetime rules. Use lifecycle nodes for deterministic startup/health, and avoid allocations/locks in real-time callbacks. Measure bridge/middleware latency separately from sensor and algorithm latency.`,
    terms: ['ros2', 'dds-qos', 'zero-copy', 'real-time-scheduling', 'autosar-adaptive'],
    refs: ['ros2-docs', 'dds-spec'],
    rubric: [['explains DDS discovery and QoS compatibility, including durability/liveliness/deadline and staleness handling', 'explains executor/callback-group effects on latency/lifetime and gives concrete debugging commands/evidence'], ['assumes ROS 2 topics are automatically reliable/real-time', 'ignores QoS mismatch, discovery isolation, or stale-sample checks']],
    tags: ['software', 'ros2', 'dds', 'middleware', 'diagnostics'],
    answerLayers: {
      thirtySeconds: 'ROS 2 runs on DDS: discovery plus matched QoS contracts. A reliable reader with a best-effort writer, blocked multicast, wrong domain ID, or transient-local history causes silent no-data or stale data. Executors serialise callbacks, so slow logging can break latency. Debug with ros2 topic info --verbose/doctor and timestamp-based staleness checks.',
      threeMinutes: 'Explain QoS axes—reliability, durability, history/depth, deadline, liveliness, ownership—and compatibility. Stale samples often come from transient-local durability replay or missed liveliness; use sensor timestamps and deadlines. Discovery issues come from VLAN/multicast, domains, types, resource limits. For performance, choose executor/threading and callback groups intentionally; consider intra-process zero-copy, and keep hot callbacks allocation-free. Always measure middleware latency separately.',
    },
    levelSignals: {
      mid: 'Knows topics/services/actions and basic QoS.',
      senior: 'Diagnoses QoS/discovery/executor issues and measures middleware latency and staleness.',
      staff: 'Chooses ROS 2 vs AUTOSAR Adaptive vs custom middleware per platform and defines integration/verification standards.',
    },
    followUps: ['Which QoS pair is incompatible and why?', 'When would intra-process zero-copy be unsafe with a multi-threaded executor?'],
  },
  {
    id: 'rt-autosar-adaptive',
    family: 'software-runtime',
    step: 5,
    type: 'concept',
    level: 3,
    title: 'What does AUTOSAR Adaptive change for a perception software engineer?',
    problem: 'A Classic AUTOSAR ECU cannot host the perception stack; the programme moves to a high-performance ECU running Adaptive AUTOSAR.',
    question: 'Explain Adaptive AUTOSAR architecture, ara::com services, execution/update management, and how it differs from ROS 2 and Classic AUTOSAR.',
    answer: `AUTOSAR Adaptive is a POSIX-based, service-oriented platform for high-performance ECUs: **adaptive applications** run as processes managed by **Execution Management**; **ara::com** provides service-oriented communication (binding to SOME/IP, DDS, or IPC); **Diagnostics**, **Persistency**, **Update & Configuration Management**, **State Management**, and **Platform Health Management** provide standardized lifecycle services.
Compared with Classic AUTOSAR (static OSEK tasks, signal-based CAN, fixed schedule), Adaptive supports dynamic service discovery, richer C++ applications, and OTA/update workflows—suited to perception/planning. Compared with ROS 2, it adds automotive process/lifecycle, security, diagnostics, and update governance but is heavier and less flexible for research.
Engineering implications: design service interfaces/versioning and timeouts; use ara::com event/field/method semantics and health supervision; separate machine/process lifecycle (startup, degraded, shutdown); integrate safe update rollback and logging; respect certified vs non-certified components and mixed-criticality partitioning. Know that the platform gives mechanisms, not a safety argument—application safety, timing, and fault handling still need evidence.`,
    terms: ['autosar-adaptive', 'dds-qos', 'ros2', 'ota-update', 'fail-operational'],
    refs: ['autosar-adaptive', 'dds-spec'],
    rubric: [['explains service-oriented architecture, Execution Management, ara::com, diagnostics/persistency/update/state/health roles', 'contrasts with Classic AUTOSAR and ROS 2 and notes safety/timing/update responsibilities still on the application'], ['treats Adaptive AUTOSAR as just a ROS replacement or ignores lifecycle/update/security', 'assumes using Adaptive makes the system safety-certified']],
    tags: ['software', 'autosar', 'adaptive', 'platform', 'systems'],
    answerLayers: {
      thirtySeconds: 'Adaptive AUTOSAR is a POSIX/service-oriented platform for high-performance ECUs: Execution Management runs adaptive applications, ara::com handles service communication, and standardized modules cover diagnostics, persistency, updates, state and health. It suits perception better than static Classic AUTOSAR and adds automotive lifecycle/update/security compared with ROS 2—but the application still owns its safety and timing argument.',
      threeMinutes: 'Describe the functional clusters and the shift from signal-based static tasks to services with discovery and lifecycle. Then cover engineering impact: versioned service interfaces, timeouts/health supervision, process/machine state transitions, OTA rollback, diagnostics and logging, and mixed-criticality deployment. Contrast with ROS 2 for prototyping and Classic for deep embedded control; explain that platform mechanisms do not replace HARA/SOTIF or timing analysis.',
    },
    levelSignals: {
      mid: 'Knows Adaptive is POSIX/service-oriented for high-performance ECUs.',
      senior: 'Designs service interfaces, lifecycle/health/update integration, and timing/fault handling on the platform.',
      staff: 'Partitions vehicle compute/software platforms across Classic, Adaptive, and custom stacks with safety, update, and supplier governance.',
    },
    followUps: ['When would you still keep a function on Classic AUTOSAR?', 'How do process restarts interact with sensor data ownership and safety state?'],
  },

  // ── software-assurance ───────────────────────────────────────────────────
  {
    id: 'qa-gpu-int8',
    family: 'software-assurance',
    step: 1,
    type: 'concept',
    level: 3,
    title: 'How do you profile a perception model on an automotive SoC and deploy INT8 without hiding regressions?',
    problem: 'A model meets latency on a desktop GPU but misses p99 on the vehicle SoC; INT8 halves latency but far-pedestrian recall drops 6 points.',
    question: 'Outline profiling on CPU/GPU/NPU, quantisation mechanics, and the validation gate for INT8 deployment.',
    answer: `**Profiling:** start end-to-end with timestamps per stage (preprocess, H2D/D2H, inference, postprocess/NMS, tracking) under representative load and thermal state. Use timeline traces and hardware counters to separate compute-bound vs memory-bandwidth-bound kernels; check launch overhead, synchronisation stalls, CPU preprocessing bottlenecks, shared DRAM contention, clock throttling, and other ECUs/processes. Report p50/p99/max and misses, not just mean.
**INT8:** quantise weights/activations with per-tensor or per-channel scales (symmetric/asymmetric) and calibrate on a representative dataset covering range, weather, reflectivity, and class imbalance. Post-training quantisation is quick but can hurt sensitive layers/outliers; quantisation-aware training (QAT) or mixed precision (FP16/INT8) may be needed. Verify operator support/fallbacks on the target compiler—unsupported ops may silently run on CPU or FP32.
**Gate:** compare INT8 vs baseline on stratified recall/precision (small/far/dark/occluded/weather), calibration (confidence/Ego-score), tracking ID switches, and latency across temperatures/load; require no unacceptable regression per critical slice, not just overall mAP. Keep a rollback path and shadow/canary evidence.`,
    terms: ['int8-quantisation', 'profiling', 'gpu-roofline', 'float16', 'mixed-precision', 'shadow-mode'],
    refs: ['cuda-guide', 'onnx-quant', 'tensorrt-guide'],
    rubric: [['profiles end-to-end stages with timeline/counters, memory bandwidth, contention/thermal, and p99 under load', 'explains calibration/QAT, per-channel scaling, operator fallback, and gates INT8 by stratified safety-critical slices plus latency'], ['reports only GPU kernel time or average FPS', 'ships INT8 based on overall mAP without calibration or per-range recall checks']],
    tags: ['software', 'gpu', 'int8', 'quantisation', 'profiling', 'mlops'],
    answerLayers: {
      thirtySeconds: 'Profile the whole pipeline with timestamps and hardware counters under load/thermal conditions; find memory-bound kernels, sync stalls, CPU preprocessing, and contention. INT8 quantises weights/activations with calibration or QAT and mixed precision. Gate it on stratified far/small/dark/weather recall, calibration, tracking, and p99 latency—not overall mAP alone.',
      threeMinutes: 'Instrument preprocess, transfers, inference, postprocess, and tracking; separate compute from DRAM bandwidth using traces/counters; check thermal and co-tenant contention. For INT8, explain scale/zero-point calibration, per-channel vs per-tensor, outliers, QAT fallback, and operator support/fallback risks on the SoC compiler. Validation compares critical slices and confidence calibration against FP baseline across temperature and load, with shadow/canary rollout and rollback.',
    },
    levelSignals: {
      mid: 'Knows profiling tools and INT8 basics.',
      senior: 'Finds bottlenecks with counters/traces and designs a stratified quantisation validation gate.',
      staff: 'Sets SoC performance budgets, deployment contracts, and regression/rollout policy across models and suppliers.',
    },
    followUps: ['Why can an unsupported op ruin your latency estimate even if accuracy is fine?', 'What data must be in an INT8 calibration set for night rain?'],
  },
  {
    id: 'qa-sil-hil-aspice',
    family: 'software-assurance',
    step: 2,
    type: 'concept',
    level: 3,
    title: 'SIL, HIL, and ASPICE: what evidence each gives—and what it misses',
    problem: 'A release passed thousands of SIL tests; on the vehicle, a timing-dependent bug causes dropped frames under combined radar and logging load.',
    question: 'Compare SIL/HIL test coverage and ASPICE process requirements, and design a verification strategy that would catch this class of bug.',
    answer: `**SIL** runs production-equivalent software on a host against simulated sensors/vehicle/environment: fast, parallel, great for functional regressions, edge-case replay, and fault injection—but host timing, OS scheduling, drivers, and hardware effects differ from the vehicle.
**HIL** runs real ECUs/compute hardware against a real-time plant/sensor simulator with electrical interfaces, network load, and timing: catches integration, timing, driver, and interface faults; limited by sensor/weather model fidelity and scenario coverage, and expensive to scale.
**ASPICE** assesses development process capability (requirements, architecture, implementation, testing, traceability, configuration, project management). A high ASPICE level shows process discipline and evidence traceability, not product correctness or safety by itself.
**Strategy:** layer tests—unit/property tests, SIL for scenario/regression scale and replay, HIL for hardware/timing/network/fault injection, vehicle/track for real physics/weather, and fleet/shadow for distribution. For the missed bug: add load/soak HIL+SIL tests combining sensor traffic, logging bursts, thermal throttling, and deadline monitoring; make timing/latency assertions part of the oracle; trace requirements to tests and defects; run on target software with production drivers/allocators.`,
    terms: ['sil', 'hil', 'aspice', 'regression-test', 'latency-budget', 'fault'],
    refs: ['dspace-hil', 'aspice', 'realtime-linux'],
    rubric: [['contrasts SIL (fast software/functional) vs HIL (real hardware/timing/interfaces) and ASPICE (process capability/traceability, not product proof)', 'designs layered verification including load/thermal/timing assertions, fault injection, requirement traceability, and real-vehicle/fleet validation'], ['claims SIL or HIL alone proves safety', 'treats ASPICE rating as proof of product quality or skips timing/load tests']],
    tags: ['software', 'sil', 'hil', 'aspice', 'validation', 'process'],
    answerLayers: {
      thirtySeconds: 'SIL runs production-equivalent software against simulation fast and broadly; HIL uses real ECUs and hardware with real-time simulation to catch interface/timing faults; ASPICE audits process capability and traceability. Neither SIL/HIL nor ASPICE alone proves product safety. Combine them with timing assertions, fault/load injection, vehicle and fleet evidence.',
      threeMinutes: 'Explain each layer’s fidelity and cost. The missed bug is a system-timing/load interaction: host SIL lacks true scheduling/drivers, and basic HIL may lack concurrent load/thermal conditions. Add load/soak tests with logging bursts, radar traffic, and thermal throttling, assert p99 deadlines, and trace requirements to tests/defects. Use ASPICE for repeatable lifecycle evidence while keeping technical validation independent.',
    },
    levelSignals: {
      mid: 'Defines SIL, HIL, and ASPICE at a high level.',
      senior: 'Designs layered test coverage with timing/fault-injection and traceable requirements.',
      staff: 'Owns verification strategy and assessment readiness across suppliers, balancing simulation scale, HIL investment, and field evidence.',
    },
    followUps: ['What realism does HIL still lack compared with proving-ground testing?', 'Name one artifact ASPICE expects that a startup often skips.'],
  },
  {
    id: 'qa-misra',
    family: 'software-assurance',
    step: 3,
    type: 'concept',
    level: 2,
    title: 'What does “MISRA compliant” actually mean, and how do you manage deviations?',
    problem: 'A supplier says their perception module is “MISRA compliant” but cannot state the MISRA version, rule set, tool, or deviation log.',
    question: 'Explain MISRA C++ purpose and scope, how compliance is demonstrated, and how deviations should be justified—including where MISRA stops.',
    answer: `MISRA C++ (e.g. MISRA C++:2008 / MISRA C++:2023) is a set of coding guidelines that restrict ambiguous, undefined, implementation-defined, or error-prone C++ constructs to reduce defects in critical systems. Compliance means: a stated guideline version/profile, a configured static-analysis tool (with rule mapping), documented enforcement in CI, a triage process, and a reviewed **deviation record** for permitted exceptions with rationale, scope, and compensating measures. It is not “zero warnings with some tool” or a safety certificate.
- **Scope:** it guides implementation; it cannot fix bad requirements, architecture, algorithm, timing, concurrency design, or tests. It rarely covers third-party/generated code in the same way (define boundary policy).
- **Practical management:** baseline existing violations, gate new/changed code, prioritise safety/security-relevant rules, track deviations to owners/expiry, and avoid blanket suppressions. Some rules (dynamic allocation, exceptions, RTTI) conflict with performance/ROS/STL patterns—decide and document a project profile with safety rationale.
- **Beyond MISRA:** AUTOSAR C++14 guidelines, CERT C++, CERT C++, or company standards may add rules; tool qualification and traceability (ASPICE) complete the process evidence.`,
    terms: ['misra', 'aspice', 'cpp-raii', 'sil', 'fault'],
    refs: ['misra-cpp', 'cpp-core-guidelines', 'aspice'],
    rubric: [['defines MISRA as versioned coding guidelines, requiring tool configuration, CI enforcement, and reviewed justification/deviation records', 'states its limits (no proof of safety/requirements/timing/architecture) and covers legacy/third-party/generated code policy'], ['claims compliance without version/tool/deviation evidence', 'treats MISRA as a complete safety case or silently suppresses all warnings']],
    tags: ['software', 'misra', 'cpp', 'safety', 'process'],
    answerLayers: {
      thirtySeconds: 'MISRA is a versioned set of C++ coding rules to avoid error-prone/undefined constructs. Real compliance means a defined profile, configured static analysis in CI, triage, and documented justified deviations—not a certificate or zero warnings. It cannot replace requirements, architecture, timing, or testing.',
      threeMinutes: 'Explain what rules cover (implicit conversions, pointer arithmetic, dynamic allocation, exceptions, concurrency pitfalls). Describe a workable process: baseline legacy, gate diffs, map rules to tool checkers, require rationale/scope/compensating controls for deviations, and define policy for third-party/generated code. Contrast MISRA with AUTOSAR C++ and CERT; tie to ASPICE traceability and safety evidence.',
    },
    levelSignals: {
      mid: 'Knows MISRA is a C++ coding standard.',
      senior: 'Sets up rule configuration, CI gating, triage, and deviation review with practical legacy handling.',
      staff: 'Defines coding/process standards and tool qualification strategy across suppliers, with risk-based deviation governance.',
    },
    followUps: ['How would you handle a widely used third-party library that violates many MISRA rules?', 'Give an example of a bug class MISRA cannot prevent.'],
  },
  {
    id: 'qa-standards-r171-iso8800',
    family: 'software-assurance',
    step: 4,
    type: 'review',
    level: 3,
    title: 'UN R171, ISO 8800, and the 2026 global ADS rules: what changes for a LiDAR software team?',
    problem: 'A programme plans a hands-off highway feature and an L3 traffic-jam feature for global markets; the team assumes “UN R157 covers everything”.',
    question: 'Map what UN R171 (DCAS), UN R157 (ALKS), ISO 8800 (AI safety), and the June 2026 UNECE global ADS rules each cover, and the engineering changes they imply.',
    answer: `These instruments are distinct and evolving—state version/date and cite official texts rather than memory.
- **UN R171 (DCAS):** harmonised regulation for driver control assistance systems (hands-on/off assistance with driver monitoring and system status); not an L3 eyes-off automated driving approval. Implies strong driver-monitoring, HMI/status, engagement/override, and data-recording requirements.
- **UN R157 (ALKS):** first binding L3 automated lane-keeping regulation; originally low-speed (≤60 km/h) with later extension to higher speeds; covers ODD, takeover request, MRM, driver availability, DSSAD, and safety requirements.
- **ISO 8800:2024:** road-vehicle AI safety guidance across the AI lifecycle—data management, model development/verification, operational monitoring, and safety argument integration with ISO 26262/21448. It is guidance, not a certification badge, and does not replace SOTIF.
- **June 2026 global ADS technical regulation (UNECE WP.29):** the emerging global technical regulation for automated driving systems, intended to harmonise requirements across markets (ODD, dynamic driving task, fallback/MRM, data recording, cybersecurity, software update, validation). Treat details as living; track the official UNECE text and national adoption dates.
Engineering implications: define the exact regulated function and jurisdiction; trace requirements to software/health/timing/logging evidence; build DSSAD/event data and cybersecurity/OTA governance; validate driver monitoring and handover for assisted features vs fail-operational/MRM for L3; ensure update/configuration management maintains the approved state.`,
    terms: ['un-r171', 'un-r157', 'iso-8800', 'ads-gtr-2026', 'dssad', 'iso-21434', 'ota-update'],
    refs: ['un-r171', 'un-r157', 'iso-8800', 'unece-ads'],
    standard: 'UN R171 / UN R157 / ISO 8800:2024 / UNECE WP.29 ADS GTR (status as of 2026)',
    rubric: [['distinguishes UN R171 (DCAS assistance), UN R157 (L3 ALKS), ISO 8800 (AI safety guidance), and the 2026 global ADS regulation, noting dates/versions and jurisdiction', 'derives concrete software evidence—ODD monitoring, MRM/fail-operational, driver monitoring/HMI, DSSAD, cybersecurity/OTA, lifecycle traceability—and avoids treating guidance as certification'], ['conflates UN R171 with L3 approval or claims UN R157 covers all markets/levels', 'treats ISO 8800 or a global GTR as a complete certification that replaces SOTIF/safety engineering']],
    tags: ['software', 'standards', 'regulation', 'safety', 'review'],
    answerLayers: {
      thirtySeconds: 'Different instruments: UN R171 regulates driver assistance (DCAS), UN R157 regulates L3 ALKS, ISO 8800 is AI-safety guidance across the lifecycle, and the UNECE global ADS regulation (advancing in 2026) aims at harmonised automated-driving requirements. A software team must map its exact function/jurisdiction to ODD, MRM, monitoring, DSSAD, security/OTA, and traceable evidence—not assume one regulation covers all.',
      threeMinutes: 'Table the four: scope, type (binding regulation vs guidance), and required evidence. Then walk implications for software: requirement traceability, health/latency monitoring, event recording/timestamping, cybersecurity management, update rollback, driver monitoring/HMI for assistance, fail-operational/MRM for L3, and post-market monitoring. Emphasise verifying current official text and national adoption because the global ADS GTR details and dates are evolving; ISO 8800 complements ISO 26262/21448 rather than replacing them.',
    },
    levelSignals: {
      mid: 'Knows the names and broad distinction between assistance and automated driving rules.',
      senior: 'Maps specific feature requirements to software evidence and standards, checking jurisdiction/version.',
      staff: 'Shapes market-entry strategy and engineering roadmap around regulatory change, audits, and lifecycle governance.',
    },
    followUps: ['Which regulation applies to a hands-off but driver-supervised highway feature?', 'What evidence would an assessor ask for under ISO 8800 that a mAP report lacks?'],
  },

  // ── engineering-leadership ───────────────────────────────────────────────
  {
    id: 'lead-conflict',
    family: 'engineering-leadership',
    step: 1,
    type: 'interview',
    level: 3,
    title: 'Two senior engineers disagree on a safety-critical design: how do you handle the conflict?',
    problem: 'One engineer wants a learned detector as the only forward obstacle path; another insists on a deterministic geometric fallback. The disagreement has become personal and is blocking the design review.',
    question: 'Describe a structured approach to resolving the conflict, including how you decide, document, and maintain trust.',
    answer: `Separate positions from interests: both want safety and schedule; one values learned-detection coverage, the other verifiability/determinism. Restate shared goals and decision criteria (safety case, ODD, latency, false-negative risk, validation evidence, schedule) before debating solutions.
Structure the decision: ask each to bring evidence—failure modes, measured performance across range/weather, architecture/latency, validation and residual-risk plan. Facilitate a design review with explicit options (learned-only, deterministic-only, diverse redundant fusion with arbitration/monitors) and score against criteria; identify what data/tests would falsify each position and run a time-boxed spike if cheap. As owner/tech lead, make the call if consensus fails, document rationale, dissent, and revisit triggers. Avoid “split the difference” compromises that create untested hybrid failure; prefer explicit, verifiable architecture (e.g. learned primary + deterministic/radar monitor and degraded mode).
Keep it respectful: critique ideas with evidence, no blame or public shaming, acknowledge valid concerns; follow up with the disagreeing engineer to explain the decision and give them meaningful ownership of the validation/monitor work. Escalate to broader architecture/safety review if safety authority or cross-team scope requires it.`,
    terms: ['psychological-safety', 'ownership', 'mentoring', 'fault', 'fail-operational'],
    refs: ['sre-postmortem', 'iso-21448'],
    rubric: [['separates interests from positions, establishes shared decision criteria and evidence, and evaluates explicit options including redundancy/monitoring', 'makes and documents a clear accountable decision with dissent, verification plan, revisit triggers, and preserves trust through follow-up/ownership'], ['avoids the decision or forces authority without criteria/evidence', 'personalises the disagreement or suppresses dissent without a documented rationale']],
    tags: ['leadership', 'behavioural', 'conflict', 'decision-making', 'safety'],
    answerLayers: {
      thirtySeconds: 'Name the shared goal, separate positions from interests, and agree criteria up front. Have both bring evidence on failure modes, performance, and verification; compare explicit architectures including monitored/redundant options. If consensus fails, decide, document rationale/dissent and revisit triggers, and give the disagreeing engineer real ownership of validation so trust and dissent survive.',
      threeMinutes: 'Use a concrete example: learned forward detector vs deterministic geometric path. Both care about safety; criteria are ODD recall, false negatives, latency, verifiability, schedule. Options include fusion with an independent monitor and defined degraded mode. Time-box a test to generate evidence. As the owner, decide transparently if needed, record the decision record and residual risks, and follow up individually—no public shaming, critique ideas with data, keep a channel to reopen on new evidence.',
    },
    levelSignals: {
      mid: 'Shows respectful listening and focuses on the shared goal.',
      senior: 'Facilitates evidence-based comparison, makes a documented decision, and keeps the team aligned.',
      staff: 'Prevents recurring conflict through architecture principles, decision records, and safety governance; coaches other leads.',
    },
    followUps: ['What would you do if the disagreeing engineer continues to undermine the decision?', 'When should a conflict be escalated rather than decided by the tech lead?'],
  },
  {
    id: 'lead-mentoring',
    family: 'engineering-leadership',
    step: 2,
    type: 'interview',
    level: 2,
    title: 'How do you mentor an engineer who ships fast but writes fragile C++?',
    problem: 'A promising engineer delivers features quickly but repeatedly leaves lifetime, bounds, and concurrency bugs—eroding team confidence and on-call sleep.',
    question: 'Describe how you diagnose the gap, build a development plan, and measure progress without micromanaging.',
    answer: `Start with observable evidence and a non-judgemental conversation: specific bugs/reviews, where the uncertainty is (C++ ownership, concurrency, testing, requirements), and what the engineer wants for growth. Agree on 2–3 concrete behaviours—e.g. RAII/span ownership, writing failing unit/property tests first, running ASan/TSan, smaller reviewable changes, asking for design review early.
Provide scaffolding: pair on one component, share a checklist/review rubric, assign a stretch task with defined success criteria, and give frequent specific feedback (short loop). Protect quality with team mechanisms—CI sanitizers, review standards, ownership boundaries—so the engineer is not singled out. Encourage them to teach a short session on a C++ pitfall, which consolidates learning.
Measure leading and lagging signals: review rework rate, escaped defects, test coverage of risky paths, design-review feedback, and their own confidence; revisit the plan and adjust. If performance remains below bar after fair support, address it directly and transparently with the manager. Avoid taking over code or dismissing them as “not a systems person”; diagnose whether it is skill, context, or unclear standards.`,
    terms: ['mentoring', 'ownership', 'cpp-raii', 'psychological-safety', 'cache-locality'],
    refs: ['cpp-core-guidelines', 'sre-postmortem'],
    rubric: [['uses specific evidence and a collaborative conversation to diagnose skill/context/standards, then sets concrete observable goals', 'pairs scaffolding (pairing, checklists, tests/sanitizers, incremental scope) with feedback loops and measures progress while protecting team quality'], ['labels the engineer or takes over their work', 'micromanages or relies on vague advice without success criteria/follow-up']],
    tags: ['leadership', 'behavioural', 'mentoring', 'cpp', 'growth'],
    answerLayers: {
      thirtySeconds: 'Diagnose with specific examples and a curious conversation: is it skill, context, or unclear standards? Agree two or three observable behaviours—ownership/RAII, tests and sanitizers, smaller changes. Pair, provide a checklist and early design review, give frequent feedback, and track review rework and escaped defects; adjust and involve their manager if the gap persists.',
      threeMinutes: 'Walk through diagnosis, goals, scaffolding, and measurement. Show psychological safety—no public labelling—while holding a clear bar. Use team mechanisms like CI sanitizers and review rubrics so quality is systemic, and have the engineer teach a C++ topic to consolidate learning. If progress stalls after fair support, document and escalate transparently rather than silently reassigning work.',
    },
    levelSignals: {
      mid: 'Gives concrete feedback and pairs on tasks.',
      senior: 'Builds a tailored plan with observable goals, scaffolds learning, and balances growth with delivery quality.',
      staff: 'Improves team-wide engineering standards and mentoring capability while managing performance fairly.',
    },
    followUps: ['How would you handle it if the engineer disputes the feedback?', 'Which team-level guardrails would you add regardless of this individual?'],
  },
  {
    id: 'lead-ownership',
    family: 'engineering-leadership',
    step: 3,
    type: 'interview',
    level: 3,
    title: 'What does end-to-end ownership look like when your component crosses team boundaries?',
    problem: 'Your preprocessing module depends on a sensor team’s timestamping and a platform team’s scheduler; a latency regression is blamed on “the other team” and falls between the cracks.',
    question: 'Describe how you would take ownership of the end-to-end problem, including scope, communication, trade-offs, and follow-through.',
    answer: `Own the outcome, not just your local code: define the user/safety need and measurable interface contracts (timestamp semantics, data format/versioning, latency budget, drop policy, health signals). Build a shared view of the pipeline with each dependency, instrument it, and reproduce the latency regression with data so the conversation is about evidence, not blame.
Take immediate action within your control (guardrails, monitoring, rollback, defensive handling) and simultaneously engage the other owners with a proposed fix, explicit asks, and trade-offs. If interface/priority conflict blocks progress, escalate early with options and a recommendation rather than waiting until a deadline; document decisions and follow through on action items with dates/owners.
Balance local optimisation against system targets—don’t mask a broken upstream timestamp by adding latency elsewhere. After resolution, update contracts/tests (e.g. integration test, SLO/alert, version checks), share the learning, and make sure ownership of the cross-team seam is explicit going forward.`,
    terms: ['ownership', 'zero-copy', 'latency-budget', 'ros2', 'sil'],
    refs: ['sre-postmortem', 'realtime-linux'],
    rubric: [['frames ownership around the outcome and measurable interface contracts/instrumentation rather than local code only', 'takes immediate bounded action, engages dependencies with evidence and explicit asks, escalates with options when blocked, and institutionalises the seam via tests/alerts/contracts'], ['blames another team or waits passively for them to fix it', 'optimises own module while hiding or papering over a cross-team defect']],
    tags: ['leadership', 'behavioural', 'ownership', 'systems', 'collaboration'],
    answerLayers: {
      thirtySeconds: 'Own the outcome: agree measurable interface contracts—timestamps, latency, format, drops, health—instrument the seam, reproduce with evidence, and fix what you control immediately. Engage the other owners with explicit asks and trade-offs, escalate early with options if blocked, and lock in the fix with integration tests/alerts and clear future ownership.',
      threeMinutes: 'Tell a concrete story: the regression crossed sensor timestamping and scheduler config. Build a joint timeline from logs, define contract requirements, implement local safeguards/rollback, propose the fix with evidence to both teams, and escalate with options when priority conflicts. Afterwards add a contract test and dashboard, update the interface spec, and assign joint ownership so the seam does not reopen. Show how you kept relationships productive under pressure.',
    },
    levelSignals: {
      mid: 'Takes responsibility for their part and communicates clearly.',
      senior: 'Drives cross-team resolution with contracts, data, and explicit escalation/follow-through.',
      staff: 'Defines end-to-end technical ownership structures and accountability across organisational boundaries.',
    },
    followUps: ['What do you do if the other team refuses the fix due to their own roadmap?', 'Which artifact would you create to prevent this ambiguity recurring?'],
  },
  {
    id: 'lead-incident',
    family: 'engineering-leadership',
    step: 4,
    type: 'incident',
    level: 4,
    title: 'Lead the postmortem: production AEB false positives spike after an OTA, and the room is looking for someone to blame.',
    problem: 'A staged OTA increased AEB false positives in rain; one engineer’s model change is an obvious target. Leadership wants an explanation by morning, and the team fears retribution.',
    question: 'Describe how you run the incident response and postmortem: containment, evidence, blameless accountability, corrective actions, and communication.',
    answer: `**Immediate response:** protect customers first—pause/roll back the OTA, define the affected population/feature state, engage safety/field/legal per playbook, preserve logs/artifacts, and communicate facts with a clear next update time. Separate the incident commander/scribe/technical leads so investigation is not blocked.
**Postmortem:** establish a shared factual timeline from telemetry, OTA metadata, model/calibration versions, weather/context, and test evidence; separate trigger (rain distribution/feature change?) from contributing process gaps (missing validation slice, shadow/canary criteria, metric coverage, review). Use blameless language—no “human error” stop; ask why the system allowed the change—while keeping accountability real: the engineer owns their change, leaders own gates/standards, and corrective actions have named owners and dates.
**Actions:** verify hypothesis with replay/experiments rather than blame; fix/rollback; add rain/night/activated-related regression slices, shadow/canary gates, monitoring/alerts comparing false-positive/AEB rates by condition, and update data-loop triggers. Record decision rationale and residual risk; brief leadership with impact, cause, evidence, actions, and timeline.
**Team:** publicly reinforce raising bad news, protect the engineer from scapegoating, and follow up on workload and psychological safety.`,
    terms: ['blameless-postmortem', 'psychological-safety', 'failure-analysis', 'ota-update', 'shadow-mode', 'data-loop'],
    refs: ['sre-postmortem', 'iso-21448', 'ghosts-2026'],
    rubric: [['puts containment/rollback and evidence preservation first, with clear roles, facts, and stakeholder communication', 'runs a blameless-but-accountable timeline separating trigger from systemic/process causes and assigns testable corrective actions with owners/dates and monitoring'], ['jumps to punishing the engineer or holds a meeting without data', 'writes vague “be more careful/add more tests” actions without ownership or verification']],
    tags: ['leadership', 'behavioural', 'incident', 'postmortem', 'safety'],
    answerLayers: {
      thirtySeconds: 'Contain first—pause or roll back the OTA, scope impact, preserve evidence, and communicate facts and next update time. Then reconstruct the timeline from telemetry and tests, distinguish trigger from process gaps, and use blameless language (no “human error” stop) while still assigning real ownership. Actions need owners, dates, and verification; protect the team from scapegoating.',
      threeMinutes: 'Describe roles and first 30 minutes, then investigation: OTA/model/calibration versions, rain slices, canary/shadow metrics, and replay experiments. Identify why the gate allowed a distribution-shift regression—missing rain/activated-washer slice, weak alerting—not just who changed the model. Define corrective actions (rollback, monitoring, test slices, rollout gates) with dates, verify recovery, brief leadership with facts and residual risk, and close the loop with the team and data-loop triggers.',
    },
    levelSignals: {
      mid: 'Focuses on facts and fixing the immediate problem.',
      senior: 'Leads structured incident response/postmortem with actionable, owned follow-ups and clear communication.',
      staff: 'Shapes incident culture and governance across teams; balances speed, regulatory duties, customer safety, and organisational learning.',
    },
    followUps: ['What do you say in the room when someone demands the engineer be disciplined?', 'Which monitoring signal would have caught this one day earlier?'],
  },
  // ── additional real-time production C++ cards ─────────────────────────────
  {
    id: 'rt-frame-overrun',
    family: 'software-runtime',
    step: 6,
    type: 'design',
    level: 3,
    title: 'Frames arrive every 100 ms and processing sometimes takes 130 ms—what happens next?',
    problem: 'A senior interview scenario: the LiDAR pipeline receives a frame every 100 ms, but preprocessing plus detection occasionally takes 130 ms. The team suggests adding threads or dropping frames.',
    question: 'Diagnose the system-level consequences and design an investigation and bounded-latency solution before choosing a fix.',
    answer: `A 100 ms period is 10 Hz. If average processing is below 100 ms but occasional frames take 130 ms, the pipeline is trying to exceed real-time capacity transiently. Consequences depend on queueing:
- **Unbounded queue:** every overrun adds latency that never recovers while overload recurs; downstream receives stale detections and latency grows. Safety output is based on an old scene.
- **Bounded queue:** need an explicit policy: drop newest (skip incoming while busy), drop oldest (always process newest, discard stale queued frame), or back-pressure upstream (may stall driver/drop packets/overflow sensor buffers).
- **Parallelism/GPU:** can help throughput, but only after profiling shows CPU compute is the bottleneck; synchronisation/copies can increase jitter.
**Investigation:** measure stage p50/p99/max and WCET; trace CPU/memory bandwidth, cache misses, allocator, lock contention, thread preemption/priority inversion, frequency/thermal throttling, GPU/accelerator queue contention, and logging bursts. Replay recorded frames deterministically and inject load. Determine frame arrival pattern, acceptable maximum frame age, downstream tolerance, and whether missed deadlines need degraded mode/alarm.
**Solution pattern:** define deadline/latency budget and freshness contract; bound queue and choose policy with counters; preallocate/pool, remove copies, avoid locks/allocations in hot path; prioritise/isolate threads and accelerators; optimise measured bottleneck; make worst-case path meet deadline under stress and thermal soak; ensure health monitoring reports deadline misses and downstream uses timestamps.`,
    terms: ['wcet', 'real-time-scheduling', 'backpressure', 'latency-budget', 'lock-free-queue', 'zero-copy'],
    refs: ['realtime-linux', 'cpp-core-guidelines', 'autoware'],
    rubric: [['explains queue growth/stale data, throughput-vs-latency, bounded queue policies, and downstream freshness tolerance', 'plans measurement of stage/WCET/p99, system bottlenecks, and stress/thermal verification before adding threads/GPU or dropping frames'], ['immediately adds threads, drops frames, or moves to GPU without profiling requirements', 'ignores stale data, queue policy, WCET, or downstream safety impact']],
    tags: ['software', 'real-time', 'wcet', 'latency', 'interview-scenario'],
    followUps: ['When is dropping frames the right engineering decision?', 'How would you detect queue latency growth in production before a safety event?'],
    answerLayers: {
      thirtySeconds: 'An occasional 130 ms burst against a 100 ms period makes a queue grow or forces a frame-drop decision. First measure stage p50/p99/max and WCET, find the bottleneck, and define acceptable frame age. Bound the queue with an explicit drop/back-pressure policy, remove copies/locks, and verify worst-case timing under load—only parallelise or use GPU after evidence.',
      threeMinutes: 'Walk through queue dynamics and the three policy families (drop newest, drop oldest, back-pressure) plus downstream freshness. Explain that average throughput can be below capacity while occasional overruns still destroy latency. Detail profiling dimensions—CPU, bandwidth, cache, allocators, contention, preemption, thermal—and replay/stress tests. Close with a candidate design: bounded queue + timestamp checks + health alarm + measured WCET, with a policy decision based on downstream tolerance.',
    },
    levelSignals: {
      mid: 'Identifies that a backup/queue can form and suggests measuring processing time.',
      senior: 'Diagnoses queue/staleness and policies, profiles end-to-end and WCET, and proposes a bounded design with verification.',
      staff: 'Defines the freshness/latency contract with downstream teams and a system-level overload/degraded-mode policy with fleet evidence.',
    },
  },
  {
    id: 'rt-wcet-determinism',
    family: 'software-runtime',
    step: 7,
    type: 'concept',
    level: 3,
    title: 'WCET and determinism: what must you prove beyond average latency?',
    problem: 'A function averages 12 ms on the bench and the team claims a 20 ms deadline is safe; in the vehicle it occasionally takes 45 ms.',
    question: 'Explain worst-case execution time (WCET), sources of variability, and how to design and measure deterministic real-time software.',
    answer: `**WCET** is an upper bound on execution time for a task under stated conditions; **BCET** is the best case. Average latency hides tails caused by input-dependent loops, cache misses, memory/page faults, allocator behaviour, interrupts, scheduler preemption, DVFS/thermal throttling, shared bus/DRAM/accelerator contention, and error paths.
- **Design:** bound loops/data sizes; avoid dynamic allocation and unbounded recursion; preallocate/pool; lock pages (mlock) and warm up caches/code; use fixed or bounded queues; set priorities/affinity/isolation and priority-inheritance or lock-free handoff; separate worst-case paths; bound logging/diagnostics; avoid hidden synchronisation in middleware/GPU copies.
- **Analysis/measurement:** static timing analysis is hard on modern SoCs with caches/out-of-order/GPU; use measurement-based WCET with stress, worst-case inputs, fault injection, thermal soak, and co-running load, tracking max/p99.9 and deadline misses. Treat concurrency/accelerator timing as part of the task.
- **Determinism:** same input/config should produce identical output ordering/values; remove reliance on unordered iteration, thread race timing, wall-clock, or nondeterministic reduction order. Test with TSan and replay.
In safety systems, missed deadlines need defined behavior (watchdog, degraded mode, safe fallback), not silent lateness.`,
    terms: ['wcet', 'real-time-scheduling', 'priority-inversion', 'cache-locality', 'backpressure'],
    refs: ['realtime-linux', 'cpp-core-guidelines'],
    rubric: [['defines WCET/BCET and explains variability sources (cache, allocation, scheduling, interrupts, contention, thermal)', 'proposes bounded implementation and measurement/stress/fault-injection to verify deadlines and deterministic behavior'], ['uses average latency as proof of meeting a deadline', 'ignores cache/allocation/scheduling/contention or nondeterministic output ordering']],
    tags: ['software', 'real-time', 'wcet', 'determinism', 'cpp'],
    followUps: ['Why is measured WCET on a development board not automatically trustworthy on the vehicle SoC?', 'How can logging increase worst-case latency without increasing average much?'],
    answerLayers: {
      thirtySeconds: 'WCET is an upper bound under stated conditions; averages hide tails from caches, allocation faults, preemption, interrupts, thermal throttling, and bus/accelerator contention. Bound data/loops, preallocate and lock memory, isolate priorities, avoid locks/allocations, and verify max latency with stress, fault injection, and thermal load—not a bench average. Define behavior for deadline misses.',
      threeMinutes: 'Explain sources of variable execution time on modern SoCs and why static analysis is insufficient for caches/GPU. Walk through bounded code/data, memory preallocation/mlock, priority/affinity and lock discipline, bounded queues/logging, deterministic ordering, and measurement methodology (worst-case input, co-running load, fault injection, p99.9/max/deadline misses). End with watchdog/degraded behavior on deadline miss.',
    },
    levelSignals: {
      mid: 'Knows WCET means worst case and average is insufficient.',
      senior: 'Designs bounded deterministic code and verifies max latency/WCET under realistic stress and contention.',
      staff: 'Sets WCET/deadline methodology and certification evidence across ECUs, accelerators, and suppliers, including deadline-miss semantics.',
    },
  },
  {
    id: 'rt-races-deadlocks',
    family: 'software-runtime',
    step: 8,
    type: 'concept',
    level: 3,
    title: 'Thread safety in perception: how do races, deadlocks, and lock contention show up in the field?',
    problem: 'A frame occasionally contains a half-updated pose, a node freezes under heavy logging, and CPU is busy while real-time threads miss deadlines. All tests pass in isolation.',
    question: 'Explain data races, deadlocks, priority inversion, and lock contention, with detection and design patterns for a LiDAR pipeline.',
    answer: `**Data race:** two threads access shared memory concurrently, at least one writes, without synchronisation. In C++ it is undefined behaviour—not just a wrong value—and can produce torn buffers, stale pointers, or impossible combinations. Use single-writer ownership, immutable snapshots, atomics with correct memory order, mutexes for compound invariants, or message passing with clear ownership. Do not rely on volatile or “it works on x86”.
**Deadlock:** threads wait circularly on locks (often lock ordering inversion or callbacks under lock). Prevent with a global lock order, no external calls while holding locks, timeouts/designated lock-free paths, and lock-free queues for hot handoff.
**Priority inversion:** high-priority real-time task waits on a lock held by a low-priority task preempted by medium-priority work. Bound it via priority inheritance/ceiling protocols or remove shared locks from the hot path.
**Contention/livelock:** even without deadlock, lock waiting adds jitter and CPU burn; false sharing and cache-line ping-pong degrade throughput. Measure wait time, context switches, CPU, and tails.
**Detection:** compile with ThreadSanitizer in tests, use deterministic stress with multiple producers/consumers, inspect lock graphs/stack traces (watchdog/abort on hang), replay recorded load, and use model checking/LB tests for lock-free rings. Keep critical sections tiny and allocation-free; prefer thread-confined data and bounded SPSC/MPSC queues.`,
    terms: ['race-condition', 'deadlock', 'priority-inversion', 'lock-free-queue', 'cache-locality'],
    refs: ['cpp-core-guidelines', 'realtime-linux'],
    rubric: [['defines data race/UB, deadlock, priority inversion, and contention with concrete LiDAR pipeline examples', 'gives detection methods (TSan, stress, lock traces) and design patterns (ownership, lock order, inheritance/lock-free hot path)'], ['relies on volatile or sleeps/timing to fix races', 'ignores priority inversion or lock contention jitter']],
    tags: ['software', 'concurrency', 'cpp', 'race-condition', 'deadlock'],
    followUps: ['Why does a data race have undefined behaviour even if the program seems to work?', 'How would you prove a shared pose snapshot is never torn during update?'],
    answerLayers: {
      thirtySeconds: 'A data race is unsynchronised concurrent access with a write—undefined behaviour in C++—so use ownership, immutable snapshots, correct atomics, or queues. Deadlocks come from circular lock waits; priority inversion occurs when a high-priority task waits on a low-priority lock. Detect with TSan, stress, and traces; keep locks out of hot paths and use bounded lock-free handoff.',
      threeMinutes: 'Define each hazard and show where it appears in perception: torn pose, callback freeze, real-time miss under logging. Discuss safe patterns—single-writer ownership, message passing, immutable snapshots, lock ordering, priority inheritance, tiny critical sections—plus detection with TSan, deterministic stress, watchdog stacks, and timing counters. Emphasise that volatile is not synchronisation and that timing-based fixes hide races.',
    },
    levelSignals: {
      mid: 'Knows mutexes and basic race/deadlock ideas.',
      senior: 'Designs ownership/memory-order-safe concurrency and detects hazards with sanitizers, stress, and timing diagnostics.',
      staff: 'Sets concurrency review rules and real-time architecture standards, including incident evidence and priority/lock governance across teams.',
    },
  },
  {
    id: 'rt-api-interfaces',
    family: 'software-runtime',
    step: 9,
    type: 'design',
    level: 3,
    title: 'How do you design the API between perception modules so failures stay contained?',
    problem: 'A preprocessing refactor silently changes timestamp units and breaks calibration, health, and planning; each module exposes raw internal structs and assumes callers behave.',
    question: 'Define module interfaces, ownership, error/health handling, and versioning/dependency inversion for a production LiDAR pipeline.',
    answer: `Treat module boundaries as explicit contracts: **inputs, outputs, invariants, units, frames, timestamps, ownership/lifetime, errors/health, and timing expectations**.
- **Data contracts:** typed units/frames (avoid raw doubles without unit/type safety), stable field semantics, versioned schemas; immutable point-cloud snapshots or explicit buffer ownership (who allocates/frees, thread safety, borrow/lifetime rules). Validate at boundaries (shape, ranges, finite values, timestamp ordering, frame id) rather than silently propagating bad data.
- **Dependency inversion:** high-level perception depends on abstractions (sensor source, scheduler/transport, clock, config/calibration provider) so tests can inject deterministic fakes; keep vendor/hardware-specific code behind adapters. Avoid global singletons and cross-module hidden state.
- **Failure contract:** each call/stream reports status/health/error codes or Result, with explicit degraded behavior and timeout/deadline semantics; no exceptions across real-time/C boundaries; distinguish recoverable vs fatal. A module must not crash the process on malformed input or silently return plausible zeros.
- **Timing/ownership:** document whether a call is synchronous/asynchronous, blocking, allocation-free, and thread-safe; who owns shared memory; what happens on overload/drop.
- **Testability/versioning:** interface tests, contract tests at boundaries, ABI/schema versioning, deterministic replay; change review includes downstream safety impact. Logging/tracing hooks should not force payload copies or change timing.
A good interface makes invalid states hard to represent and makes failures observable and local.`,
    terms: ['interface-contract', 'cpp-raii', 'zero-copy', 'fault', 'degraded-mode'],
    refs: ['cpp-core-guidelines', 'autosar-adaptive', 'ros2-docs'],
    rubric: [['specifies contracts for units/frames/timestamps, ownership/lifetime, errors/health, timing and thread-safety', 'uses dependency inversion, boundary validation, versioning/contract tests, and keeps failures observable and contained'], ['exposes raw shared mutable structs with implicit conventions and no error/health contract', 'uses cross-boundary exceptions/global state or treats valid inputs as an unstated caller responsibility']],
    tags: ['software', 'architecture', 'api', 'interfaces', 'cpp'],
    followUps: ['How would you make it impossible to pass metres where millimetres are expected?', 'Where should timestamp validation live, and why?'],
    answerLayers: {
      thirtySeconds: 'Make each module boundary an explicit contract: typed units/frames, timestamp semantics, buffer ownership/lifetime, thread/timing guarantees, and errors/health. Validate inputs, use dependency inversion and versioned schemas, and keep hardware/vendor details behind adapters. Failures should be observable and contained rather than silent corrupt data.',
      threeMinutes: 'Walk through data, ownership, error, timing, and versioning clauses of a module interface. Explain immutable snapshots or ownership transfer, boundary validation (finite coordinates, timestamps), Result/health codes, no exceptions over C/real-time boundaries, and test seams via injected clock/sensor/transport. Discuss contract tests, ABI/schema versioning, and change review across calibration/planning consumers.',
    },
    levelSignals: {
      mid: 'Defines inputs/outputs and basic error handling.',
      senior: 'Specifies ownership, units/frames, timing/thread-safety, errors and dependency inversion with boundary/contract tests.',
      staff: 'Governs interfaces and versioning across teams/suppliers, making safety/ownership/timing contracts enforceable and reviewable.',
    },
  },
  {
    id: 'rt-fault-containment',
    family: 'software-runtime',
    step: 10,
    type: 'design',
    level: 3,
    title: 'Fault tolerance in a perception node: contain, degrade, recover, and prove it',
    problem: 'A malformed packet or unexpected model input crashes the whole perception process, or a hung worker silently stops producing objects while the rest of the vehicle assumes perception is healthy.',
    question: 'Design fault detection, containment, graceful degradation, recovery, and validation for a production LiDAR perception module.',
    answer: `Fault tolerance is a layered system property, not just try/catch:
- **Detect:** per-stage watchdogs/heartbeats (with deadlines and liveness), input/schema validation, resource monitors (memory/temperature/queue depth), output sanity/consistency, and sensor-health signals. Distinguish transient errors from persistent degradation/faults; record DTCs and diagnostic context.
- **Contain:** partition processes/threads so a module crash or runaway cannot take down unrelated critical functions (process isolation, supervision/restart, bounded memory pools, no unbounded logging); validate untrusted input before indexing; fail safely on out-of-range pointers/shapes. Avoid silent catch-all that returns plausible but wrong data.
- **Degrade:** define safe state/output per failure: mark affected data unavailable/invalid, lower confidence, switch to redundant/diverse sensor, request driver takeover or enter MRM/ODD restriction per safety concept. Never publish “normal empty scene” when a sensor is missing without health status.
- **Recover:** bounded, supervised restart/reset with backoff; restore calibration/config/version checks; warm up and revalidate health before restoring full function; avoid restart loops; persist fault history/diagnostics.
- **Validate:** fault injection (killed worker, corrupted packet, stalled GPU, clock jump, blocked sensor, memory pressure), stress/soak, SIL/HIL tests with measurable detection/recovery time, false-alarm rate, and degraded-mode behavior; demonstrate no single fault removes required functionality beyond the safety time budget.
State assumptions and timing budgets; recovery must itself be tested for race conditions and safe state.`,
    terms: ['fault', 'degraded-mode', 'fail-operational', 'fdiir', 'wcet', 'sil'],
    refs: ['iso-26262', 'iso-21448', 'fdiir', 'dspace-hil'],
    rubric: [['covers detection (watchdogs/validation/health), containment (isolation/bounds), degradation (invalid/health/redundancy/MRM) and bounded recovery', 'specifies fault injection and SIL/HIL evidence with detection/recovery latency and no silent “empty scene” on failure'], ['uses catch-all exceptions or restarts without health/validation', 'ignores downstream safe state, DTCs, or recovery-loop/race risks']],
    tags: ['software', 'reliability', 'fault-tolerance', 'degraded-mode', 'safety'],
    followUps: ['Why is returning an empty object list on a failed sensor dangerous?', 'What tests would prove a restart does not restore unhealthy state as healthy?'],
    answerLayers: {
      thirtySeconds: 'Fault tolerance needs detection (watchdogs, schema/range validation, resource/health monitors), containment (process isolation, bounded pools, no silent catch-alls), defined degradation (health/unavailable/redundancy/MRM) and bounded supervised recovery with revalidation. Prove it with fault injection, SIL/HIL, and measured detection/recovery times.',
      threeMinutes: 'Walk through detect→contain→degrade→recover→validate. Explain that a crash or hang must not take down unrelated critical functions, malformed input must not corrupt memory, and a failed module must not publish a normal empty scene. Discuss restart backoff, version/calibration checks, DTC/diagnostic history, and test matrix (stalled GPU, clock jump, blocked sensor, corrupted packet) with accepted timing/latency and safety state.',
    },
    levelSignals: {
      mid: 'Adds error handling and a restart to failed modules.',
      senior: 'Designs layered detection/containment/degradation/recovery with bounded timing and fault-injection tests.',
      staff: 'Defines system safety/degraded-mode architecture and evidence expectations across teams and suppliers, including residual-risk acceptance.',
    },
  },

];

export const softwareCards = seeds.map((seed) => c(seed));
