import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FlaskConical, ShieldCheck } from "lucide-react";

const engines = [
  {
    name: "Predictive analytics",
    method: "Compare a seasonal-naive baseline with exponential smoothing and, when history supports it, SARIMA or feature-based models. Use chronological holdouts and rolling-origin backtests; report MAE, RMSE, bias and interval coverage by horizon.",
    status: "The prototype offers a statistical grievance forecast. Forecasts are not calibrated and must be withheld when history is insufficient. Scholarship and document forecasts need their own authorized records.",
  },
  {
    name: "District intelligence and GIS",
    method: "Join aggregate demand to versioned administrative boundaries using verified district identifiers. Compare absolute volume with valid population or service-access rates; assess spatial autocorrelation and hotspots only when assumptions and denominators are defensible.",
    status: "No verified boundary file or validated district-code join is connected. The dashboard deliberately shows an unavailable state instead of drawing an invented map or hotspot.",
  },
  {
    name: "Root-cause investigation",
    method: "Standardize labels and timestamps, identify repeated patterns, reconstruct workflow stages, and retain counts, periods, evidence and alternative explanations. Semantic clustering is a future experiment requiring appropriately protected text data.",
    status: "Current patterns use reportable aggregate categories. An association is not a cause; verification requires independent operational evidence and human investigation.",
  },
  {
    name: "Explainable recommendations",
    method: "Tie each proposed investigation to source metrics, time window, evidence volume, uncertainty, alternative explanations and an authorized review decision. Track outcomes before evaluating usefulness.",
    status: "Recommendations are suggestions for human review, never automatic decisions. Staff assignment and outcome tracking require authorized workflow data not currently configured.",
  },
  {
    name: "Fair performance benchmarking",
    method: "Publish metric definitions and denominators; compare like responsibilities and periods; disclose case mix, workload, transfers, data completeness and SLA differences. Show component measures rather than an unvalidated composite ranking.",
    status: "Some aggregate counts and resolution durations are available. SLA rules, staffing and case-mix adjustments are missing, so rankings would be misleading and are not produced.",
  },
  {
    name: "Multilingual analytics copilot",
    method: "Map a question to an allowlisted structured plan, enforce server-side permissions, construct parameterized read-only queries, apply privacy thresholds, and return source, timestamp, filters and calculation details.",
    status: "The prototype maps supported questions to predefined metrics; it does not execute arbitrary model-generated SQL. Evaluate intent, filters, result correctness, language parity and access-control cases.",
  },
];

const experiments = [
  {
    title: "Forecast comparison",
    goal: "Test whether a statistical model improves on a simple seasonal baseline for weekly grievance demand.",
    evaluation: "Chronological backtesting; MAE, RMSE, bias and interval coverage across horizons and supported groups.",
  },
  {
    title: "District hotspot validation",
    goal: "Test whether district patterns remain meaningful after boundary, population and data-quality checks.",
    evaluation: "Validated geographic joins, spatial significance, stability over time and expert review.",
  },
  {
    title: "Repeated complaint detection",
    goal: "Compare category/time rules with multilingual semantic similarity when approved, de-identified text is available.",
    evaluation: "Precision, recall, F1 and independent human review on a labelled test set.",
  },
  {
    title: "Recommendation usefulness",
    goal: "Measure whether authorized reviewers can verify and use evidence-backed investigation suggestions.",
    evaluation: "Evidence completeness, reviewer usefulness, decision reasons and observed outcomes.",
  },
  {
    title: "Copilot correctness",
    goal: "Test supported Bengali, Hindi and English questions against known query plans and authorized data.",
    evaluation: "Intent, metric, filter, result and permission correctness; include ambiguous and unsupported requests.",
  },
  {
    title: "Benchmark fairness",
    goal: "Compare raw department measures with stratified comparisons that account for workload and case mix.",
    evaluation: "Metric reproducibility, sensitivity to assumptions and agreement with qualified reviewers.",
  },
];

