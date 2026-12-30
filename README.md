# LiDARLab

**Photons → points → safety.** A local-first, concept-first learning app for automotive LiDAR and ADAS perception: hardware and optics, point-cloud data and artifacts, perception and calibration, L2–L4 safety, and the systems/data loop around them.

No backend, no accounts, no analytics. All progress stays in this browser under `localStorage` (`lidarlab.progress.v1`) and can be exported or imported as JSON.

LiDARLab is a fork of [BridgeLab](https://github.com/AhmedMYassin/bridgelab) by Ahmed M. Yassin. See [`ATTRIBUTION.md`](ATTRIBUTION.md) for the license split and third-party notes.

---

## What is inside

<!-- GENERATED:STATS:START -->
| Content | Count | Notes |
| --- | ---: | --- |
| Concept cards | 191 | 22 build-up families across 11 phases; layered answers, rubric signals, follow-ups |
| Labs | 40 | 7 calculation · 10 diagnostic · 10 code · 8 design · 5 incident; 5 C++ code labs |
| Glossary terms | 298 | Canonical IDs, aliases, formulas, units, related terms, card back-links |
| Original figures | 42 | Hand-authored SVG diagrams, reproducible plots, synthetic point-cloud renders |
| Artifact Atlas entries | 12 | Symptom → mechanism → detection cues → sensor/software mitigations |
| Visual walkthroughs | 4 | 29 interactive steps; visual-first guided journey with session-only progress |
| Flagship projects | 5 | End-to-end engineering projects with requirements, tests, metrics, failure scenarios |
| Engineering Decision Challenges | 5 | Commit, explain reasoning, then reveal expected senior reasoning and evidence |
| Interview tracks | 1 | 10-week outcome-driven software-engineer track with optional hardware reading |
| Bibliography sources | 72 | Papers, standards, docs, datasets |
| Role overlays | 7 | Broad coverage, LiDAR hardware, Perception / ML, ADAS systems & integration, Validation, safety & diagnostics, Research & SOTA, Software engineering |
| Concept depth mix | 22 families | 11 must-know · 10 should-know · 1 advanced |
| Code labs in Python/C++ | 10 | 5 C++ / 5 Python |
| Mock modes | 2 | Quick drill (5/8/12 prompts) and 8-prompt full-loop simulation |
<!-- GENERATED:STATS:END -->

### Curriculum phases

| Phase | Focus |
| ---: | --- |
| 0 | Orientation — the photon-to-point chain, units, frames, accuracy vs precision |
| 1 | Optics and the link budget |
| 2 | Ranging principles, scanning architectures, emitters |
| 3 | Detectors and electronics |
| 4 | Point-cloud anatomy |
| 5 | Artifacts and weather/interference |
| 6 | Preprocessing, representations, and features |
| 7 | Detection, segmentation, and tracking |
| 8 | Calibration, synchronization, and sensor health |
| 9 | ADAS L2–L4, safety (ISO 26262 / ISO 21448 / SAE J3016), system design |
| 10 | Integration, interviews, and end-to-end design |

Every card starts with the problem it addresses, asks one focused question, and sits at an ordered step
inside a concept family. Each opens in the unified visual walkthrough view: a family build-up stepper,
concept panel, interactive board, gated model answer (30-second, 3-minute, full depth), rubric and level
signals, self-grading with spaced repetition, follow-ups, glossary terms, referenced sources, and figures.
Every numeric claim is conditioned on stated assumptions and linked to a source. Rich family walkthroughs
add longer guided visual lessons at `#/walkthrough/:lessonId`. A 10-week software-engineer interview track
is surfaced on the Guided Journey page; hardware reading is optional within it.

### Routes

| Route | Purpose |
| --- | --- |
| `#/` | Dashboard launchpad: due-today, study stats, competence matrix, journey stages, and quick links |
| `#/journey` | Guided journey: visual-first path, field triage method, preparation profiles, and 10-week software track |
| `#/learn` | Question list (the question bank): filters/search, due-today strip, and concept families |
| `#/learn/:cardId` | Unified question lesson: interactive board, gated model answer, rubric, self-grading, follow-ups, family pager |
| `#/walkthrough/:lessonId` | Rich family visual walkthroughs |
| `#/labs` | Practice labs by kind, level, and phase; `#/labs/:kind/:labId` is a lab |
| `#/decisions` | Engineering Decision Challenges with commit-then-reveal reasoning |
| `#/projects` | Five flagship end-to-end engineering projects |
| `#/mock` | Timed quick drills and full-loop mock interviews |
| `#/glossary` | Searchable glossary; `#/glossary/:termId` is a term |
| `#/atlas` | Artifact Atlas; `#/atlas/:entryId` is an artifact entry |
| `#/settings` | Theme, daily new-card limit, role overlays, export/import/reset |

### Labs by kind

- **Calculation (7):** link budgets, SNR, photon/point-rate/data-rate budgets, timing/precision, latency pipeline.
- **Diagnostic (9):** triage point clouds, logs, and failure reports from symptom to mitigation.
- **Code (10):** read/fix Python and C++ geometry, NMS, k-d trees, voxel hashing, DBSCAN, ICP/NDT, SPSC concurrency, Kalman, and health-code snippets.
- **Design (8):** make and defend sensor, module, and vehicle architecture trade-offs.
- **Incident (5):** postmortem field failures and regressions under incomplete evidence.

---

## Quick start

Requires Node.js 20+ and npm. CI builds with Node 24.

```bash
npm install      # install dependencies
npm run dev      # start Vite dev server at http://localhost:5173
npm run validate # validate content integrity, counts, references, and figures
npm test         # recompute numeric answers and run rotated-IoU/software-content tests
npm run build    # typecheck (tsc --noEmit) and build production assets into dist/
npm run preview  # serve the production build locally
```

The app uses `HashRouter` and Vite's relative `base: './'`, so the production build works on any static host (including GitHub Pages project sites) without URL-rewrite rules.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR on port 5173 |
| `npm run build` | `tsc --noEmit` followed by `vite build` |
| `npm run preview` | Preview the built `dist/` |
| `npm run validate` | Runs `scripts/validate-content.ts` with `tsx` |
| `npm run stats` | Regenerates README stats table and `.github/repository-metadata.json` from the content registry |
| `npm run verify:stats` | CI check that README/metadata statistics match the content registry |
| `npm test` | Runs `scripts/test-content.ts`: recomputes numeric answers and tests rotated IoU, software role, layers, labs, and the 10-week track |
| `npm run recompute` | Alias for `npm test` |

### Regenerating figures

All 42 figures are reproducible from Python sources in `figures/`:

```bash
python3 figures/build_figures.py
```

This writes SVGs to `public/figures/`. No third-party images, photos, or AI-generated technical diagrams are bundled.

---

## Project structure

```text
content/            Curriculum, cards, labs, glossary, atlas, figures registry, sources
  cards/            Card content by phase/domain
  cards/05-software.ts  C++ geometry, runtime, assurance, and leadership cards
  labs-e.ts         Software C++/runtime/assurance/leadership labs
  projects.ts       Five flagship end-to-end projects
  decisions.ts      Engineering Decision Challenges
  curriculum.ts     Phases, role overlays, profiles, competence levels, and the 10-week software-engineer interview track
  labs-*.ts         Lab content by part (aggregated in labs.ts)
  visual-lessons.ts Rich family visual walkthroughs
  families.ts       22 concept families (generated depth mix in stats block)
  glossary.ts       generated glossary terms
  atlas.ts          12 artifact atlas entries
  figures.ts        42 figure registry entries
  sources.ts        Bibliography and resolveRefs
  index.ts          Compiled content exports used by the app
figures/            Python figure generators (svgkit + 4 domain modules)
public/figures/     Built SVGs (42)
scripts/            Content validator
src/
  components/       Layout, Markdown, Figure, CardContent, AnswerCapture, ui, visual scenes
  context/          Local-first progress provider (localStorage)
  lib/              Scheduler, readiness helpers, competence matrix, role weighting, UI labels
  pages/            Dashboard, GuidedJourney, Learn, CardLesson, VisualLesson, Labs, Mock, Glossary, Atlas, Projects, Decisions, Settings
  types.ts          Schema for all content and progress types
```

### Design notes

- **Local-first:** the progress store is versioned (`version: 1`), sanitized on load/import, and exported as `lidarlab-progress-YYYY-MM-DD.json`.
- **Spaced repetition:** SM-2-style card scheduling, lab review scheduling, and an evidence-based competence matrix that distinguishes “exposure” from demonstrated mastery.
- **Role overlays:** transparent keyword/tag weighting for mock prompt selection and role-depth readiness evidence; the universal core stays included.
- **Figures:** original SVG diagrams, reproducible plots, and synthetic point-cloud renders, credited to LiDARLab — original work, CC BY 4.0.
- **Validation:** `npm run validate` checks exact counts, family step sequences, lab-kind coverage, glossary/source/figure/atlas references, rubric fields, code samples, single-question discipline, math/code-fence balance, and SVG files on disk.

---

## Licensing

- **Code, scripts, and build configuration:** MIT (`LICENSE`).
- **Original educational content** (cards, labs, glossary, atlas, original figures): CC BY 4.0 (`content/LICENSE`).
- **Third-party assets:** none bundled; citations and standard designations retain their own terms.

Copyright © 2026 Ahmed M. Yassin and LiDARLab contributors.
