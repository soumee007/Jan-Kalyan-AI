"use client";

import { useMemo, useState, type FormEvent } from "react";
import { statesAndUnionTerritories } from "@/lib/states";

type UtilityService = {
  category: "Electricity" | "Water" | "Property tax" | "Municipal complaints";
  name: string;
  description: string;
  documents: string[];
};

const services: UtilityService[] = [
  { category: "Electricity", name: "Bill payment", description: "Pay a bill through the provider’s official site or an authorized Bharat BillPay channel.", documents: ["Consumer/account number", "Bill details", "Payment method accepted by the provider"] },
  { category: "Electricity", name: "Bill download and due status", description: "View bills and dues using the local electricity provider’s portal.", documents: ["Consumer/account number", "Registered mobile or portal login if required"] },
  { category: "Electricity", name: "New connection", description: "Apply through the state electricity provider; technical inspection and fees may apply.", documents: ["Identity and address proof", "Occupancy/ownership evidence where requested", "Wiring or installation documents if applicable"] },
  { category: "Electricity", name: "Name transfer or load change", description: "Request account-holder or sanctioned-load changes through the provider.", documents: ["Consumer/account number", "Identity proof", "Ownership/occupancy evidence if required", "Relevant application form"] },
  { category: "Electricity", name: "Power or meter complaint", description: "Report an outage, damaged line or faulty meter through the provider’s complaint channel.", documents: ["Consumer/account number if available", "Service address", "Issue description and time"] },
  { category: "Electricity", name: "Subsidy information", description: "Check subsidy eligibility and current offers with the state provider.", documents: ["Consumer/account details", "Eligibility evidence requested by the provider"] },
  { category: "Water", name: "New water connection", description: "Apply through the municipal or local water-supply authority.", documents: ["Identity and address proof", "Property/occupancy evidence", "Local application form"] },
  { category: "Water", name: "Water bill and connection transfer", description: "Check dues, pay bills or request account-detail changes using the local authority portal.", documents: ["Water account/consumer number", "Registered account details", "Ownership/occupancy proof for transfers if required"] },
  { category: "Water", name: "Supply, leakage or quality complaint", description: "Report supply interruption, leakage or suspected contamination to the local authority.", documents: ["Service location", "Description and time of issue", "Account number if available"] },
  { category: "Property tax", name: "Tax payment, dues and receipt", description: "Use the municipal portal to assess dues, pay tax and retrieve receipts.", documents: ["Property/holding ID", "Assessment or prior tax receipt", "Payment details accepted by the portal"] },
  { category: "Property tax", name: "Assessment, details or mutation", description: "Check property records or request a mutation through the responsible local authority.", documents: ["Property/holding ID", "Ownership/transfer documents", "Identity proof", "Local forms and fee if applicable"] },
  { category: "Municipal complaints", name: "Civic issue report", description: "Get guidance for garbage, drainage, streetlights, roads, sanitation, illegal dumping or damaged public facilities.", documents: ["Issue location", "Description and approximate date", "Photograph if the official portal accepts evidence"] },
];

const categories = ["All services", "Electricity", "Water", "Property tax", "Municipal complaints"] as const;

