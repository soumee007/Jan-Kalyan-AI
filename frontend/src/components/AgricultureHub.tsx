"use client";

import { useMemo, useState } from "react";
import { Leaf, Search, Tractor } from "lucide-react";
import { statesAndUnionTerritories } from "@/lib/states";

type FarmerScheme = {
  name: string;
  benefit: string;
  criteria: string;
  documents: string[];
  url: string;
  requiresLand?: boolean;
};

const schemes: FarmerScheme[] = [
  { name: "PM-KISAN", benefit: "₹6,000 annual assistance to eligible farmer families.", criteria: "Subject to land-record, beneficiary-family and exclusion rules. Specified government employees, income-tax payers and institutional landholders are among exclusions.", documents: ["Aadhaar/e-KYC", "Bank account details", "Land ownership or land-record details", "Active mobile number"], url: "https://pmkisan.gov.in/", requiresLand: true },
  { name: "PM Fasal Bima Yojana (PMFBY)", benefit: "Crop insurance for notified crops and risks under scheme rules.", criteria: "Check notified crop, area, season, enrolment window and current state instructions. Coverage and claims are not automatic.", documents: ["Identity and bank details", "Land/tenancy or cultivation evidence as accepted", "Sowing/crop details", "Insured crop and season information"], url: "https://pmfby.gov.in/" },
  { name: "Kisan Credit Card (KCC)", benefit: "Short-term agricultural credit through participating banks.", criteria: "Lending bank assesses eligible farming activity, credit terms and documents. Tenant farmers and eligible groups should confirm accepted evidence with the bank.", documents: ["Identity and address proof", "Land or cultivation details", "Photograph", "Bank-required application and supporting records"], url: "https://www.myscheme.gov.in/" },
  { name: "Pradhan Mantri Krishi Sinchai Yojana", benefit: "Support for irrigation and water-use efficiency under applicable components.", criteria: "Component, state, crop, area and applicant rules vary; check current state agriculture department guidance.", documents: ["Identity and residence proof", "Land/lease details if required", "Crop and irrigation information", "Component-specific application evidence"], url: "https://pmksy.gov.in/" },
  { name: "Soil Health Card", benefit: "Soil testing and fertilizer recommendations.", criteria: "Contact a participating soil-testing facility or local agriculture department; testing and availability depend on local arrangements.", documents: ["Farmer identity/contact details", "Field or plot details", "Soil sample as instructed by the local facility"], url: "https://soilhealth.dac.gov.in/" },
  { name: "Agriculture Infrastructure Fund", benefit: "Financing support for eligible agricultural infrastructure projects.", criteria: "Project, borrower, lender and financing conditions apply. This is financing support, not an unconditional grant.", documents: ["Project proposal", "Applicant/entity records", "Land or site and project-cost details", "Lender-required financial documents"], url: "https://agriinfra.dac.gov.in/" },
  { name: "e-NAM", benefit: "Online agricultural marketplace and mandi price discovery.", criteria: "Market participation and trading require applicable market/participant registration and commodity availability.", documents: ["Participant identity", "Bank/payment details if required", "Produce and market information"], url: "https://www.enam.gov.in/" },
  { name: "PM-KUSUM", benefit: "Support for eligible solar agricultural pumps and solarisation.", criteria: "Component, state allocation, pump/land conditions, vendor and beneficiary contribution rules vary. Check current state notice.", documents: ["Identity and residence proof", "Land/pump and electricity details", "Bank details", "Component-specific application documents"], url: "https://pmkusum.mnre.gov.in/" },
  { name: "PM-Kisan Maandhan Yojana", benefit: "Pension support for eligible small and marginal farmers.", criteria: "Age, landholding and contribution requirements apply; use the official portal for current enrolment rules and pension details.", documents: ["Identity and age proof", "Landholding evidence", "Bank account details", "Mobile number"], url: "https://pmkmy.gov.in/" },
  { name: "Kisan Rin Portal", benefit: "Information on agricultural credit and loan services.", criteria: "Loan eligibility and terms are decided by participating financial institutions and applicable scheme rules.", documents: ["Identity proof", "Bank-required application", "Land or cultivation and credit information"], url: "https://fasalrin.gov.in/" },
];

