/**
 * Dependency-free numeric recomputation and geometry self-tests.
 * Runs in CI before build so corrected calculations cannot silently drift.
 */
import { cards, decisionChallenges, families, flagshipProjects, glossary, labs, learningProfiles, roles, tracks, visualLessons } from '../content';

type Point = [number, number];
type Box = [number, number, number, number, number]; // cx, cy, L, W, yaw

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`FAIL: ${message}`);
}
function near(actual: number, expected: number, tol: number, label: string): void {
  assert(Math.abs(actual - expected) <= tol, `${label}: got ${actual}, expected ${expected} ± ${tol}`);
}

/** TS port of the lab's counter-clockwise box corners + left-side clipping. */
function boxCorners([cx, cy, L, W, yaw]: Box): Point[] {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const local: Point[] = [
    [L / 2, -W / 2],
    [L / 2, W / 2],
    [-L / 2, W / 2],
    [-L / 2, -W / 2],
  ];
  return local.map(([x, y]) => [c * x - s * y + cx, s * x + c * y + cy]);
}
function clip(poly: Point[], a: Point, b: Point): Point[] {
  const out: Point[] = [];
  if (poly.length === 0) return out;
  const ex = b[0] - a[0];
  const ey = b[1] - a[1];
  const side = (p: Point) => ex * (p[1] - a[1]) - ey * (p[0] - a[0]);
  for (let i = 0; i < poly.length; i += 1) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const sp = side(p);
    const sq = side(q);
    if (sp >= 0) out.push(p);
    if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) {
      const t = sp / (sp - sq);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return out;
}
function polyArea(poly: Point[]): number {
  if (poly.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}
function rotatedIoU(a: Box, b: Box): number {
  const A = boxCorners(a);
  const B = boxCorners(b);
  let inter = A;
  for (let i = 0; i < 4 && inter.length > 0; i += 1) {
    inter = clip(inter, B[i], B[(i + 1) % 4]);
  }
  const ia = polyArea(inter);
  return ia / (polyArea(A) + polyArea(B) - ia + 1e-12);
}

// ── C1 rotated IoU geometry ────────────────────────────────────────────────
near(rotatedIoU([0, 0, 4.5, 1.9, 0.4], [0, 0, 4.5, 1.9, 0.4]), 1, 1e-9, 'identical rotated IoU');
near(rotatedIoU([0, 0, 4.5, 1.9, 0.4], [20, 12, 4.5, 1.9, 1.1]), 0, 1e-12, 'disjoint rotated IoU');
near(rotatedIoU([0, 0, 2, 2, 0], [1, 0, 2, 2, 0]), 1 / 3, 1e-9, 'partial overlap axis-aligned IoU');
near(rotatedIoU([0, 0, 4.5, 1.9, Math.PI / 4], [5.2, 0, 4.5, 1.9, Math.PI / 4]), 0, 1e-9, 'disjoint parked cars (lab geometry)');
near(rotatedIoU([0, 0, 4, 2, 0], [0, 0, 4, 2, Math.PI / 2]), 1 / 3, 1e-9, 'cross-shaped overlap reference');
assert(rotatedIoU([0, 0, 4.5, 1.9, 0.3], [0, 0, 4.5, 1.9, 0.3]) > 0.999, 'identical boxes must not return 0 (C1 regression)');

// ── C3/C4 photon and SNR calculations ──────────────────────────────────────
const h = 6.62607015e-34;
const c0 = 2.99792458e8;
const ep905 = (h * c0) / 905e-9;
near(ep905, 2.195e-19, 2e-21, '905 nm photon energy');
const N0 = 1e-6 / ep905;
near(N0, 4.556e12, 2e10, 'photons per µJ');
const Ar = Math.PI * 0.015 ** 2;
const etaGeo = (0.1 * Ar) / (Math.PI * 60 ** 2);
near(etaGeo, 6.25e-9, 1e-11, 'Lambertian geometric fraction at 60 m');
near(N0 * etaGeo * 0.95, 2.7e4, 2e2, 'C3 collected photons with 5% loss=0.95');
const Erx = 0.8e-6 * (0.1 * Ar) / (Math.PI * 200 ** 2) * 0.8;
near(Erx, 3.6e-16, 1e-17, 'C4 received energy at 200 m');
const Ns = Erx / ep905;
near(Ns, 1640, 20, 'C4 signal photons');
const Pb = 0.8 * 10 * (0.1 / Math.PI) * Ar * 1e-6 * 0.8;
near(Pb, 1.44e-10, 1e-12, 'C4 reflected-radiance background power');
const Nb = (Pb * 5e-9) / ep905;
near(Nb, 3.3, 0.1, 'C4 background photons');
near(Ns / Math.sqrt(Ns + Nb), 40.5, 0.5, 'C4 ideal photon SNR');
const NsPde = Ns * 0.1;
const NbPde = Nb * 0.1;
near(NsPde / Math.sqrt(2 * (NsPde + NbPde)), 9.1, 0.2, 'C4 F=2 detected SNR');

// ── C5 scanning point rates ────────────────────────────────────────────────
const dirsFull = (360 / 0.2) * (40 / 0.2);
near(dirsFull, 360_000, 1, 'C5 full 360x40 directions');
near(dirsFull * 15, 5.4e6, 1e3, 'C5 full point rate');
const dirsRoi = (60 / 0.1) * (20 / 0.15);
near(dirsRoi, 80_000, 100, 'C5 ROI directions');
near(dirsRoi * 15, 1.2e6, 1e3, 'C5 ROI point rate');

// ── T2 data rate / clip size ───────────────────────────────────────────────
near(1.3e6 * 32, 41.6e6, 1, 'T2 raw LiDAR bytes/s');
near(41.6e6 * 20 / 1e9, 0.832, 0.002, 'T2 raw 20 s clip GB');

// ── T4 tunnel brake / headway arithmetic ───────────────────────────────────
const v95 = 95 / 3.6;
const aBrake = 0.55 * 9.81;
const dv = aBrake * 0.6;
near(dv, 3.2, 0.1, 'T4 speed reduction');
near(v95 * 0.6 - 0.5 * aBrake * 0.6 ** 2, 14.9, 0.2, 'T4 brake distance');
near(25 / v95, 0.95, 0.02, 'T4 25 m headway seconds');
near(0.5 * dv * 0.6 + dv * 0.4, 2.3, 0.2, 'T4 follower gap closure (1 s reaction)');

// ── T3 L3 stopping distance at 130 km/h ────────────────────────────────────
const v130 = 130 / 3.6;
near(v130, 36.1, 0.05, 'T3 130 km/h m/s');
near(v130 * 0.15, 5.4, 0.05, 'T3 travel in 150 ms');
const stopLow = v130 * 0.3 + v130 ** 2 / (2 * 6);
const stopHigh = v130 * 0.5 + v130 ** 2 / (2 * 4);
near(stopLow, 120, 2, 'T3 lower stopping distance');
near(stopHigh, 180, 3, 'T3 upper stopping distance');

// ── Structure / content guards ─────────────────────────────────────────────
assert(roles.some((role) => role.id === 'software'), 'software role overlay missing');
for (const family of ['software-geometry', 'software-runtime', 'software-assurance', 'engineering-leadership']) {
  const familyCards = cards.filter((card) => card.familyId === family);
  assert(familyCards.length > 0, `missing cards for ${family}`);
  assert(familyCards.every((card) => card.answerLayers && card.levelSignals), `layered answers/level signals missing in ${family}`);
}
const track = tracks.find((entry) => entry.id === 'software-interview-10-week');
assert(!!track && track.weeks.length === 10, '10-week software track missing or wrong length');
const scheduledLabs = new Set<string>();
const scheduledFamilies = new Set<string>();
for (const week of track!.weeks) {
  for (const labId of week.labs) {
    assert(labs.some((lab) => lab.id === labId), `track references unknown lab ${labId}`);
    assert(!scheduledLabs.has(labId), `track schedules lab ${labId} more than once`);
    scheduledLabs.add(labId);
  }
  for (const familyId of week.families) {
    assert(cards.some((card) => card.familyId === familyId), `track references unknown family ${familyId}`);
    scheduledFamilies.add(familyId);
  }
}
for (const familyId of ['preprocessing', 'detection', 'calibration', 'sensor-health']) {
  assert(scheduledFamilies.has(familyId), `software track missing core family ${familyId}`);
}
const week10 = track!.weeks.find((week) => week.week === 10);
assert((week10?.links?.length ?? 0) >= 3, 'week 10 should link mock, decisions, and projects');
const softwareLabs = labs.filter((lab) => ['software-geometry', 'software-runtime', 'software-assurance', 'engineering-leadership'].includes(lab.familyId));
assert(softwareLabs.filter((lab) => lab.code?.language === 'cpp').length >= 5, 'expected C++ code labs');
assert(softwareLabs.every((lab) => lab.answerLayers && lab.levelSignals), 'software labs need layered answers and level signals');
assert(glossary.some((term) => term.id === 'voxel-hashing') && glossary.some((term) => term.id === 'autosar-adaptive'), 'new glossary terms missing');


for (const lesson of visualLessons) {
  for (const step of lesson.steps) {
    for (const cardId of step.cardIds) assert(cards.some((card) => card.id === cardId), `visual lesson ${lesson.id} references unknown card ${cardId}`);
  }
}
for (const project of flagshipProjects) {
  for (const labId of project.labs) assert(labs.some((lab) => lab.id === labId), `project ${project.id} references unknown lab ${labId}`);
  for (const cardId of project.cards) assert(cards.some((card) => card.id === cardId), `project ${project.id} references unknown card ${cardId}`);
  assert(project.references?.length === project.refs.length, `project ${project.id} refs not resolved`);
}
for (const challenge of decisionChallenges) {
  assert(challenge.expectedReasoning.length > 0 && challenge.references?.length === challenge.refs.length, `decision ${challenge.id} incomplete refs/reasoning`);
}
for (const family of families) assert(['must-know', 'should-know', 'advanced'].includes(family.depth), `family ${family.id} missing depth`);
assert(learningProfiles.length >= 3 && learningProfiles.every((profile) => profile.startHere.every((path) => path.startsWith('/'))), 'learning profiles startHere must be routes');
assert(visualLessons.length >= 4 && visualLessons.some((lesson) => lesson.id === 'pipeline-to-adas'), 'flagship end-to-end visual lesson missing');

console.log(`All content tests passed (${cards.length} cards, ${labs.length} labs, ${glossary.length} terms).`);
