import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  Compass,
  FlaskConical,
  Layers,
  Library,
  Map,
  Mic,
  ScanSearch,
  Search,
  ShieldAlert,
  Siren,
  Target,
} from 'lucide-react';
import { PageHeader } from '../components/ui';
import { cards, decisionChallenges, families, flagshipProjects, glossary, labs, phases, tracks } from '../../content';

const TRIAGE_PASS = [
  {
    title: 'What exactly do you see in the data?',
    body: 'Name the observation precisely: geometry, intensity, range offset, timing, echo count, or a missing return. Separate what the sensor reports from what a human or downstream model inferred.',
    prompt: '“The return is at range R with intensity I and appears in frames …, compared with the expected surface …”',
  },
  {
    title: 'What is the simplest physical or numerical mechanism?',
    body: 'Walk the photon-to-point chain: emission, propagation, target reflection, receiver optics, detector, timing/phase, range computation, and coordinate transforms. Ask which stage can create this exact signature.',
    prompt: '“The extra path length / saturation / timing bias / coordinate mismatch would shift the point by …”',
  },
  {
    title: 'What else would look the same?',
    body: 'List look-alikes before choosing a cause: a blooming halo vs a thin object, a multipath ghost vs a real wall behind glass, a misalignment ghost vs a moving object, or a true blockage vs a dirty window.',
    prompt: '“I would confuse this with … if I only looked at …”',
  },
  {
    title: 'How can the sensor, software, or test separate them?',
    body: 'Pick the discriminating evidence: multi-echo or waveform shape, intensity and spatial spread, temporal persistence, cross-sensor agreement, static-scene checks, or targeted test patterns.',
    prompt: '“Sensor-side I would check …; software-side I would gate or fuse using …”',
  },
  {
    title: 'What is the conditioned number?',
    body: 'Quantify only with explicit assumptions: wavelength, pulse energy, aperture, reflectivity, range, background light, target fill, window, and timing budget. State units and where the approximation breaks.',
    prompt: '“At range R, reflectivity ρ, background B, and pulse width τ, the estimate is … ± …”',
  },
  {
    title: 'What does it mean for the system and the safety case?',
    body: 'Translate the mechanism into degraded-mode behavior: detection latency, false-positive burden, availability, fail-operational fallback, ODD monitoring, validation coverage, and the data/OTA loop that ships the fix.',
    prompt: '“In the vehicle this becomes a risk of …, mitigated by …, with residual risk owned by …”',
  },
];

const LENSES = [
  {
    icon: Calculator,
    eyebrow: 'Physics & hardware lens',
    title: 'Follow the energy and the clock',
    items: [
      'Photon energy hc/λ, pulses per joule, beam divergence, footprint at range, and eye-safety class limits.',
      'Link budget: target reflectivity, 1/R² vs 1/R⁴ scaling, aperture, optical filter and iFoV, background light, and detector PDE.',
      'Ranging: pulsed dToF, AMCW/iToF, FMCW, TDC/ADC, pile-up, walk error, multi-echo, and precision vs accuracy.',
      'Scanning and emitters: mechanical spinning, MEMS, OPA, VCSEL/EEL arrays, line rates, point density, and thermal limits.',
    ],
  },
  {
    icon: ScanSearch,
    eyebrow: 'Point cloud & perception lens',
    title: 'Read the data before trusting the model',
    items: [
      'Point-cloud anatomy: range, intensity, ring/laser ID, timestamp, return index, and coordinate frame.',
      'Artifacts: blooming, multipath ghosts, glass transmission, mixed pixels, mutual interference, crosstalk, weather backscatter, and window contamination.',
      'Preprocessing: motion compensation, ground removal, downsampling, intensity normalization, range-image vs voxel vs pillar vs BEV representations.',
      'Perception: detection under class imbalance, segmentation and lane extraction, tracking and occlusion, calibration and ego-motion, sensor-health FDI/SOTIF.',
    ],
  },
  {
    icon: ShieldAlert,
    eyebrow: 'Systems & safety lens',
    title: 'Defend the vehicle-level argument',
    items: [
      'ADAS levels: L2 driver monitoring vs L3 takeover vs L4 fail-operational and redundancy; ODD monitoring and degraded modes.',
      'Safety: ISO 26262 functional safety, ISO 21448 SOTIF, triggering conditions, unknown-unsafe scenarios, and safety goals.',
      'Validation: scenario mining, open datasets, regression tests, shadow mode, data loops, OTA updates, and fleet coverage.',
      'Design trade-offs: latency budget, compute, sensor suite, calibration drift, blockage detection, and cost vs coverage.',
    ],
  },
];

