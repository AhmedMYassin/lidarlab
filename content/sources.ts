import type { Resource, Source } from '../src/types';

/**
 * Bibliography. Cards and labs cite these by ID through `refs`; the content
 * index resolves each ID to a Resource. URLs are stable landing pages or PDFs.
 */
export const sources: Source[] = [
  { id: 'lidar-review', kind: 'paper', label: 'Li et al., “LiDAR for Autonomous Driving: The Principles, Challenges, and Trends” (arXiv 2020)', url: 'https://arxiv.org/abs/2004.08467' },
  { id: 'spie-concepts', kind: 'paper', label: '“Technical concepts of automotive LiDAR sensors: a review” (Optical Engineering, 2023)', url: 'https://www.spiedigitallibrary.org/journals/optical-engineering/volume-62/issue-3/031213/Technical-concepts-of-automotive-LiDAR-sensors-a-review/10.1117/1.OE.62.3.031213.full' },
  { id: 'ieice-dtof', kind: 'paper', label: '“Direct Time-of-Flight LiDAR SoCs” tutorial (IEICE Transactions, 2022)', url: 'https://globals.ieice.org/en_transactions/electronics/10.1587/transele.2021CTI0002/_pdf' },
  { id: 'spad-sipm-review', kind: 'paper', label: '“SPADs and SiPMs Arrays for LiDAR” (Sensors, 2021)', url: 'https://www.mdpi.com/1424-8220/21/11/3839' },
  { id: 'siphotonics-lidar', kind: 'paper', label: '“Silicon Photonics for LiDAR” (Applied Sciences, 2019)', url: 'https://www.mdpi.com/2076-3417/9/20/4225' },
  { id: 'iec-60825', kind: 'standard', label: 'IEC 60825-1:2014 — Safety of laser products, Part 1', url: 'https://webstore.iec.ch/en/publication/27310' },
  { id: 'nchrp-748', kind: 'article', label: 'NCHRP Report 748, Appendix A — LiDAR performance and retroreflector effects', url: 'https://ncalm.cive.uh.edu/sites/ncalm.cive.uh.edu/files/files/publications/reports/nchrp_rpt_748.pdf' },
  { id: 'ghosts-2026', kind: 'paper', label: '“Ghosts in the Point Clouds: De-glaring LiDAR in the Transient” (CVPR 2026)', url: 'https://openaccess.thecvf.com/content/CVPR2026/papers/Gump_Ghosts_in_the_Point_Clouds_De-glaring_LiDAR_in_the_Transient_CVPR_2026_paper.pdf' },
  { id: 'crosstalk-spie', kind: 'paper', label: '“Multi-LiDAR crosstalk mitigation” (SPIE, 2018)', url: 'https://www.wermutstropfen.de/spie18_diehm_hammer_hebel_arens.pdf' },
  { id: 'udf-denoising', kind: 'paper', label: '“Unified Denoising Framework for Reflective Targets in LiDAR” (Applied Sciences, 2025)', url: 'https://www.mdpi.com/2076-3417/15/7/3904' },
  { id: 'ground-survey', kind: 'paper', label: '“Ground Segmentation for LiDAR Point Clouds: A Survey” (Sensors, 2023)', url: 'https://www.mdpi.com/1424-8220/23/2/601' },
  { id: 'seg-experiments', kind: 'paper', label: '“Experimental Study of State-of-the-Art LiDAR Segmentation Models” (arXiv 2025)', url: 'https://arxiv.org/html/2502.12860v1' },
  { id: 'detection-survey', kind: 'paper', label: '“3D Object Detection across Modalities: A Survey” (Sensors, 2025)', url: 'https://www.mdpi.com/1424-8220/25/17/5264' },
  { id: 'bevfusion', kind: 'paper', label: 'Liu et al., “BEVFusion: Multi-Task Multi-Sensor Fusion with Unified Bird’s-Eye View Representation” (NeurIPS 2022)', url: 'https://proceedings.neurips.cc/paper_files/paper/2022/file/43d2b7fbee8431f7cef0d0afed51c691-Paper-Conference.pdf' },
  { id: 'transfusion', kind: 'paper', label: 'Bai et al., “TransFusion: Robust LiDAR-Camera Fusion for 3D Object Detection with Transformers” (CVPR 2022)', url: 'https://openaccess.thecvf.com/content/CVPR2022/papers/Bai_TransFusion_Robust_LiDAR-Camera_Fusion_for_3D_Object_Detection_With_Transformers_CVPR_2022_paper.pdf' },
  { id: 'dsvt', kind: 'paper', label: 'Wang et al., “DSVT: Dynamic Sparse Voxel Transformer with Rotated Sets” (CVPR 2023)', url: 'https://openaccess.thecvf.com/content/CVPR2023/papers/Wang_DSVT_Dynamic_Sparse_Voxel_Transformer_With_Rotated_Sets_CVPR_2023_paper.pdf' },
  { id: 'lane-2018', kind: 'paper', label: '“Real-Time Road Lane Detection Using LiDAR” (Electronics, 2018)', url: 'https://www.mdpi.com/2079-9292/7/11/276' },
  { id: 'intensity-norm', kind: 'paper', label: '“Generalized Intensity Normalization for Lane Marking Detection” (Remote Sensing, 2022)', url: 'https://www.mdpi.com/2072-4292/14/17/4393' },
  { id: 'targetless-calib-survey', kind: 'paper', label: '“Automatic Targetless LiDAR–Camera Calibration: A Survey” (Artificial Intelligence Review, 2022)', url: 'https://link.springer.com/article/10.1007/s10462-022-10317-y' },
  { id: 'calib-survey-2024', kind: 'paper', label: '“LiDAR–Camera Calibration: A Survey” (IEEE T-ITS, 2024)', url: 'https://dl.acm.org/doi/10.1109/TITS.2024.3419758' },
  { id: 'cal-or-no-cal', kind: 'paper', label: '“Cal or No Cal? A Benchmark for LiDAR–Camera Misalignment Detection” (arXiv 2025)', url: 'https://arxiv.org/abs/2504.01040' },
  { id: 'multilica', kind: 'paper', label: '“Multi-LiCa: Multi-LiDAR Calibration” (IEEE, 2024)', url: 'https://ieeexplore.ieee.org/document/10705773' },
  { id: 'phm-failure', kind: 'paper', label: '“Failure Mode Investigation for LiDAR Health Monitoring” (PHM Society, 2023)', url: 'http://papers.phmsociety.org/index.php/phmconf/article/download/3526/phmc_23_3526' },
  { id: 'fdiir', kind: 'paper', label: '“Fault Detection, Isolation, Identification and Recovery for Automotive Perception Sensors” (Sensors, 2020)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7374415/' },
  { id: 'innoviz-l3', kind: 'article', label: '“Designing a Level 3 LiDAR for Highway Driving” (Innoviz white paper, 2022)', url: 'https://innoviz.tech/wp-content/uploads/Designing-a-Level-3-LiDAR-for-Highway-Driving_3Jan22.pdf' },
  { id: 'iso-26262', kind: 'standard', label: 'ISO 26262 — Road vehicles: Functional safety', url: 'https://www.iso.org/standard/68383.html' },
  { id: 'iso-21448', kind: 'standard', label: 'ISO 21448 — Road vehicles: Safety of the intended functionality (SOTIF)', url: 'https://www.iso.org/standard/77432.html' },
  { id: 'sae-j3016', kind: 'standard', label: 'SAE J3016 — Taxonomy and Definitions for Terms Related to Driving Automation Systems', url: 'https://www.sae.org/standards/content/j3016_202104/' },
  { id: 'un-r157', kind: 'standard', label: 'UN Regulation No. 157 — Automated Lane Keeping Systems (ALKS)', url: 'https://unece.org/transport/vehicle-regulations/un-regulation-no-157' },
  { id: 'nuscenes', kind: 'dataset', label: 'Caesar et al., “nuScenes: A Multimodal Dataset for Autonomous Driving” (2020)', url: 'https://arxiv.org/abs/1903.11027' },
  { id: 'kitti', kind: 'dataset', label: 'Geiger et al., “Vision Meets Robotics: The KITTI Dataset” (2013)', url: 'https://arxiv.org/abs/1312.1064' },
  { id: 'waymo', kind: 'dataset', label: 'Sun et al., “Scalability in Perception for Autonomous Driving: Waymo Open Dataset” (2020)', url: 'https://arxiv.org/abs/1912.04838' },
  { id: 'argoverse2', kind: 'dataset', label: 'Wilson et al., “Argoverse 2: Next Generation Datasets for Self-Driving Perception and Forecasting” (2023)', url: 'https://arxiv.org/abs/2301.00493' },
  { id: 'pointpillars', kind: 'paper', label: 'Lang et al., “PointPillars: Fast Encoders for Object Detection from Point Clouds” (CVPR 2019)', url: 'https://arxiv.org/abs/1812.05784' },
  { id: 'second', kind: 'paper', label: 'Yan et al., “SECOND: Sparsely Embedded Convolutional Detection” (Sensors, 2018)', url: 'https://www.mdpi.com/1424-8220/18/10/3337' },
  { id: 'pointnet', kind: 'paper', label: 'Qi et al., “PointNet: Deep Learning on Point Sets for 3D Classification and Segmentation” (CVPR 2017)', url: 'https://arxiv.org/abs/1612.00593' },
  { id: 'pointnetpp', kind: 'paper', label: 'Qi et al., “PointNet++: Deep Hierarchical Feature Learning on Point Sets in a Metric Space” (NeurIPS 2017)', url: 'https://arxiv.org/abs/1706.02413' },
  { id: 'voxelnet', kind: 'paper', label: 'Zhou and Tuzel, “VoxelNet: End-to-End Learning for Point Cloud Based 3D Object Detection” (CVPR 2018)', url: 'https://arxiv.org/abs/1711.06396' },
  { id: 'pvrcnn', kind: 'paper', label: 'Shi et al., “PV-RCNN: Point-Voxel Feature Set Abstraction for 3D Object Detection” (CVPR 2020)', url: 'https://arxiv.org/abs/1912.13192' },
  { id: 'centerpoint', kind: 'paper', label: 'Yin et al., “Center-based 3D Object Detection and Tracking” (CVPR 2021)', url: 'https://arxiv.org/abs/2006.11275' },
  { id: 'voxelnext', kind: 'paper', label: 'Chen et al., “VoxelNeXt: Fully Sparse VoxelNet for 3D Object Detection and Tracking” (CVPR 2023)', url: 'https://arxiv.org/abs/2303.11330' },
  { id: 'rangenet', kind: 'paper', label: 'Milioto et al., “RangeNet++: Fast and Accurate LiDAR Semantic Segmentation” (IROS 2019)', url: 'https://arxiv.org/abs/1811.07175' },
  { id: 'salsanext', kind: 'paper', label: 'Cortinhal et al., “SalsaNext: Fast, Uncertainty-Aware Semantic Segmentation of LiDAR Point Clouds” (2020)', url: 'https://arxiv.org/abs/1909.09447' },
  { id: 'cylinder3d', kind: 'paper', label: 'Zhu et al., “Cylindrical and Asymmetrical 3D Convolution Networks for LiDAR Segmentation” (CVPR 2021)', url: 'https://arxiv.org/abs/2011.10033' },
  { id: 'spvnas', kind: 'paper', label: 'Tang et al., “Searching Efficient 3D Architectures with Sparse Point-Voxel Convolution” (ECCV 2020)', url: 'https://arxiv.org/abs/2008.10588' },
  { id: 'ab3dmot', kind: 'paper', label: 'Weng et al., “AB3DMOT: A Baseline for 3D Multi-Object Tracking and New Evaluation Metrics” (2020)', url: 'https://arxiv.org/abs/2008.08056' },
  { id: 'patchworkpp', kind: 'paper', label: 'Lee et al., “Patchwork++: Fast and Robust Ground Segmentation Solving Partial Under-Segmentation” (IROS 2022)', url: 'https://arxiv.org/abs/2207.11919' },
  { id: 'calibnet', kind: 'paper', label: 'Iyer et al., “CalibNet: Geometrically Supervised Extrinsic Calibration using 3D Spatial Transformer Networks” (IROS 2018)', url: 'https://arxiv.org/abs/1803.08181' },
  { id: 'lccnet', kind: 'paper', label: 'Lv et al., “LCCNet: LiDAR and Camera Self-Calibration using Cost Volume Network” (CVPR 2021)', url: 'https://arxiv.org/abs/2012.13901' },
  { id: 'deepi2p', kind: 'paper', label: 'Li et al., “DeepI2P: Image-to-Point Cloud Registration via Deep Classification” (CVPR 2021)', url: 'https://arxiv.org/abs/2012.03195' },
  { id: 'open3d', kind: 'docs', label: 'Open3D documentation — point cloud processing and registration', url: 'https://www.open3d.org/docs/latest/' },
  { id: 'autoware', kind: 'docs', label: 'Autoware documentation — LiDAR perception and sensor calibration', url: 'https://autoware.org/' },
  { id: 'apollo', kind: 'docs', label: 'Apollo documentation — perception and sensor calibration', url: 'https://apollo.auto/' },
  { id: 'ros2-docs', kind: 'docs', label: 'ROS 2 Documentation — executors, QoS, composition and real-time design', url: 'https://docs.ros.org/en/jazzy/' },
  { id: 'dds-spec', kind: 'standard', label: 'OMG Data Distribution Service (DDS) specification', url: 'https://www.omg.org/spec/DDS/' },
  { id: 'autosar-adaptive', kind: 'standard', label: 'AUTOSAR Adaptive Platform — specifications and architecture', url: 'https://www.autosar.org/standards/adaptive-platform/' },
  { id: 'misra-cpp', kind: 'standard', label: 'MISRA C++ — guidelines for the use of C++ in critical systems', url: 'https://misra.org.uk/' },
  { id: 'aspice', kind: 'standard', label: 'Automotive SPICE (ASPICE) — process assessment model', url: 'https://www.vda.de/en/topics/automotive-industry/digitalization/automotive-spice' },
  { id: 'dspace-hil', kind: 'docs', label: 'dSPACE — hardware-in-the-loop (HIL) simulation for automotive testing', url: 'https://www.dspace.com/en/pub/home/applicationfields/automotive/test-automation/hil-simulation.cfm' },
  { id: 'cuda-guide', kind: 'docs', label: 'NVIDIA CUDA C++ Best Practices Guide — profiling, memory and occupancy', url: 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/' },
  { id: 'onnx-quant', kind: 'docs', label: 'ONNX Runtime — quantisation concepts and INT8 deployment', url: 'https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html' },
  { id: 'tensorrt-guide', kind: 'docs', label: 'NVIDIA TensorRT Developer Guide — INT8 calibration and engine optimisation', url: 'https://docs.nvidia.com/deeplearning/tensorrt/developer-guide/' },
  { id: 'pcl-docs', kind: 'docs', label: 'Point Cloud Library (PCL) documentation — k-d tree, octree, ICP and NDT', url: 'https://pointclouds.org/documentation/' },
  { id: 'nanoflann', kind: 'docs', label: 'nanoflann — header-only C++ k-d tree library for point clouds', url: 'https://github.com/jlblancoc/nanoflann' },
  { id: 'sklearn-dbscan', kind: 'docs', label: 'scikit-learn — DBSCAN clustering algorithm and parameter notes', url: 'https://scikit-learn.org/stable/modules/clustering.html#dbscan' },
  { id: 'cpp-core-guidelines', kind: 'docs', label: 'C++ Core Guidelines — resource management, concurrency and performance', url: 'https://isocpp.github.io/CppCoreGuidelines/' },
  { id: 'realtime-linux', kind: 'docs', label: 'Linux Foundation Real-Time Linux wiki — PREEMPT_RT and latency tuning', url: 'https://wiki.linuxfoundation.org/realtime/start' },
  { id: 'un-r171', kind: 'standard', label: 'UN Regulation No. 171 — Driver Control Assistance Systems (DCAS)', url: 'https://unece.org/transport/vehicle-regulations/un-regulation-no-171' },
  { id: 'iso-21434', kind: 'standard', label: 'ISO/SAE 21434 — Road vehicles: Cybersecurity engineering', url: 'https://www.iso.org/standard/70918.html' },
  { id: 'iso-8800', kind: 'standard', label: 'ISO 8800:2024 — Road vehicles: Safety and artificial intelligence', url: 'https://www.iso.org/standard/83303.html' },
  { id: 'unece-ads', kind: 'standard', label: 'UNECE Global Forum WP.29 — automated driving systems and global technical regulations', url: 'https://unece.org/transport/automated-driving' },
  { id: 'sre-postmortem', kind: 'docs', label: 'Google SRE Book — Postmortem Culture: Learning from Failure', url: 'https://sre.google/sre-book/postmortem-culture/' },
];

export const sourcesById = new Map(sources.map((source) => [source.id, source]));

export function resolveRefs(ids: string[] | undefined): Resource[] {
  if (!ids || ids.length === 0) return [];
  const resources: Resource[] = [];
  for (const id of ids) {
    const source = sourcesById.get(id);
    if (source) resources.push({ label: source.label, url: source.url });
  }
  return resources;
}

export const sourceIds = new Set(sources.map((source) => source.id));
