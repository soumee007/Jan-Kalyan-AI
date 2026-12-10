"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Bookmark, Search } from "lucide-react";

const services = [
  { name: "CPGRAMS", category: "Grievance services", jurisdiction: "Central government", url: "https://pgportal.gov.in/", description: "Official public grievance portal. LOKSETU does not submit or track complaints on this portal." },
  { name: "CPGRAMS Dashboard", category: "Grievance services", jurisdiction: "Central government", url: "https://pgportal.gov.in/darpgdashboard", description: "Official grievance dashboard." },
  { name: "UMANG", category: "Government services", jurisdiction: "Central and participating state services", url: "https://web.umang.gov.in/", description: "Access participating government services through the official UMANG portal." },
  { name: "DigiLocker", category: "Identity and certificates", jurisdiction: "Central government", url: "https://www.digilocker.gov.in/", description: "Official digital document wallet and issuer services." },
  { name: "myScheme", category: "Schemes and benefits", jurisdiction: "Central and state schemes", url: "https://www.myscheme.gov.in/", description: "Search government scheme information; verify eligibility with the responsible authority." },
  { name: "National Scholarship Portal", category: "Scholarships and education", jurisdiction: "Central government", url: "https://scholarships.gov.in/", description: "Official scholarship portal. No application data is connected to LOKSETU." },
  { name: "National Career Service", category: "Employment and skills", jurisdiction: "Central government", url: "https://www.ncs.gov.in/", description: "Official employment and career services." },
  { name: "Skill India Digital Hub", category: "Employment and skills", jurisdiction: "Central government", url: "https://web.skillindiadigital.gov.in/", description: "Official skill development services." },
  { name: "India.gov.in", category: "Government services", jurisdiction: "Central government", url: "https://www.india.gov.in/", description: "National Portal of India: government information and service directory." },
  { name: "e-Shram", category: "Employment and social welfare", jurisdiction: "Central government", url: "https://eshram.gov.in/", description: "Official e-Shram portal for unorganised workers." },
  { name: "ServicePlus", category: "Certificates and state services", jurisdiction: "Participating states and local authorities", url: "https://serviceonline.gov.in/", description: "Online services for participating government authorities." },
  { name: "RTI Online", category: "Grievance and transparency", jurisdiction: "Covered central public authorities", url: "https://rtionline.gov.in/", description: "Central RTI application portal; state RTI procedures may differ." },
];

const categories = Array.from(new Set(services.map((service) => service.category)));

export default function GovernmentServicesHub() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [saved, setSaved] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);

  const visibleServices = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return services.filter((service) => {
      const matchesCategory = category === "All categories" || service.category === category;
      const matchesSearch = !term || `${service.name} ${service.category} ${service.jurisdiction} ${service.description}`.toLocaleLowerCase().includes(term);
      return matchesCategory && matchesSearch && (!savedOnly || saved.includes(service.name));
    });
  }, [category, saved, savedOnly, search]);

  function toggleSaved(name: string) {
    setSaved((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  }

  return (
    <div className="space-y-6">
      <header className="rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#0c1a2b] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">BHARAT GOVERNMENT GATEWAY</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Official services directory</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Find official government portals by service or category. Links open the relevant external website; LOKSETU does not submit applications or claim a live integration.
        </p>
      </header>

      <section className="grid gap-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-4 md:grid-cols-[minmax(0,1fr)_minmax(200px,0.6fr)_auto]">
        <label className="relative block">
          <span className="sr-only">Search government services</span>
          <Search size={16} className="absolute left-3 top-3 text-slate-500" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services, department or jurisdiction" className="w-full rounded-lg border border-white/10 bg-[#07111f] py-2.5 pl-9 pr-3 text-sm text-slate-100 outline-none focus:border-cyan-300/50" />
        </label>
        <label>
          <span className="sr-only">Filter by category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">
            <option>All categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly((value) => !value)} className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm ${savedOnly ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-200" : "border-white/10 text-slate-300"}`}>
          <Bookmark size={15} /> Saved ({saved.length})
        </button>
      </section>

      <p className="text-xs leading-5 text-slate-500">
        {visibleServices.length} listed portals · Links are reference destinations, not a live availability check. Confirm the current service, eligibility and requirements on the official site.
      </p>

      {visibleServices.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleServices.map((service) => (
            <article key={service.name} className="flex flex-col rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-cyan-200">{service.category}</p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-100">{service.name}</h3>
                </div>
                <button type="button" onClick={() => toggleSaved(service.name)} aria-pressed={saved.includes(service.name)} aria-label={`${saved.includes(service.name) ? "Remove" : "Save"} ${service.name}`} className={`rounded-lg border p-2 ${saved.includes(service.name) ? "border-cyan-300/30 text-cyan-200" : "border-white/10 text-slate-500 hover:text-slate-200"}`}>
                  <Bookmark size={16} fill={saved.includes(service.name) ? "currentColor" : "none"} />
                </button>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-400">{service.description}</p>
              <p className="mt-3 text-xs text-slate-500">Jurisdiction: {service.jurisdiction}</p>
              <a href={service.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg border border-cyan-300/20 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-300/10">
                Visit official portal <ArrowUpRight size={15} />
              </a>
            </article>
          ))}
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <p className="font-medium text-slate-300">No services match these filters</p>
          <p className="mt-2 text-sm text-slate-500">Change the search or category, or save a portal to use the saved-links filter.</p>
        </div>
      )}

      <p className="rounded-xl border border-amber-300/15 bg-amber-300/5 p-4 text-xs leading-5 text-amber-100/80">
        LOKSETU is an independent guidance prototype. Portal identity and services are controlled by their respective government departments. Links have not been independently availability-checked here.
      </p>
    </div>
  );
}