const READINESS = [
  'I can explain a point-cloud artifact by mechanism, not just by name.',
  'I can condition every number with range, reflectivity, background, and target fill assumptions.',
  'I can choose a detection cue that separates two look-alike failure modes.',
  'I can name both a sensor-side and a software-side mitigation with its trade-off.',
  'I can connect a field failure to degraded mode, validation coverage, and the data loop.',
  'I can use the right term precisely and back it with a source or an original figure.',
];

const PRACTICE_LINKS = [
  {
    to: '/learn',
    icon: BookOpen,
    title: 'Concept bank',
    body: `${cards.length} leveled Q&A cards in ${families.length} build-up families across ${phases.length} phases, with layered 30-second/3-minute/depth answers and follow-ups.`,
  },
  {
    to: '/labs',
    icon: FlaskConical,
    title: 'Five lab kinds',
    body: `${labs.length} calculation, diagnostic, code (Python and C++), design, and incident labs with rubrics.`,
  },
  {
    to: '/atlas',
    icon: Map,
    title: 'Artifact Atlas',
    body: '12 field-observed artifacts: symptom, mechanism, detection cues, mitigations.',
  },
  {
    to: '/glossary',
    icon: Library,
    title: 'Glossary',
    body: `${glossary.length} canonical terms with formulas, units, aliases, and card back-links.`,
  },
  {
    to: '/mock',
    icon: Mic,
    title: 'Mock interviews',
    body: 'Quick drills or an 8-prompt full-loop simulation weighted by role overlays.',
  },
  {
    to: '/labs/diagnostic',
    icon: Siren,
    title: 'Diagnostic labs',
    body: 'Triage point clouds, logs, and failure reports from symptom to mitigation.',
  },
  {
    to: '/projects',
    icon: Layers,
    title: 'Flagship projects',
    body: `${flagshipProjects.length} end-to-end projects with requirements, tests, metrics, and failure scenarios.`,
  },
  {
    to: '/decisions',
    icon: Compass,
    title: 'Engineering decisions',
    body: `${decisionChallenges.length} challenges: commit to a decision, explain reasoning, then compare senior reasoning.`,
  },
];

