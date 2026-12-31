/**
 * Generate repository statistics from the single content registry.
 * Usage: tsx scripts/generate-stats.ts [--check]
 * --check exits non-zero if README generated block is out of date.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  atlas,
  cards,
  decisionChallenges,
  families,
  figures,
  flagshipProjects,
  glossary,
  labs,
  labsByKind,
  phases,
  roles,
  sources,
  tracks,
  visualLessons,
} from '../content';

const START = '<!-- GENERATED:STATS:START -->';
const END = '<!-- GENERATED:STATS:END -->';

const countByKind = Object.entries(labsByKind)
  .map(([kind, items]) => `${items.length} ${kind}`)
  .join(' · ');
const steps = visualLessons.reduce((sum, lesson) => sum + lesson.steps.length, 0);
const depthCounts = (['must-know', 'should-know', 'advanced'] as const)
  .map((depth) => `${families.filter((family) => family.depth === depth).length} ${depth}`)
  .join(' · ');
const codeLabs = labsByKind.code.length;
const cppLabs = labsByKind.code.filter((lab) => lab.code?.language === 'cpp').length;

const block = `${START}
| Content | Count | Notes |
| --- | ---: | --- |
| Concept cards | ${cards.length} | ${families.length} build-up families across ${phases.length} phases; layered answers, rubric signals, follow-ups |
| Labs | ${labs.length} | ${countByKind}; ${cppLabs} C++ code labs |
| Glossary terms | ${glossary.length} | Canonical IDs, aliases, formulas, units, related terms, card back-links |
| Original figures | ${figures.length} | Hand-authored SVG diagrams, reproducible plots, synthetic point-cloud renders |
| Artifact Atlas entries | ${atlas.length} | Symptom → mechanism → detection cues → sensor/software mitigations |
| Interactive visual scenes | ${visualLessons.length} | ${steps} visual steps used inside merged question cards |
| Flagship projects | ${flagshipProjects.length} | End-to-end engineering projects with requirements, tests, metrics, failure scenarios |
| Engineering Decision Challenges | ${decisionChallenges.length} | Commit, explain reasoning, then reveal expected senior reasoning and evidence |
| Interview tracks | ${tracks.length} | 10-week outcome-driven software-engineer track with optional hardware reading |
| Bibliography sources | ${sources.length} | Papers, standards, docs, datasets |
| Role overlays | ${roles.length} | ${roles.map((role) => role.name).join(', ')} |
| Concept depth mix | ${families.length} families | ${depthCounts} |
| Code labs in Python/C++ | ${codeLabs} | ${cppLabs} C++ / ${codeLabs - cppLabs} Python |
| Mock modes | 2 | Quick drill (5/8/12 prompts) and 8-prompt full-loop simulation |
${END}`;

const root = path.resolve('.');
const readmePath = path.join(root, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');
const start = readme.indexOf(START);
const end = readme.indexOf(END);
if (start < 0 || end < 0) {
  throw new Error(`README.md is missing ${START} / ${END} markers.`);
}
const next = readme.slice(0, start) + block + readme.slice(end + END.length);

const metadataPath = path.join(root, '.github', 'repository-metadata.json');
const metadata = {
  name: 'LiDARLab',
  description:
    'Local-first LiDAR & ADAS interview prep: 191 merged visual question cards, 42 labs, 298-term glossary, 42 original figures, artifact atlas, flagship projects, and a 10-week software-engineer study plan — from photon to point to L2–L4 safety.',
  homepage: '',
  topics: [
    'lidar',
    'adas',
    'autonomous-driving',
    'perception',
    'point-cloud',
    'c-plus-plus',
    'real-time-systems',
    'sensor-fusion',
    'automotive',
    'education',
  ],
  stats: {
    cards: cards.length,
    labs: labs.length,
    glossaryTerms: glossary.length,
    families: families.length,
    phases: phases.length,
    visualLessons: visualLessons.length,
    visualSteps: steps,
    flagshipProjects: flagshipProjects.length,
    decisionChallenges: decisionChallenges.length,
    figures: figures.length,
    atlasEntries: atlas.length,
    sources: sources.length,
    roleOverlays: roles.length,
  },
};
const metadataText = `${JSON.stringify(metadata, null, 2)}\n`;

if (process.argv.includes('--check')) {
  const currentMetadata = fs.existsSync(metadataPath) ? fs.readFileSync(metadataPath, 'utf8') : '';
  if (next !== readme || metadataText !== currentMetadata) {
    console.error('Repository stats are stale. Run `npm run stats`.');
    process.exit(1);
  }
  console.log('Repository stats are up to date.');
} else {
  fs.writeFileSync(readmePath, next);
  fs.mkdirSync(path.dirname(metadataPath), { recursive: true });
  fs.writeFileSync(metadataPath, metadataText);
  console.log(block);
  console.log(`Updated README.md and .github/repository-metadata.json`);
}

void codeLabs;
