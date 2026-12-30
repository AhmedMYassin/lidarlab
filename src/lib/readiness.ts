import type { Card, Competency, Domain, Lab, ProgressStore, RoleOverlay } from '../types';
import { cardCompetency, cardLevel, labLevel, qualityScore } from './ui';
import { selectedRoleBoost } from './roles';

export type GateStatus = 'missing' | 'building' | 'met';

export interface ReadinessGate {
  id: string;
  label: string;
  description: string;
  current: number;
  target: number;
  pct: number;
  status: GateStatus;
}

export function isRetainedCard(progress: ProgressStore['cards'][string] | undefined): boolean {
  return !!progress && progress.lastGrade >= 2 && progress.reps >= 2;
}

export function isSolvedLab(progress: ProgressStore['labs'][string] | undefined): boolean {
  return !!progress && progress.attempts > 0 && progress.lastGrade >= 2;
}

function makeGate(
  id: string,
  label: string,
  description: string,
  current: number,
  target: number,
): ReadinessGate {
  const status: GateStatus = current === 0 ? 'missing' : current >= target ? 'met' : 'building';
  return {
    id,
    label,
    description,
    current,
    target,
    pct: Math.min(100, Math.round((current / Math.max(1, target)) * 100)),
    status,
  };
}

function domainGate(
  id: string,
  label: string,
  description: string,
  domain: Domain,
  cards: Card[],
  store: ProgressStore,
  ratio = 0.4,
  floor = 6,
): ReadinessGate {
  const domainCards = cards.filter((card) => card.domain === domain);
  const retained = domainCards.filter((card) => isRetainedCard(store.cards[card.id])).length;
  return makeGate(id, label, description, retained, Math.max(floor, Math.ceil(domainCards.length * ratio)));
}

/**
 * Evidence gates replace a single "percent ready" number. A gate with zero
 * evidence is shown as missing rather than failed.
 */
export function computeReadinessGates(
  cards: Card[],
  labs: Lab[],
  store: ProgressStore,
): ReadinessGate[] {
  const retainedCards = cards.filter((card) => isRetainedCard(store.cards[card.id]));
  const solvedLabs = labs.filter((lab) => isSolvedLab(store.labs[lab.id]));

  const conceptGate = makeGate(
    'knowledge',
    'Core concept recall',
    'Cards answered Good/Easy at least twice, so recall is retained rather than recognized once.',
    retainedCards.length,
    Math.max(20, Math.ceil(cards.length * 0.5)),
  );

  const hardwareGate = domainGate(
    'hardware',
    'Hardware & optics',
    'Retained cards in optics, ranging, scanning, emitters, and detectors.',
    'hardware',
    cards,
    store,
    0.35,
    10,
  );

  const pointcloudGate = domainGate(
    'pointcloud',
    'Point cloud & artifacts',
    'Retained cards in point-cloud anatomy, artifacts, weather, preprocessing, and representations.',
    'pointcloud',
    cards,
    store,
    0.35,
    10,
  );

  const perceptionGate = domainGate(
    'perception',
    'Perception & calibration',
    'Retained cards in detection, segmentation, tracking, lane extraction, calibration, and sensor health.',
    'perception',
    cards,
    store,
    0.35,
    10,
  );

  const systemsGate = domainGate(
    'systems',
    'ADAS, safety & systems',
    'Retained cards in L2–L4 architecture, SOTIF/functional safety, validation, and system design.',
    'systems',
    cards,
    store,
    0.35,
    8,
  );

  const diagnosticEvidence = [
    ...retainedCards.filter(
      (card) =>
        card.type === 'diagnostic' ||
        card.type === 'figure' ||
        card.competency === 'artifacts-robustness' ||
        card.competency === 'sensor-health-diagnostics' ||
        card.competency === 'calibration-synchronization',
    ),
    ...solvedLabs.filter(
      (lab) => lab.kind === 'diagnostic' || lab.kind === 'incident' || lab.kind === 'calculation',
    ),
  ];
  const diagnosticGate = makeGate(
    'diagnostics',
    'Diagnosis & calculation labs',
    'Artifact-triage, calibration, blockage, and quantitative labs solved at Good or above.',
    diagnosticEvidence.length,
    Math.max(8, Math.ceil((labs.filter((lab) => lab.kind !== 'design').length || 10) * 0.3)),
  );

  const seniorStaff = [
    ...retainedCards.filter((card) => cardLevel(card) >= 3),
    ...solvedLabs.filter((lab) => labLevel(lab) >= 3),
  ];
  const seniorGate = makeGate(
    'senior-scope',
    'L3/L4 senior & staff scope',
    'Senior/staff items answered at Good or above: design, incident, safety case, and cross-team judgement.',
    seniorStaff.length,
    Math.max(10, Math.ceil([...cards, ...labs].filter((item) => item.level >= 3).length * 0.25)),
  );

  const selectedRoles = store.settings.roles.filter((role) => role !== 'broad');
  const roleEvidence = [
    ...retainedCards.filter((card) =>
      selectedRoles.some(
        (role) =>
          selectedRoleBoost(
            {
              tags: card.tags,
              title: card.title,
              type: card.type,
              competency: cardCompetency(card),
              domain: card.domain,
            },
            role,
          ) > 0,
      ),
    ),
    ...solvedLabs.filter((lab) =>
      selectedRoles.some(
        (role) =>
          selectedRoleBoost(
            {
              tags: lab.tags,
              title: lab.title,
              competency: cardCompetency(lab),
              domain: lab.domain,
            },
            role,
          ) > 0,
      ),
    ),
  ];
  const roleTarget = Math.max(3, selectedRoles.length * 4);
  const roleGate = makeGate(
    'role-depth',
    'Role overlay depth',
    selectedRoles.length > 0
      ? `Good+ evidence in prompts relevant to your selected overlays (${selectedRoles.join(', ')}).`
      : 'Select a role overlay in Settings to add depth evidence beyond broad coverage.',
    selectedRoles.length > 0 ? roleEvidence.length : 0,
    selectedRoles.length > 0 ? roleTarget : 4,
  );

  const fullLoops = store.sessions.filter(
    (session) =>
      session.mode === 'full-loop' &&
      session.results.length >= 8 &&
      qualityScore(session.results.map((result) => result.grade)) >= 70,
  );
  const loopGate = makeGate(
    'full-loop',
    'Full-loop simulations',
    'Completed 8-prompt full loops (70%+ quality) spanning physics, artifacts, perception, calibration, health, and safety.',
    fullLoops.length,
    2,
  );

  return [
    conceptGate,
    hardwareGate,
    pointcloudGate,
    perceptionGate,
    systemsGate,
    diagnosticGate,
    seniorGate,
    roleGate,
    loopGate,
  ];
}

export function gateStatusLabel(status: GateStatus): string {
  if (status === 'met') return 'Gate met';
  if (status === 'building') return 'Building';
  return 'Evidence missing';
}

export const ROLE_IDS: RoleOverlay['id'][] = [
  'broad',
  'hardware',
  'perception',
  'systems',
  'validation',
  'research',
  'software',
];
