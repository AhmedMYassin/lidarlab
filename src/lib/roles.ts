import type { RoleOverlay } from '../types';

/**
 * Lightweight role relevance used to weight mock selection and show coverage.
 * It is intentionally transparent: tags/keywords are easier to audit than an
 * opaque recommendation model, and the universal core is never hidden.
 */
const ROLE_KEYWORDS: Record<Exclude<RoleOverlay['id'], 'broad'>, string[]> = {
  hardware: [
    'hardware',
    'optics',
    'radiometry',
    'emitter',
    'laser',
    'vcsel',
    'eel',
    'spad',
    'apd',
    'sipm',
    'detector',
    'ranging',
    'dtof',
    'fmcw',
    'scanning',
    'mems',
    'eye-safety',
    'snr',
    'link-budget',
    'optics-radiometry',
    'ranging-architectures',
    'detectors-electronics',
  ],
  perception: [
    'perception',
    'detection',
    'segmentation',
    'tracking',
    'lane',
    'pointcloud',
    'preprocessing',
    'representation',
    'features',
    'ground',
    'voxel',
    'pillar',
    'bev',
    'centerpoint',
    'pointpillars',
    'kalman',
    'detection-segmentation',
    'preprocessing-representation',
    'tracking-localization',
    'pointcloud-data',
  ],
  systems: [
    'systems',
    'adas',
    'architecture',
    'latency',
    'compute',
    'integration',
    'data-loop',
    'mlops',
    'sensor-suite',
    'l2',
    'l3',
    'l4',
    'systems-mlops',
    'adas-safety',
  ],
  validation: [
    'validation',
    'safety',
    'sotif',
    'iso-26262',
    'blockage',
    'diagnostics',
    'calibration',
    'misalignment',
    'fault',
    'fail-operational',
    'incident',
    'homologation',
    'sensor-health-diagnostics',
    'calibration-synchronization',
    'artifacts-robustness',
    'adas-safety',
  ],
  software: [
    'software',
    'code',
    'c++',
    'cpp',
    'algorithm',
    'data-structure',
    'k-d',
    'kd-tree',
    'voxel',
    'hashing',
    'dbscan',
    'clustering',
    'icp',
    'ndt',
    'registration',
    'concurrency',
    'zero-copy',
    'real-time',
    'rtos',
    'scheduling',
    'packet',
    'driver',
    'ros',
    'ros2',
    'dds',
    'autosar',
    'adaptive',
    'profiling',
    'int8',
    'quantisation',
    'quantization',
    'gpu',
    'soc',
    'sil',
    'hil',
    'aspice',
    'misra',
    'preprocessing-representation',
    'systems-mlops',
  ],
  research: [
    'research',
    'sota',
    'paper',
    'transformer',
    'bevfusion',
    'transfusion',
    'dsvt',
    'centerpoint',
    'pointpillars',
    'calibnet',
    'lccnet',
    'benchmark',
    'dataset',
    'nuscenes',
    'kitti',
    'waymo',
    'occupancy',
  ],
};

export interface RoleMatchable {
  tags?: string[];
  title?: string;
  type?: string;
  competency?: string;
  domain?: string;
}

export function roleRelevance(item: RoleMatchable, roleId: RoleOverlay['id']): number {
  if (roleId === 'broad') return 0;
  const haystack = [
    ...(item.tags ?? []),
    item.title ?? '',
    item.type ?? '',
    item.competency ?? '',
    item.domain ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return ROLE_KEYWORDS[roleId].reduce(
    (score, keyword) => score + (haystack.includes(keyword) ? 1 : 0),
    0,
  );
}

export function selectedRoleBoost(
  item: RoleMatchable,
  roles: RoleOverlay['id'] | RoleOverlay['id'][],
): number {
  const list = Array.isArray(roles) ? roles : [roles];
  return list.reduce((best, roleId) => Math.max(best, roleRelevance(item, roleId)), 0);
}