const sources = [
  { name: "DARPG and CPGRAMS", url: "https://www.darpg.gov.in/", note: "Published grievance material; access to operational case records is not implied." },
  { name: "National Scholarship Portal", url: "https://scholarships.gov.in/onoza/Public", note: "Public aggregate context; individual application data requires authorization." },
  { name: "Open Government Data Platform", url: "https://data.gov.in/", note: "Check each dataset's licence, metadata, update frequency and permitted reuse." },
  { name: "Local Government Directory", url: "https://data.gov.in/catalog/local-government-directory-lgd", note: "Use current standardized administrative identifiers when joining data." },
  { name: "District boundary dataset", url: "https://nwdp.nwic.gov.in/dataset/district-boundary", note: "Verify version, source, licensing and district-code coverage before use." },
  { name: "DPDP Rules notification", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014&lang=1&reg=3", note: "Confirm applicable legal requirements and commencement dates for deployment." },
];

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#0c1a2b] p-5 md:p-6">
      <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function AnalyticsResearchPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link href="/dashboard/analytics" className="inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200">
        <ArrowLeft size={16} /> Back to Intelligence Analytics
      </Link>

      <header className="rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-[#102f55] via-[#123854] to-[#0c1a2b] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">RESEARCH BLUEPRINT · NOT A RESULTS CLAIM</p>
        <h1 className="mt-3 text-3xl font-bold md:text-4xl">Intelligence Analytics 2.0</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Research and methodology for explainable, privacy-preserving predictive governance intelligence across multilingual public services.
          Proposed methods and targets below are not evidence that an experiment has succeeded.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Research question">
          <p className="text-sm leading-6 text-slate-300">
            How can forecasting, geospatial analysis and explainable decision support help administrators detect service-demand patterns earlier,
            investigate possible bottlenecks and improve grievance and scholarship services without compromising privacy or fairness?
          </p>
          <p className="mt-4 text-xs leading-5 text-slate-400">
            Research contribution: connect descriptive, diagnostic, predictive and prescriptive analysis through traceable evidence and human review.
            The project does not claim that public-sector AI analytics are new; it studies how these capabilities can work together responsibly.
          </p>
        </Panel>
        <Panel title="Evidence-to-action workflow">
          <ol className="space-y-2 text-sm text-slate-300">
            {[
              "Use public aggregate or authorized operational sources with recorded provenance.",
              "Validate, standardize and minimize data before analysis.",
              "Calculate documented metrics and test models against baselines.",
              "Explain uncertainty and limitations with every finding.",
              "Require an authorized human to review any suggested action.",
              "Save report periods, filters, source snapshots and calculation versions.",
            ].map((step, index) => (
              <li key={step} className="flex gap-3"><span className="text-cyan-300">{String(index + 1).padStart(2, "0")}</span><span>{step}</span></li>
            ))}
          </ol>
        </Panel>
      </div>

      <Panel title="Six research engines">
        <div className="grid gap-4 md:grid-cols-2">
          {engines.map((engine) => (
            <article key={engine.name} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
              <h3 className="font-semibold text-slate-100">{engine.name}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">{engine.method}</p>
              <p className="mt-3 border-l-2 border-amber-300/50 pl-3 text-xs leading-5 text-amber-100/80">{engine.status}</p>
            </article>
          ))}
        </div>
      </Panel>

      <Panel title="Research experiments and evaluation">
        <p className="mb-4 text-sm leading-6 text-slate-400">
          These are proposed experiments, not completed evaluations. Use only suitable, authorized datasets; publish actual results even when targets are not met.
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {experiments.map((experiment) => (
            <article key={experiment.title} className="rounded-xl border border-white/8 p-4">
              <h3 className="font-medium text-slate-100">{experiment.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{experiment.goal}</p>
              <p className="mt-3 text-xs leading-5 text-cyan-100/80"><strong>Evaluate:</strong> {experiment.evaluation}</p>
            </article>
          ))}
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Data availability and provenance">
          <div className="space-y-3 text-sm leading-6 text-slate-300">
            <p><strong className="text-white">Current prototype:</strong> persisted grievance records only; not connected to CPGRAMS, NSP or another government API.</p>
            <p><strong className="text-white">Not configured:</strong> scholarship applications, document verification, official boundary files, population denominators, SLA rules and department staffing data.</p>
            <p><strong className="text-white">Before integration:</strong> verify source authority, licence, update frequency, identifiers, coverage and permitted use. Keep synthetic test data isolated and visibly labelled.</p>
            <p className="text-xs text-slate-500">A public dashboard or dataset does not grant access to individual operational records.</p>
          </div>
        </Panel>
        <Panel title="Privacy, fairness and accountability">
          <ul className="space-y-2 text-sm leading-6 text-slate-300">
            <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-emerald-300" />Return aggregate analytics only; withhold small groups and exclude direct identifiers.</li>
            <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-emerald-300" />Enforce role and data scope on the server; current analytics access is admin-only and lacks department or district scoping. Audit access without recording sensitive complaint contents.</li>
            <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-emerald-300" />Disclose case mix, denominator, missing data and model uncertainty; do not imply correlation proves causation.</li>
            <li className="flex gap-2"><ShieldCheck size={16} className="mt-1 shrink-0 text-emerald-300" />No AI-only denial, penalty or allocation decision. Consequential actions require authorized human approval.</li>
          </ul>
          <p className="mt-3 text-xs leading-5 text-slate-500">Differential privacy is a research extension, not currently implemented. Legal and retention requirements must be reviewed before deployment.</p>
        </Panel>
      </div>

      <Panel title="Flagship experiment: from demand pattern to reviewed action">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["01", "Ingest", "Load verified historical grievance records with source and quality metadata."],
            ["02", "Aggregate", "Group by date, category and validated district identifier where available."],
            ["03", "Analyze", "Test temporal and geographic patterns; compare forecasts with a baseline."],
            ["04", "Explain", "Record evidence, uncertainty, alternatives and known limitations."],
            ["05", "Review", "Let an authorized human accept, reject or modify an investigation suggestion."],
            ["06", "Evaluate", "Measure forecast and review outcomes against pre-defined criteria."],
            ["07", "Report", "Generate a reproducible report from a saved source snapshot and filters."],
            ["08", "Disclose", "Separate public aggregates from authorized operational data and state gaps."],
          ].map(([number, title, description]) => (
            <article key={number} className="rounded-xl border border-white/8 p-4">
              <p className="text-xs font-semibold text-orange-300">{number} · {title}</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">{description}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-amber-100/80">
          <FlaskConical size={15} className="mt-0.5 shrink-0" />
          This experiment can only produce operational district findings after approved records and verified boundary data are available.
        </p>
      </Panel>

      <Panel title="Reference starting points">
        <p className="mb-3 text-sm leading-6 text-slate-400">
          Sources listed in the proposal are starting points for verification, not connected data feeds. Review the current edition, licence and metadata before citing or importing.
        </p>
        <ul className="divide-y divide-white/8">
          {sources.map((source) => (
            <li key={source.name} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-cyan-300 hover:text-cyan-200">
                {source.name}<ArrowUpRight size={13} />
              </a>
              <span className="max-w-2xl text-xs leading-5 text-slate-500">{source.note}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <footer className="rounded-xl border border-white/8 p-4 text-xs leading-5 text-slate-500">
        Research objectives, hypotheses, experiments and success criteria are proposals. Do not represent national government statistics, synthetic examples or proposed targets as Jan Kalyan AI operational results.
      </footer>
    </div>
  );
}
