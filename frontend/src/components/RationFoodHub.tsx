"use client";

import { useState } from "react";
import { statesAndUnionTerritories } from "@/lib/states";

const services = [
  ["New ration card", "Apply through the relevant state Public Distribution System portal. Eligibility and income rules are state-specific.", "https://nfsa.gov.in/portal/State_Food_Portals"],
  ["Application status", "Use the state PDS portal with the application details requested there.", "https://nfsa.gov.in/portal/State_Food_Portals"],
  ["Download or correction", "Find digital card, name, address and family-detail services on your state portal.", "https://nfsa.gov.in/portal/State_Food_Portals"],
  ["Add or remove a family member", "Household changes are processed under state verification rules.", "https://nfsa.gov.in/portal/State_Food_Portals"],
  ["One Nation One Ration Card", "Eligible NFSA beneficiaries can access entitled food grains at participating Fair Price Shops outside their home location, subject to authentication and system availability.", "https://nfsa.gov.in/"],
  ["Food distribution information", "Check public distribution information and current NFSA guidance.", "https://nfsa.gov.in/"],
  ["Fair Price Shop locator", "Use the official directory or state food portal to find participating shops.", "https://nfsa.gov.in/"],
  ["Ration grievance", "Submit and track grievances through the relevant official grievance channel.", "https://pgportal.gov.in/"],
];

const documents = [
  "Aadhaar cards of household members, where required",
  "Proof of residence",
  "Identity proof",
  "Family details",
  "Passport-size photographs, if required",
  "Mobile number",
  "Income or eligibility certificate if the state requires it",
  "Existing ration card or surrender/deletion certificate, if applicable",
];

export default function RationFoodHub() {
  const [state, setState] = useState("West Bengal");
  const [search, setSearch] = useState("");
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);

  const filteredServices = services.filter(([name, description]) =>
    `${name} ${description}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">RATION & FOOD SERVICES</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Food security, made easier to navigate.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Find ration-card services, understand One Nation One Ration Card (ONORC), prepare typical documents and continue through official portals.</p>
        <div className="mt-5 flex flex-wrap gap-2"><a href="https://nfsa.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-4 py-2.5 text-sm font-semibold text-slate-950">National Food Security Portal</a><a href="https://dfpd.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm text-slate-100">Food & Public Distribution</a></div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <div className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Find your state service</h3>
          <label className="block text-xs text-slate-400">State / Union Territory
            <select value={state} onChange={(event) => setState(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{statesAndUnionTerritories.map((item) => <option key={item}>{item}</option>)}</select>
          </label>
          <label className="block text-xs text-slate-400">Search ration services
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="Apply, correct, ONORC..." />
          </label>
          <p className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">Eligibility, income limits, documents, fees and processing differ by state. {state} is selected; use its official PDS portal for current rules.</p>
          <a href="https://nfsa.gov.in/portal/State_Food_Portals" target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-orange-400/25 px-3 py-2.5 text-center text-xs text-orange-300">Find {state} PDS portal</a>
        </div>

        <section className="space-y-3">
          <div><p className="text-xs text-orange-300">SERVICE DIRECTORY</p><h3 className="mt-1 text-xl font-bold">{filteredServices.length} services</h3></div>
          {filteredServices.map(([name, description, url]) => <article key={name} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-4"><div className="max-w-3xl"><h4 className="font-medium">{name}</h4><p className="mt-1 text-sm leading-6 text-slate-400">{description}</p></div><a href={url} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">Open official portal</a></article>)}
          {!filteredServices.length && <p className="rounded-xl border border-white/10 p-5 text-sm text-slate-400">No services match that search.</p>}
        </section>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Typical new ration-card checklist</h3>
          <p className="mt-2 text-xs text-slate-500">{selectedDocuments.length} of {documents.length} marked ready. This is a preparation aid, not the state application’s final list.</p>
          <div className="mt-4 space-y-2">{documents.map((document) => <label key={document} className="flex items-start gap-3 rounded-xl border border-white/8 p-3 text-sm text-slate-300"><input type="checkbox" checked={selectedDocuments.includes(document)} onChange={() => setSelectedDocuments((current) => current.includes(document) ? current.filter((item) => item !== document) : [...current, document])} className="mt-0.5 accent-orange-400" />{document}</label>)}</div>
          <button type="button" onClick={() => setSelectedDocuments([])} className="mt-3 text-xs text-orange-300">Reset checklist</button>
        </div>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">ONORC: portability guidance</h3>
          <ol className="mt-3 list-inside list-decimal space-y-2 text-sm leading-6 text-slate-400">
            <li>Confirm that the household has an eligible NFSA ration card.</li>
            <li>Visit a participating Fair Price Shop at the destination and request the entitled ration.</li>
            <li>Complete the authentication method supported at that shop; availability may vary.</li>
            <li>If authentication fails, ask the shop or state food department for an alternate process and lodge a grievance if needed.</li>
          </ol>
          <p className="mt-3 text-xs leading-5 text-slate-500">Do not share an Aadhaar OTP with an agent. This page does not verify ration-card status or locate a live shop.</p>
          <div className="mt-4 flex flex-wrap gap-2"><a href="https://nfsa.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">NFSA / ONORC</a><a href="https://pgportal.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300">CPGRAMS grievance</a></div>
        </div>
      </section>

      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">Jan Kalyan AI provides guidance and links only. It does not issue ration cards, check application status, confirm entitlement, or submit a food-distribution grievance. Confirm current eligibility and procedures with the selected state’s food department.</div>
    </div>
  );
}
