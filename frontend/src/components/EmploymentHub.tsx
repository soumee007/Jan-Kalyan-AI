"use client";

import { useMemo, useState } from "react";
import { BriefcaseBusiness, CheckCircle2, FileText, GraduationCap, ShieldCheck } from "lucide-react";
import { statesAndUnionTerritories } from "@/lib/states";

const pathways = [
  {
    name: "Government jobs",
    description: "Search recruitment notices from central and state authorities. No live vacancy feed is connected.",
    portal: "UPSC",
    url: "https://upsc.gov.in/",
    criteria: "Nationality, age on the notice cut-off date, qualification, subjects, marks, category, domicile, physical standards and selection rules are post-specific.",
    documents: ["Recent photograph and signature", "Date-of-birth proof", "Required education certificates and marksheets", "Category/EWS/PwBD/domicile certificates when claiming applicable provisions", "Experience or technical certificates if required"],
    qualifications: ["class8", "class10", "class12", "iti", "diploma", "graduate", "postgraduate"],
  },
  {
    name: "Employment registration",
    description: "Get registration guidance and connect to free job-matching and counselling services.",
    portal: "National Career Service",
    url: "https://www.ncs.gov.in/",
    criteria: "Jobseekers can register with NCS. Employment services are free; registration does not guarantee a job.",
    documents: ["Mobile number and email", "Identity and date-of-birth proof as requested", "Education and skill details", "Resume or experience details if available"],
    qualifications: ["class8", "class10", "class12", "iti", "diploma", "graduate", "postgraduate"],
  },
  {
    name: "West Bengal Employment Bank",
    description: "State employment-exchange registration guidance for West Bengal residents.",
    portal: "Employment Bank",
    url: "https://employmentbankwb.gov.in/",
    criteria: "For West Bengal jobseekers. Registration conditions, renewal and upload requirements are set by the state portal; check current instructions before submitting.",
    documents: ["Date-of-birth proof", "Residence proof", "Educational certificates", "Caste certificate if applicable", "Disability certificate if applicable"],
    qualifications: ["class8", "class10", "class12", "iti", "diploma", "graduate", "postgraduate"],
    stateOnly: "West Bengal",
  },
  {
    name: "Apprenticeships (NAPS)",
    description: "Explore apprenticeship training through registered establishments and trades.",
    portal: "Apprenticeship India",
    url: "https://www.apprenticeshipindia.gov.in/",
    criteria: "Minimum age is generally 14 years (18 for hazardous trades); trade-specific education, prior apprenticeship, employer selection and contract conditions apply.",
    documents: ["Identity and date-of-birth proof", "Education/ITI/vocational certificate", "Bank account details for stipend", "Category certificate if relevant", "Medical fitness evidence if the trade requires it"],
    qualifications: ["class8", "class10", "class12", "iti", "diploma"],
  },
  {
    name: "Graduate apprenticeships (NATS)",
    description: "Guidance for eligible graduate, diploma and vocational candidates.",
    portal: "NATS",
    url: "https://nats.education.gov.in/",
    criteria: "Eligible disciplines and qualification dates vary. Published guidance describes recent graduates; check the current opportunity and scheme rules, including prior training and work experience.",
    documents: ["Aadhaar and active mobile/email as required", "Photograph", "Qualifying degree/provisional certificate", "Aadhaar-mapped bank proof", "Bank passbook or statement"],
    qualifications: ["diploma", "graduate", "postgraduate"],
  },
  {
    name: "Skill India training",
    description: "Discover vocational training and certification through the Skill India Digital Hub.",
    portal: "Skill India Digital Hub",
    url: "https://www.skillindiadigital.gov.in/",
    criteria: "Age, education, category, prerequisites, training location, batch availability and assessment rules depend on the selected programme.",
    documents: ["Identity details and e-KYC as required by the portal", "Photograph", "Last education qualification", "Bank details only where a programme benefit requires them"],
    qualifications: ["class8", "class10", "class12", "iti", "diploma", "graduate", "postgraduate"],
  },
];

const qualificationOptions = [
  ["class8", "Class 8"],
  ["class10", "Class 10"],
  ["class12", "Class 12"],
  ["iti", "ITI"],
  ["diploma", "Diploma"],
  ["graduate", "Graduate"],
  ["postgraduate", "Postgraduate"],
];

const recruitmentPortals = [
  ["SSC", "https://ssc.gov.in/"],
  ["Railway Recruitment (RRB)", "https://www.rrbapply.gov.in/"],
  ["West Bengal PSC", "https://psc.wb.gov.in/"],
];