export default function UtilitiesMunicipalHub() {
  const [state, setState] = useState("West Bengal");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All services");
  const [selectedService, setSelectedService] = useState<UtilityService | null>(null);
  const [issueType, setIssueType] = useState("Garbage");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [draft, setDraft] = useState("");

  const filteredServices = useMemo(
    () => services.filter((service) => category === "All services" || service.category === category),
    [category],
  );

  function createDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!location.trim() || description.trim().length < 10) {
      setDraft("Add a service location and at least 10 characters describing the issue to prepare a draft.");
      return;
    }
    setDraft(`Subject: ${issueType} report\nLocation: ${location.trim()}, ${district || state}\n\nIssue details:\n${description.trim()}\n\nPlease review this draft and submit it only through the relevant municipal authority’s official channel.`);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">UTILITIES & MUNICIPAL SERVICES</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Everyday services, easier to find.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Get guided to electricity, water, property-tax and civic-complaint services. Provider selection, fees, processing times and online availability are determined by your local authority.</p>
        <div className="mt-5 flex flex-wrap gap-2"><a href="https://www.bharatbillpay.com/" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Bharat BillPay</a><a href="https://www.igod.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm text-slate-100">Find government portals</a><a href="https://pgportal.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm text-slate-100">CPGRAMS</a></div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Choose your location</h3>
          <label className="block text-xs text-slate-400">State / Union Territory<select value={state} onChange={(event) => setState(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{statesAndUnionTerritories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="block text-xs text-slate-400">District / municipality<input value={district} onChange={(event) => setDistrict(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="Enter district or town" /></label>
          <label className="block text-xs text-slate-400">Service type<select value={category} onChange={(event) => { setCategory(event.target.value as (typeof categories)[number]); setSelectedService(null); }} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <p className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">{state === "West Bengal" ? "West Bengal resources include WBSEDCL, CESC and Kolkata Municipal Corporation for relevant service areas." : `Provider links for ${state} depend on the local authority. Use the government directory to locate the correct portal.`}</p>
        </aside>

        <section className="space-y-3">
          <div><p className="text-xs text-orange-300">SERVICE DIRECTORY</p><h3 className="mt-1 text-xl font-bold">{filteredServices.length} services</h3></div>
          {filteredServices.map((service) => <article key={service.name} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-orange-300">{service.category}</p><h4 className="mt-1 font-medium">{service.name}</h4><p className="mt-2 text-sm leading-6 text-slate-400">{service.description}</p></div><button type="button" onClick={() => setSelectedService((current) => current?.name === service.name ? null : service)} className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">{selectedService?.name === service.name ? "Hide checklist" : "Documents & guidance"}</button></div>
            {selectedService?.name === service.name && <div className="mt-4 border-t border-white/8 pt-4"><h5 className="text-sm font-medium">Typical documents / details</h5><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">{service.documents.map((document) => <li key={document}>{document}</li>)}</ul><p className="mt-3 text-xs leading-5 text-slate-500">The final checklist, fees and process come from the provider. Do not share passwords, OTPs or full payment credentials with this guidance page.</p></div>}
          </article>)}
        </section>
      </section>

      {state === "West Bengal" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">West Bengal official service portals</h3><div className="mt-4 flex flex-wrap gap-2"><a href="https://www.wbsedcl.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">WBSEDCL</a><a href="https://www.cesc.co.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">CESC</a><a href="https://www.kmcgov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">Kolkata Municipal Corporation</a><a href="https://edistrict.wb.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">West Bengal e-District</a></div><p className="mt-3 text-xs text-slate-500">CESC and KMC services are location-specific; use only the provider responsible for your address.</p></section>}

      <section className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={createDraft} className="space-y-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Prepare a municipal complaint draft</h3><p className="text-xs leading-5 text-slate-500">This draft stays in the current page and is not submitted or assigned a tracking number.</p>
          <label className="block text-xs text-slate-400">Issue type<select value={issueType} onChange={(event) => setIssueType(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option>Garbage</option><option>Drainage</option><option>Streetlight</option><option>Road / pothole</option><option>Water</option><option>Sanitation</option><option>Illegal dumping</option><option>Public facility</option></select></label>
          <input value={location} onChange={(event) => setLocation(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Service location / landmark" />
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Describe the issue and when it occurred" />
          <button className="rounded-lg bg-orange-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Create local draft</button>
        </form>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Draft preview</h3>{draft ? <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-white/8 bg-[#07111f] p-4 text-sm leading-6 text-slate-300">{draft}</pre> : <p className="mt-3 text-sm text-slate-400">Your draft will appear here. Submit it only through the appropriate municipal portal.</p>}</div>
      </section>
      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">This prototype does not pay bills, fetch balances, issue connections, accept photos, file municipal complaints or track submissions. Verify the responsible provider, charges and application steps through its official portal.</div>
    </div>
  );
}
