"use client";

import { useState, type FormEvent } from "react";
import { statesAndUnionTerritories } from "@/lib/states";

const guidanceServices = [
  {
    name: "Police complaint and FIR guidance",
    detail: "Understand the difference between an FIR, a complaint and a general application; get acknowledgement and local police-station guidance.",
    url: "https://digitalpolice.gov.in/",
    documents: ["Incident date, time and location", "Clear factual description", "Relevant evidence or witness details, if safe and appropriate", "Identity/contact information only when submitting to the official authority"],
  },
  {
    name: "Cybercrime reporting",
    detail: "Report online financial fraud, UPI fraud, impersonation, harassment, identity theft and other cybercrime through the national portal.",
    url: "https://cybercrime.gov.in/",
    documents: ["Incident timeline and platform details", "Transaction/reference details for financial fraud", "Screenshots or evidence requested by the portal"],
  },
  {
    name: "RTI application",
    detail: "Request information held by a public authority under the Right to Information Act, subject to statutory provisions and exemptions.",
    url: "https://rtionline.gov.in/",
    documents: ["Correct public authority", "Specific information requested", "Fee or exemption details as applicable"],
  },
  {
    name: "Government grievance (CPGRAMS)",
    detail: "Submit and track grievances about government service delivery; appeals are available where the facility and rules apply.",
    url: "https://pgportal.gov.in/",
    documents: ["Department/service details", "Factual description and relevant dates", "Earlier reference numbers or supporting records if available"],
  },
  {
    name: "Free legal aid",
    detail: "Find legal aid eligibility, legal services institutions and consultation through NALSA and related authorities.",
    url: "https://nalsa.gov.in/legal-aid/",
    documents: ["Issue summary", "Relevant notices or case documents", "Eligibility evidence requested by the legal services authority"],
  },
];