export default function EmploymentHub() {
  const [qualification, setQualification] = useState("class12");
  const [age, setAge] = useState("");
  const [state, setState] = useState("West Bengal");
  const [selectedPathway, setSelectedPathway] = useState("Employment registration");
  const [readyDocuments, setReadyDocuments] = useState<string[]>([]);
  const [expanded, setExpanded] = useState("Employment registration");
  const [careerGoal, setCareerGoal] = useState("Government service");
  const [resumeName, setResumeName] = useState("");
  const [resumeContact, setResumeContact] = useState("");
  const [resumeSkills, setResumeSkills] = useState("");
  const [resumeEducation, setResumeEducation] = useState("");
  const [resumeExperience, setResumeExperience] = useState("");
  const [showResume, setShowResume] = useState(false);

  const recommendations = useMemo(
    () => pathways.filter((pathway) => pathway.qualifications.includes(qualification) && (!("stateOnly" in pathway) || pathway.stateOnly === state)),
    [qualification, state],
  );
  const checklistPath = pathways.find((pathway) => pathway.name === selectedPathway) ?? pathways[1];

  function toggleDocument(document: string) {
    setReadyDocuments((current) =>
      current.includes(document) ? current.filter((item) => item !== document) : [...current, document],
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">EMPLOYMENT & CAREER HUB</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Your career. Your opportunities.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Explore verified government employment, registration, apprenticeship and skill-development portals. Get a preliminary pathway and service-specific document checklist.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[["Government jobs", "#government-jobs"], ["Employment registration", "#employment-registration"], ["Apprenticeships", "#apprenticeships"], ["Skill India", "#skill-india"]].map(([item, href]) => (
            <a key={item} href={href} className="rounded-xl border border-white/15 bg-black/10 p-4 text-sm font-medium hover:bg-white/10">{item}</a>
          ))}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <form onSubmit={(event) => event.preventDefault()} className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Build a career pathway</h3>
          <p className="text-xs leading-5 text-slate-400">Only broad profile details are used here; nothing is sent to a backend.</p>
          <label className="block text-xs text-slate-400">Highest qualification
            <select value={qualification} onChange={(event) => setQualification(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">
              {qualificationOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block text-xs text-slate-400">Age
            <input type="number" min="14" max="100" value={age} onChange={(event) => setAge(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="Optional" />
          </label>
          <label className="block text-xs text-slate-400">State
            <select value={state} onChange={(event) => setState(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">
              {statesAndUnionTerritories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="block text-xs text-slate-400">Career interest
            <select value={careerGoal} onChange={(event) => setCareerGoal(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">
              <option>Government service</option><option>Technical work</option><option>Apprenticeship</option><option>Skill training</option>
            </select>
          </label>
          <div className="rounded-xl border border-orange-400/15 bg-orange-400/5 p-3 text-xs leading-5 text-orange-100">Preliminary suggestions for {state}{age ? `, age ${age}` : ""}. Each vacancy or programme has its own legal eligibility rules and cut-off dates.</div>
        </form>

        <div className="space-y-4">
          <div className="flex items-center gap-2"><BriefcaseBusiness className="text-orange-300" size={20} /><h3 className="text-xl font-bold">Suggested pathways</h3></div>
          {recommendations.map((pathway) => (
            <article id={pathway.name === "Government jobs" ? "government-jobs" : pathway.name === "Employment registration" ? "employment-registration" : pathway.name === "Apprenticeships (NAPS)" ? "apprenticeships" : pathway.name === "Skill India training" ? "skill-india" : pathway.name.toLowerCase().replaceAll(" ", "-")} key={pathway.name} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h4 className="font-semibold">{pathway.name}</h4><p className="mt-2 text-sm text-slate-400">{pathway.description}</p></div>
                <button type="button" onClick={() => setExpanded((current) => current === pathway.name ? "" : pathway.name)} className="rounded-lg border border-orange-400/30 px-3 py-2 text-xs text-orange-300">{expanded === pathway.name ? "Hide criteria" : "Eligibility & documents"}</button>
              </div>
              {expanded === pathway.name && <div className="mt-4 grid gap-4 border-t border-white/8 pt-4 md:grid-cols-2">
                <div><h5 className="text-sm font-medium">Criteria to check</h5><p className="mt-2 text-sm leading-6 text-slate-400">{pathway.criteria}</p></div>
                <div><h5 className="text-sm font-medium">Prepare these documents</h5><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">{pathway.documents.map((document) => <li key={document}>{document}</li>)}</ul></div>
              </div>}
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={pathway.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">Open {pathway.portal}</a>
                <button type="button" onClick={() => { setSelectedPathway(pathway.name); setReadyDocuments([]); document.getElementById("employment-checklist")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300">Make checklist</button>
              </div>
            </article>
          ))}
          {!recommendations.length && <p className="rounded-xl border border-white/10 p-5 text-sm text-slate-400">No pathway data is available for this qualification yet. Browse the official services below.</p>}
        </div>
      </section>

      <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
        <h3 className="font-semibold">Recruitment authorities</h3>
        <p className="mt-2 text-sm text-slate-400">Check current notifications, application windows and post-specific eligibility directly with each authority.</p>
        <div className="mt-4 flex flex-wrap gap-2">{recruitmentPortals.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">{name}</a>)}</div>
      </section>

      <section id="employment-checklist" className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs text-orange-300">DOCUMENT ASSISTANT</p><h3 className="mt-1 text-lg font-semibold">{checklistPath.name} checklist</h3></div>
          <label className="text-xs text-slate-400">Service
            <select value={selectedPathway} onChange={(event) => { setSelectedPathway(event.target.value); setReadyDocuments([]); }} className="ml-2 rounded-lg border border-white/10 bg-[#07111f] p-2 text-slate-200">
              {pathways.map((pathway) => <option key={pathway.name}>{pathway.name}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">{readyDocuments.length} of {checklistPath.documents.length} marked ready · Checklist progress is stored only for this page session.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">{checklistPath.documents.map((document) => <label key={document} className="flex items-start gap-3 rounded-xl border border-white/8 p-3 text-sm text-slate-300">
          <input type="checkbox" checked={readyDocuments.includes(document)} onChange={() => toggleDocument(document)} className="mt-0.5 accent-orange-400" />{document}
        </label>)}</div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><div className="flex items-center gap-2"><GraduationCap className="text-orange-300" size={19} /><h3 className="font-semibold">Career roadmap</h3></div><ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-slate-400"><li>Confirm qualification, age and any required subject or technical criteria.</li><li>Register with NCS or the applicable state employment exchange.</li><li>Compare relevant training and apprenticeship options.</li><li>Prepare only the documents requested by the official notice.</li></ol><p className="mt-3 text-xs text-slate-500">Career goal selected: {careerGoal}. This roadmap is general guidance, not an AI-generated decision.</p></div>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><div className="flex items-center gap-2"><ShieldCheck className="text-orange-300" size={19} /><h3 className="font-semibold">Trust & safety</h3></div><p className="mt-3 text-sm leading-6 text-slate-400">No vacancy, deadline, salary or training seat is represented as live. The links go to official portals; do not pay an agent for a job or recruitment registration unless an official notice explicitly requires a fee.</p><p className="mt-3 flex items-center gap-2 text-xs text-emerald-300"><CheckCircle2 size={15} />NCS employment services are free.</p></div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={(event) => { event.preventDefault(); setShowResume(true); }} className="space-y-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <div className="flex items-center gap-2"><FileText className="text-orange-300" size={19} /><h3 className="font-semibold">Resume draft builder</h3></div>
          <p className="text-xs leading-5 text-slate-500">Creates a simple local preview only. Nothing is uploaded or saved; government applications may use their own forms instead of a resume.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input aria-label="Full name" value={resumeName} onChange={(event) => setResumeName(event.target.value)} className="rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Full name" />
            <input aria-label="Contact details" value={resumeContact} onChange={(event) => setResumeContact(event.target.value)} className="rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Email or phone (optional)" />
          </div>
          <input aria-label="Education" value={resumeEducation} onChange={(event) => setResumeEducation(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Education and passing year" />
          <textarea aria-label="Skills" value={resumeSkills} onChange={(event) => setResumeSkills(event.target.value)} rows={2} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Skills, separated by commas" />
          <textarea aria-label="Experience and projects" value={resumeExperience} onChange={(event) => setResumeExperience(event.target.value)} rows={2} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Experience, internships or projects" />
          <button className="rounded-lg bg-orange-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Preview resume</button>
        </form>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Resume preview</h3>
          {showResume ? <div className="mt-4 space-y-3 rounded-xl border border-white/8 bg-[#07111f] p-4"><h4 className="text-lg font-bold">{resumeName || "Your name"}</h4>{resumeContact && <p className="text-xs text-slate-400">{resumeContact}</p>}<div><p className="text-xs font-semibold text-orange-300">EDUCATION</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">{resumeEducation || "Add your qualification and passing year."}</p></div><div><p className="text-xs font-semibold text-orange-300">SKILLS</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">{resumeSkills || "Add relevant technical and soft skills."}</p></div><div><p className="text-xs font-semibold text-orange-300">EXPERIENCE & PROJECTS</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">{resumeExperience || "Add work, internship or project details."}</p></div></div> : <p className="mt-3 text-sm text-slate-400">Fill in the template and select Preview resume. Review all details before using them in an application.</p>}
        </div>
      </section>
    </div>
  );
}