export function FieldGuide() {
  return (
    <div className="playbook-page field-guide-page">
      <PageHeader
        eyebrow="Field guide"
        title="Read any LiDAR failure. Learn mechanisms, not trivia."
        description="LiDARLab trains a transferable method: observe the data, follow the photon-to-point chain, separate look-alike mechanisms, choose discriminating evidence, condition the numbers, and defend the vehicle-level consequence."
        actions={
          <Link to="/learn" className="btn btn-primary">
            <BookOpen size={16} aria-hidden="true" />
            Start learning
          </Link>
        }
      />

      <section className="panel playbook-promise">
        <div className="playbook-promise-copy">
          <p className="eyebrow">The learning contract</p>
          <h2>Mechanism first. Conditioned numbers. Safety always.</h2>
          <p>
            Every concept card and lab asks you to explain the <strong>mechanism</strong>, the{' '}
            <strong>trade-off</strong>, and the <strong>failure mode</strong> before revealing a model answer.
            Vocabulary is a handle for reasoning; a strong answer traces the physics, names the assumptions, and says
            what you would measure to falsify it.
          </p>
        </div>
        <div className="playbook-pillars">
          <div>
            <span className="playbook-pillar-icon tone-accent">
              <Brain size={18} aria-hidden="true" />
            </span>
            <strong>Explain the why</strong>
            <p>Name the physical or numerical mechanism and the failure it creates.</p>
          </div>
          <div>
            <span className="playbook-pillar-icon tone-teal">
              <Search size={18} aria-hidden="true" />
            </span>
            <strong>Condition the claim</strong>
            <p>State range, reflectivity, background, target fill, units, and assumptions.</p>
          </div>
          <div>
            <span className="playbook-pillar-icon tone-violet">
              <Target size={18} aria-hidden="true" />
            </span>
            <strong>Close the loop</strong>
            <p>Pick a discriminating test, a mitigation, and the validation evidence.</p>
          </div>
        </div>
      </section>

      <section className="panel playbook-pass">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Field triage pass</p>
            <h2>Six questions for any point-cloud symptom</h2>
          </div>
          <Layers size={18} className="muted" aria-hidden="true" />
        </div>
        <ol className="playbook-steps">
          {TRIAGE_PASS.map((step, index) => (
            <li key={step.title}>
              <span className="playbook-step-number">{index + 1}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
                <span className="playbook-say">{step.prompt}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="field-lens-grid">
        {LENSES.map(({ icon: Icon, eyebrow, title, items }) => (
          <section className="panel playbook-lens" key={eyebrow}>
            <div className="panel-head">
              <div>
                <p className="eyebrow">{eyebrow}</p>
                <h2>{title}</h2>
              </div>
              <Icon size={18} className="muted" aria-hidden="true" />
            </div>
            <ul className="playbook-list">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="playbook-grid">
        <section className="panel playbook-lens">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Artifact triage shortcut</p>
              <h2>Symptom → mechanism → cue → fix</h2>
            </div>
            <Compass size={18} className="muted" aria-hidden="true" />
          </div>
          <ul className="playbook-list">
            <li>
              <strong>Halo around a bright sign:</strong> detector saturation and crosstalk → nearby points spread in
              range with high intensity → higher dynamic range / anti-blooming and neighbour gating.
            </li>
            <li>
              <strong>Wall or object behind a surface:</strong> multipath specular bounce → extra path length and
              viewing-angle dependence → multi-echo / waveform and geometry consistency checks.
            </li>
            <li>
              <strong>Faint structure inside glass:</strong> partial transmission and reflection → returns at the
              glass plus displaced interior echoes → multi-echo and glass-aware exclusion, not blind deletion.
            </li>
            <li>
              <strong>Dense fog or spray near the sensor:</strong> backscatter from particles → short-range cloud
              with weak long-range returns → range-adaptive thresholds, weather filtering, and cross-sensor fusion.
            </li>
            <li>
              <strong>Missing returns or blind sectors:</strong> contamination or blockage → drop in return rate on
              a known region across frames → blockage detection, cleaning, degraded-mode fallback.
            </li>
            <li>
              <strong>Double edges or drifting walls:</strong> calibration / time sync / ego-motion error → bias
              growing with speed or yaw → targetless or target calibration, timestamp alignment, motion
              compensation.
            </li>
          </ul>
          <div className="playbook-callout">
            <ShieldAlert size={16} aria-hidden="true" />
            <p>
              When a bug “only happens in rain”, “only near reflective signs”, or “only at speed”, stop tuning the
              detector. Check the physics, the preprocessing and timing chain, and the validation coverage that
              missed it.
            </p>
          </div>
        </section>

        <section className="panel playbook-lens">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Self-check</p>
              <h2>You understand a LiDAR concept when…</h2>
            </div>
            <CheckCircle2 size={18} className="muted" aria-hidden="true" />
          </div>
          <ul className="playbook-checklist">
            {READINESS.map((item) => (
              <li key={item}>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="panel-note">
            Every numeric claim in LiDARLab is conditioned and sourced. Original SVG figures, plots, and synthetic
            renders are CC BY 4.0; code is MIT. Citations link out to papers, standards, docs, and datasets.
          </p>
        </section>
      </div>

      {tracks.map((track) => (
        <section className="panel" key={track.id}>
          <div className="panel-head">
            <div>
              <p className="eyebrow">Interview track · {track.audience}</p>
              <h2>{track.name}</h2>
            </div>
            <Target size={18} className="muted" aria-hidden="true" />
          </div>
          <p className="panel-note">{track.description}</p>
          <div className="playbook-practice-grid">
            {track.weeks.map((week) => (
              <article className="playbook-practice-card" key={week.week}>
                <span className="playbook-practice-icon">W{week.week}</span>
                <div>
                  <strong>{week.title}</strong>
                  <p>{week.focus}</p>
                  <p className="panel-note">
                    Outcome: {week.outcome}
                    {week.hardwareOptional ? ` · ${week.hardwareOptional}` : ''}
                  </p>
                  <div className="tag-row">
                    {week.families.map((familyId) => (
                      <Link key={familyId} to={`/learn?family=${familyId}`} className="tag">
                        #{familyId}
                      </Link>
                    ))}
                    {week.labs.map((labId) => (
                      <Link key={labId} to={`/labs/${labs.find((lab) => lab.id === labId)?.kind ?? 'code'}/${labId}`} className="tag">
                        lab:{labId}
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Practice routes</p>
            <h2>Turn the method into reps</h2>
          </div>
          <ArrowRight size={18} className="muted" aria-hidden="true" />
        </div>
        <div className="playbook-practice-grid">
          {PRACTICE_LINKS.map(({ to, icon: Icon, title, body }) => (
            <Link key={to} to={to} className="playbook-practice-card">
              <span className="playbook-practice-icon">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{body}</p>
              </div>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </div>
        <p className="panel-note">
          Recalling an answer in your mind before revealing is the core exercise: it trains retrieval, exposes gaps, and makes
          the rubric meaningful. Check the rubric self-check after revealing, then grade yourself honestly.
        </p>
      </section>
    </div>
  );
}
