"use client";

import { useState } from "react";
import { statesAndUnionTerritories } from "@/lib/states";

type TransportService = {
  name: string;
  group: string;
  detail: string;
  url: string;
  documents: string[];
};

const services: TransportService[] = [
  { name: "Learner’s licence", group: "Driving licence", detail: "Apply and follow the state-specific learner’s licence process through Sarathi.", url: "https://sarathi.parivahan.gov.in/", documents: ["Accepted identity proof", "Address proof", "Age proof", "Photograph if required"] },
  { name: "Permanent driving licence", group: "Driving licence", detail: "Check eligibility, appointment and test requirements on the state Sarathi portal.", url: "https://sarathi.parivahan.gov.in/", documents: ["Learner’s licence where required", "Identity and address proof", "Age proof", "Photograph if required", "Medical certificate where applicable"] },
  { name: "Renewal, duplicate or address change", group: "Driving licence", detail: "Use Sarathi to choose the relevant licence service and check current appointment and fee rules.", url: "https://sarathi.parivahan.gov.in/", documents: ["Existing licence details if available", "Identity/address proof", "Photograph or medical form where applicable"] },
  { name: "Application status / licence verification", group: "Driving licence", detail: "Check application or licence services through Sarathi or Parivahan where available.", url: "https://parivahan.gov.in/", documents: ["Application number or licence details requested by the official portal"] },
  { name: "New vehicle registration / RC", group: "Vehicle registration", detail: "Registration generally proceeds through the dealer and RTO process; access available services through VAHAN.", url: "https://vahan.parivahan.gov.in/", documents: ["Sale certificate (Form 21) where applicable", "Roadworthiness certificate (Form 22) where applicable", "Valid insurance", "Address/identity proof", "Applicable tax and registration fee payment"] },
  { name: "Duplicate RC, address change or ownership transfer", group: "Vehicle registration", detail: "Select the service and state in VAHAN; documents depend on the transaction and vehicle.", url: "https://vahan.parivahan.gov.in/", documents: ["Registration certificate details", "Identity/address proof", "Transfer or ownership documents where applicable", "NOC where required", "Applicable fee/payment information"] },
  { name: "Digital RC", group: "Vehicle registration", detail: "Access vehicle documents digitally where issued and supported.", url: "https://www.digilocker.gov.in/", documents: ["DigiLocker account access and vehicle details requested by the official service"] },
  { name: "Check, pay or track traffic challan", group: "Traffic challan", detail: "Use the official e-Challan portal to check challans, payment status and receipts.", url: "https://echallan.parivahan.gov.in/", documents: ["Vehicle number or challan details requested by the portal", "Payment method accepted by the official portal"] },
  { name: "Traffic rules and safety", group: "Traffic challan", detail: "Review official transport and road-safety information.", url: "https://morth.nic.in/", documents: [] },
];

const groups = ["All services", "Driving licence", "Vehicle registration", "Traffic challan"] as const;

export default function TransportHub() {
  const [state, setState] = useState("West Bengal");
  const [group, setGroup] = useState<(typeof groups)[number]>("All services");
  const [selectedService, setSelectedService] = useState("Learner’s licence");
  const [readyDocuments, setReadyDocuments] = useState<string[]>([]);

  const visibleServices = services.filter((service) => group === "All services" || service.group === group);
  const activeService = services.find((service) => service.name === selectedService) ?? services[0];

  function chooseService(service: TransportService) {
    setSelectedService(service.name);
    setReadyDocuments([]);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">TRANSPORT SERVICES</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Licences, vehicle services and challans.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Find official Parivahan, Sarathi, VAHAN and e-Challan services, with typical document checklists and application guidance.</p>
        <div className="mt-5 flex flex-wrap gap-2"><a href="https://parivahan.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Parivahan Sewa</a><a href="https://sarathi.parivahan.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm text-slate-100">Sarathi</a><a href="https://vahan.parivahan.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm text-slate-100">VAHAN</a><a href="https://echallan.parivahan.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm text-slate-100">e-Challan</a></div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Filter transport services</h3>
          <label className="block text-xs text-slate-400">State / Union Territory<select value={state} onChange={(event) => setState(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{statesAndUnionTerritories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="block text-xs text-slate-400">Service category<select value={group} onChange={(event) => setGroup(event.target.value as (typeof groups)[number])} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{groups.map((item) => <option key={item}>{item}</option>)}</select></label>
          <p className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">Fees, appointment availability, eligibility and documents depend on the selected state, RTO, service and vehicle class.</p>
          {state === "West Bengal" && <a href="https://sanjog.wb.gov.in/" target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-orange-400/25 px-3 py-2.5 text-center text-xs text-orange-300">WB SANJOG challan service</a>}
        </aside>

        <section className="space-y-3">
          <div><p className="text-xs text-orange-300">TRANSPORT DIRECTORY</p><h3 className="mt-1 text-xl font-bold">{visibleServices.length} services</h3></div>
          {visibleServices.map((service) => <article key={service.name} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-4"><div><p className="text-xs text-orange-300">{service.group}</p><h4 className="mt-1 font-medium">{service.name}</h4><p className="mt-1 max-w-2xl text-sm text-slate-400">{service.detail}</p></div><div className="flex gap-2"><button type="button" onClick={() => chooseService(service)} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300">Checklist</button><a href={service.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">Official portal</a></div></article>)}
        </section>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <p className="text-xs text-orange-300">DOCUMENT PREPARATION</p><h3 className="mt-1 text-lg font-semibold">{activeService.name}</h3>
          {activeService.documents.length ? <><p className="mt-2 text-xs text-slate-500">{readyDocuments.length} of {activeService.documents.length} marked ready. This is a typical checklist; confirm the portal’s current list.</p><div className="mt-4 space-y-2">{activeService.documents.map((document) => <label key={document} className="flex items-start gap-3 rounded-xl border border-white/8 p-3 text-sm text-slate-300"><input type="checkbox" checked={readyDocuments.includes(document)} onChange={() => setReadyDocuments((current) => current.includes(document) ? current.filter((item) => item !== document) : [...current, document])} className="mt-0.5 accent-orange-400" />{document}</label>)}</div></> : <p className="mt-3 text-sm text-slate-400">No document checklist is needed to read general traffic-safety information.</p>}
          <ol className="mt-5 list-inside list-decimal space-y-2 text-sm leading-6 text-slate-400"><li>Open the relevant official portal and choose your state.</li><li>Select the service and read the current eligibility, fee and document instructions.</li><li>Submit through the official portal or RTO process, then save the acknowledgement.</li><li>Use the same portal to check status or obtain a receipt where available.</li></ol>
        </div>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Important before you apply</h3><ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-6 text-slate-400"><li>Do not enter licence numbers, OTPs, payment credentials or identity documents into this prototype.</li><li>Use only official Parivahan, Sarathi, VAHAN, DigiLocker or state transport links.</li><li>Never treat a draft or guide on this site as an application, permit or legal clearance.</li><li>For West Bengal traffic challans, SANJOG availability depends on the challan authority and service coverage.</li></ul><a href="https://morth.nic.in/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-lg border border-orange-400/25 px-3 py-2 text-xs text-orange-300">Ministry of Road Transport and Highways</a></div>
      </section>
      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">This directory links to official services but does not apply for or renew a licence, register a vehicle, pay a challan, quote current fees or retrieve live status.</div>
    </div>
  );
}