export default function AgricultureHub() {
  const [state, setState] = useState("West Bengal");
  const [district, setDistrict] = useState("");
  const [age, setAge] = useState("");
  const [landOwner, setLandOwner] = useState("yes");
  const [landArea, setLandArea] = useState("");
  const [crop, setCrop] = useState("");
  const [income, setIncome] = useState("");
  const [irrigation, setIrrigation] = useState("unknown");
  const [expanded, setExpanded] = useState("PM-KISAN");
  const [checklistScheme, setChecklistScheme] = useState("PM-KISAN");
  const [checklist, setChecklist] = useState<string[]>([]);
  const [marketSearch, setMarketSearch] = useState("");
  const [marketState, setMarketState] = useState("West Bengal");
  const [marketDistrict, setMarketDistrict] = useState("");
  const [assistantQuestion, setAssistantQuestion] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState("");

  const potentialSchemes = useMemo(
    () => schemes.filter((scheme) => !scheme.requiresLand || landOwner === "yes" || landOwner === "unsure"),
    [landOwner],
  );
  const activeChecklistScheme = schemes.find((scheme) => scheme.name === checklistScheme) ?? schemes[0];
  const marketExampleMatches =
    marketState === "West Bengal" &&
    (!marketDistrict || "Kolkata".toLowerCase().includes(marketDistrict.toLowerCase())) &&
    (!marketSearch || "potato kolkata".includes(marketSearch.toLowerCase().trim()));

  function answerFarmerQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = assistantQuestion.toLowerCase();
    if (question.includes("price") || question.includes("mandi") || question.includes("দাম")) {
      setAssistantAnswer("Check AGMARKNET or e-NAM for current market data. The example price on this page is illustrative and not a live quote.");
    } else if (question.includes("insurance") || question.includes("বিমা")) {
      setAssistantAnswer("PMFBY availability depends on your state, district, crop, season and enrollment window. Open the official PMFBY portal to verify current instructions.");
    } else if (question.includes("kisan") || question.includes("pm-kisan")) {
      setAssistantAnswer("PM-KISAN provides ₹6,000 yearly to eligible farmer families, subject to land-record and exclusion rules. Use the official portal for beneficiary and e-KYC status.");
    } else {
      setAssistantAnswer("Tell us your state, district, crop and the service you need. This prototype can point to official scheme, market and agriculture-service portals, but it is not connected to a live AI or government database.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">AGRICULTURE & FARMER WELFARE</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl"><span aria-hidden="true">🌱 </span>Kisan Sahayak</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Explore farmer schemes, prepare documents and find official crop-market and agriculture service portals.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[["Government schemes", "#farmer-schemes"], ["Crop insurance", "https://pmfby.gov.in/"], ["Kisan Credit Card", "https://www.myscheme.gov.in/"], ["Mandi prices", "#mandi-prices"], ["Farmer helpline", "tel:18001801551"]].map(([label, href]) => <a key={label} href={href} className="rounded-xl border border-white/15 bg-black/10 p-4 text-sm font-medium hover:bg-white/10">{label}</a>)}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <form onSubmit={(event) => event.preventDefault()} className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <div className="flex items-center gap-2"><Tractor className="text-orange-300" size={20} /><h3 className="font-semibold">Farmer profile</h3></div>
          <p className="text-xs leading-5 text-slate-400">Use these details for preliminary scheme discovery only. No profile is saved or sent to a service.</p>
          <label className="block text-xs text-slate-400">State
            <select value={state} onChange={(event) => setState(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{statesAndUnionTerritories.map((item) => <option key={item}>{item}</option>)}</select>
          </label>
          <label className="block text-xs text-slate-400">District
            <input value={district} onChange={(event) => setDistrict(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="Enter district" />
          </label>
          <label className="block text-xs text-slate-400">Age
            <input type="number" min="0" max="120" value={age} onChange={(event) => setAge(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="Optional" />
          </label>
          <label className="block text-xs text-slate-400">Land ownership
            <select value={landOwner} onChange={(event) => setLandOwner(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="yes">Yes</option><option value="no">No</option><option value="unsure">Not sure</option></select>
          </label>
          <label className="block text-xs text-slate-400">Land area (optional)
            <input value={landArea} onChange={(event) => setLandArea(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="e.g. acres or hectares" />
          </label>
          <label className="block text-xs text-slate-400">Crop type
            <input value={crop} onChange={(event) => setCrop(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="e.g. potato, rice" />
          </label>
          <label className="block text-xs text-slate-400">Annual family income (optional)
            <input type="number" min="0" value={income} onChange={(event) => setIncome(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="₹" />
          </label>
          <label className="block text-xs text-slate-400">Irrigation
            <select value={irrigation} onChange={(event) => setIrrigation(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="unknown">Not specified</option><option value="yes">Available</option><option value="no">Not available</option></select>
          </label>
          <div className="rounded-xl border border-orange-400/15 bg-orange-400/5 p-3 text-xs leading-5 text-orange-100">Showing potential services for {state}{district ? `, ${district}` : ""}{crop ? ` · ${crop}` : ""}{landArea ? ` · ${landArea} land` : ""}{income ? ` · ₹${Number(income).toLocaleString("en-IN")} income entered` : ""}{age ? ` · age ${age}` : ""}{irrigation === "unknown" ? "" : ` · irrigation ${irrigation}`}. Scheme decisions are made by the official authority.</div>
        </form>

        <section id="farmer-schemes" className="space-y-4">
          <div className="flex items-center gap-2"><Leaf className="text-orange-300" size={20} /><h3 className="text-xl font-bold">Potential government schemes</h3></div>
          {potentialSchemes.map((scheme) => (
            <article key={scheme.name} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="font-semibold">{scheme.name}</h4><p className="mt-2 text-sm text-slate-200">{scheme.benefit}</p></div><button type="button" onClick={() => setExpanded((current) => current === scheme.name ? "" : scheme.name)} className="rounded-lg border border-orange-400/30 px-3 py-2 text-xs text-orange-300">{expanded === scheme.name ? "Hide details" : "Eligibility & documents"}</button></div>
              {expanded === scheme.name && <div className="mt-4 grid gap-4 border-t border-white/8 pt-4 md:grid-cols-2"><div><h5 className="text-sm font-medium">Eligibility to verify</h5><p className="mt-2 text-sm leading-6 text-slate-400">{scheme.criteria}</p></div><div><h5 className="text-sm font-medium">Documents to prepare</h5><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">{scheme.documents.map((document) => <li key={document}>{document}</li>)}</ul></div></div>}
              <div className="mt-4 flex flex-wrap gap-2"><a href={scheme.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">Open official portal</a><button type="button" onClick={() => { setExpanded(scheme.name); setChecklistScheme(scheme.name); setChecklist([]); document.getElementById("farmer-checklist")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300">Prepare checklist</button></div>
            </article>
          ))}
          {!potentialSchemes.length && <p className="rounded-xl border border-white/10 p-5 text-sm text-slate-400">No scheme suggestions for the selected details. Check the official directories for other options.</p>}
        </section>
      </section>

      <section id="farmer-checklist" className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-orange-300">DOCUMENT ASSISTANT</p><h3 className="mt-1 text-lg font-semibold">{activeChecklistScheme.name} preparation checklist</h3></div><button type="button" onClick={() => setChecklist([])} className="text-xs text-orange-300">Reset checklist</button></div>
        <p className="mt-2 text-xs text-slate-500">{checklist.length} of {activeChecklistScheme.documents.length} marked ready · Example checklist; requirements may vary or change.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">{activeChecklistScheme.documents.map((document) => <label key={document} className="flex items-start gap-3 rounded-xl border border-white/8 p-3 text-sm text-slate-300"><input type="checkbox" checked={checklist.includes(document)} onChange={() => setChecklist((current) => current.includes(document) ? current.filter((item) => item !== document) : [...current, document])} className="mt-0.5 accent-orange-400" />{document}</label>)}</div>
      </section>

      <section id="mandi-prices" className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
        <div className="flex items-center gap-2"><Search className="text-orange-300" size={19} /><h3 className="text-lg font-semibold">Mandi price lookup</h3></div>
        <p className="mt-2 text-xs leading-5 text-amber-100">Demonstration only: no live market data is connected. Verify current market, commodity, date and unit through AGMARKNET or e-NAM.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-xs text-slate-400">State<select value={marketState} onChange={(event) => setMarketState(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{statesAndUnionTerritories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-xs text-slate-400">District / market<input value={marketDistrict} onChange={(event) => setMarketDistrict(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="e.g. Kolkata" /></label>
          <label className="text-xs text-slate-400">Crop / commodity<input value={marketSearch} onChange={(event) => setMarketSearch(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="e.g. potato" /></label>
        </div>
        {marketExampleMatches ? <div className="mt-4 overflow-x-auto rounded-xl border border-white/8"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-white/5 text-xs text-slate-400"><tr><th className="p-3">Crop</th><th className="p-3">Market</th><th className="p-3">Min price</th><th className="p-3">Max price</th><th className="p-3">Modal price</th><th className="p-3">Date</th></tr></thead><tbody><tr className="text-slate-300"><td className="p-3">Potato</td><td className="p-3">Kolkata</td><td className="p-3">₹1,200/quintal</td><td className="p-3">₹1,800/quintal</td><td className="p-3">₹1,500/quintal</td><td className="p-3">Illustrative</td></tr></tbody></table></div> : <p className="mt-4 rounded-xl border border-dashed border-white/10 p-5 text-sm text-slate-400">No illustrative example for this filter. Use AGMARKNET for current prices.</p>}
        <div className="mt-4 flex flex-wrap gap-2"><a href="https://agmarknet.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">AGMARKNET</a><a href="https://www.enam.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300">e-NAM</a><a href="tel:18001801551" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300">Farmer helpline: 1800-180-1551</a></div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <form onSubmit={answerFarmerQuestion} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Ask Kisan Sahayak</h3><p className="mt-2 text-xs text-slate-500">Prototype guidance only; not connected to an LLM or live agricultural data.</p>
          <div className="mt-4 flex gap-2"><input value={assistantQuestion} onChange={(event) => setAssistantQuestion(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#07111f] px-3 py-2.5 text-sm" placeholder="Ask about PM-KISAN, insurance or mandi prices" /><button className="rounded-lg bg-orange-400 px-3 text-sm font-semibold text-slate-950">Ask</button></div>
          {assistantAnswer && <p role="status" className="mt-3 rounded-xl border border-orange-400/15 bg-orange-400/5 p-3 text-sm leading-6 text-slate-300">{assistantAnswer}</p>}
        </form>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">More farmer services</h3><div className="mt-3 space-y-2 text-sm"><a className="block text-orange-300 hover:underline" href="https://dbtdacfw.gov.in/" target="_blank" rel="noopener noreferrer">Fertilizer and DBT information</a><a className="block text-orange-300 hover:underline" href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer">Explore KCC and government schemes</a><a className="block text-orange-300 hover:underline" href="https://pmkisan.gov.in/" target="_blank" rel="noopener noreferrer">PM-KISAN beneficiary and e-KYC services</a></div></div>
      </section>
      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">Scheme matches and document checklists are indicative. Rules, seasonal enrollment windows and state-level provisions can change. Confirm with the official scheme portal or local agriculture department. The sample mandi values are not market quotations.</div>
    </div>
  );
}