export default function ComplaintsLegalHub() {
  const [state, setState] = useState("West Bengal");
  const [authorityLevel, setAuthorityLevel] = useState("central");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [incidentType, setIncidentType] = useState("Police complaint");
  const [department, setDepartment] = useState("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [draft, setDraft] = useState("");

  function makeDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (subject.trim().length < 3 || details.trim().length < 15) {
      setDraft("Enter a short subject and at least 15 characters of factual details to prepare a draft.");
      return;
    }
    if (incidentType === "RTI application" && !department.trim()) {
      setDraft("Select or enter the public authority that holds the information before drafting an RTI request.");
      return;
    }
    setDraft(`${incidentType}${department.trim() ? `\nTo: ${department.trim()}` : ""}\nSubject: ${subject.trim()}\n\n${details.trim()}\n\nPlease verify the correct authority and review this draft before submitting it through an official channel.`);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">COMPLAINTS & LEGAL ASSISTANCE</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Know where to report. Know where to get help.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Find official police, cybercrime, RTI, government grievance and legal-aid services. Prepare a local draft without implying it has been filed.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3"><a href="tel:112" className="rounded-xl border border-red-300/20 bg-red-500/10 p-4"><p className="text-xs text-red-200">Immediate police emergency</p><p className="mt-1 text-2xl font-bold">112</p></a><a href="tel:1930" className="rounded-xl border border-orange-300/20 bg-orange-400/10 p-4"><p className="text-xs text-orange-100">Cyber financial fraud helpline</p><p className="mt-1 text-2xl font-bold">1930</p></a><a href="tel:15100" className="rounded-xl border border-white/15 bg-black/10 p-4"><p className="text-xs text-slate-200">NALSA legal-aid helpline</p><p className="mt-1 text-2xl font-bold">15100</p></a></div>
        <p className="mt-3 text-xs leading-5 text-amber-100">For immediate danger call 112. For online financial fraud, contact 1930 promptly and report through the official cybercrime portal. Do not enter OTPs, passwords or bank credentials here.</p>
      </section>

      <section className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Service location</h3>
          <label className="block text-xs text-slate-400">State / Union Territory<select value={state} onChange={(event) => setState(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{statesAndUnionTerritories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <p className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">Police station contacts and state grievance procedures vary. For {state}, use the relevant state authority or government directory. This module does not register a police complaint.</p>
          <a href="https://www.igod.gov.in/" target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-orange-400/25 px-3 py-2.5 text-center text-xs text-orange-300">Find official state websites</a>
        </aside>

        <section className="space-y-3">
          <div><p className="text-xs text-orange-300">OFFICIAL HELP & REPORTING</p><h3 className="mt-1 text-xl font-bold">Choose a service</h3></div>
          {guidanceServices.map((service) => <article key={service.name} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div className="max-w-3xl"><h4 className="font-semibold">{service.name}</h4><p className="mt-2 text-sm leading-6 text-slate-400">{service.detail}</p></div><button type="button" onClick={() => setExpanded((current) => current === service.name ? null : service.name)} className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">{expanded === service.name ? "Hide guidance" : "Documents & steps"}</button></div>
            {expanded === service.name && <div className="mt-4 grid gap-4 border-t border-white/8 pt-4 md:grid-cols-2"><div><h5 className="text-sm font-medium">Prepare / check</h5><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">{service.documents.map((document) => <li key={document}>{document}</li>)}</ul></div><div><h5 className="text-sm font-medium">Next steps</h5><ol className="mt-2 list-inside list-decimal space-y-1 text-sm leading-6 text-slate-400"><li>Review the authority’s current instructions and confirm it handles your issue.</li><li>Submit directly through the official portal or designated office.</li><li>Save the acknowledgement/reference number and use the same portal to track status.</li></ol></div></div>}
            <a href={service.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">Open official service</a>
          </article>)}
        </section>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={makeDraft} className="space-y-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Draft a complaint or RTI request</h3><p className="text-xs leading-5 text-slate-500">The draft is generated locally in this page only. It is not legal advice and is not submitted to any authority.</p>
          <label className="block text-xs text-slate-400">Draft type<select value={incidentType} onChange={(event) => setIncidentType(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option>Police complaint</option><option>Municipal / service complaint</option><option>RTI application</option><option>CPGRAMS grievance</option></select></label>
          {incidentType === "RTI application" && <>
            <label className="block text-xs text-slate-400">Public authority level<select value={authorityLevel} onChange={(event) => setAuthorityLevel(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="central">Central Government authority</option><option value="state">State / local authority</option></select></label>
            <div className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">{authorityLevel === "central" ? "The RTI Online portal accepts requests for Central Government public authorities." : `State/local RTI applications use the prescribed state procedure. The central RTI Online portal does not accept requests for ${state} state authorities.`}</div>
          </>}
          <input value={department} onChange={(event) => setDepartment(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Authority / department (required for RTI)" />
          <input value={subject} onChange={(event) => setSubject(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Short subject" />
          <textarea value={details} onChange={(event) => setDetails(event.target.value)} rows={5} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder={incidentType === "RTI application" ? "State the specific records or information you are requesting. Avoid unnecessary personal data." : "Describe facts, dates and the action requested. Avoid sharing sensitive details here."} />
          <button className="rounded-lg bg-orange-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Create local draft</button>
        </form>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Draft preview</h3>{draft ? <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-white/8 bg-[#07111f] p-4 text-sm leading-6 text-slate-300">{draft}</pre> : <p className="mt-3 text-sm text-slate-400">A draft will appear here. Review it carefully and submit through the correct authority’s portal.</p>}
          <div className="mt-5 space-y-2 border-t border-white/8 pt-4 text-xs leading-5 text-slate-500"><p><strong className="text-slate-300">RTI:</strong> The central RTI Online portal is for Central Government public authorities. State RTI applications use the respective state procedure.</p><p><strong className="text-slate-300">CPGRAMS:</strong> Keep the official registration ID to track a grievance or appeal where available.</p><p><strong className="text-slate-300">Legal aid:</strong> Eligibility is defined by the Legal Services Authorities Act and the legal-services authority; this page does not determine it.</p></div>
          {incidentType === "RTI application" && (authorityLevel === "central" ? <a href="https://rtionline.gov.in/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">Central RTI Online portal</a> : <a href="https://www.igod.gov.in/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">Find the state / local authority on IGOD</a>)}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <a href="https://pgportal.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">CPGRAMS status and appeal</h3><p className="mt-2 text-sm text-slate-400">Track a grievance using its official registration ID; appeal options depend on the grievance and current portal rules.</p></a>
        <a href="https://nalsa.gov.in/legal-aid/" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">NALSA legal aid</h3><p className="mt-2 text-sm text-slate-400">Find legal aid eligibility, state/district legal services institutions and available support.</p></a>
      </section>
      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">This directory does not file or track complaints, provide legal advice, verify incidents, or guarantee a police/department response. Contact emergency services directly when needed.</div>
    </div>
  );
}
