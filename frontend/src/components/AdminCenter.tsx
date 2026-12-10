"use client";

import { useMemo, useState } from "react";
import { LockKeyhole } from "lucide-react";

const areas = [
  ["User management", "No authenticated user directory or account-management API is configured."],
  ["Department management", "Department routing rules are currently code-defined; no persistent department directory exists."],
  ["Scholarship management", "Scholarship records are static frontend data; deadlines and publishing cannot be managed here."],
  ["Knowledge sources", "No source-ingestion, verification, indexing or refresh service is connected."],
  ["AI configuration", "No model, prompt, confidence-threshold or workflow management backend is configured."],
  ["Language configuration", "English, Hindi and Bengali UI options exist in parts of the prototype; translation settings are not centrally managed."],
  ["Role & permission management", "No server-side role or permission enforcement exists."],
  ["Integration management", "Government APIs, DigiLocker, email, SMS, Redis and AI providers are not verified as connected."],
  ["System health", "Only the FastAPI health endpoint exists; database, cache, storage and worker health are not configured."],
  ["Audit viewer", "No persistent administrative audit-log system exists."],
  ["Workflow builder", "Workflow stages, SLA timers and escalation rules are not persisted or executable."],
  ["Disaster recovery", "Database backups and recovery checks are not configured."],
];

const sectionArea: Record<string, string> = {
  Users: "User management",
  Departments: "Department management",
  Scholarships: "Scholarship management",
  "Knowledge sources": "Knowledge sources",
  "AI configuration": "AI configuration",
  Languages: "Language configuration",
  "Roles & permissions": "Role & permission management",
  Integrations: "Integration management",
  "System health": "System health",
  "Audit viewer": "Audit viewer",
  Workflows: "Workflow builder",
  "Disaster recovery": "Disaster recovery",
};

export default function AdminCenter() {
  const [section, setSection] = useState("Overview");
  const [search, setSearch] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const visibleAreas = useMemo(() => areas.filter(([name, description]) => {
    const sectionMatch = section === "Overview" || name === sectionArea[section];
    const searchMatch = `${name} ${description}`.toLowerCase().includes(search.trim().toLowerCase());
    return sectionMatch && searchMatch;
  }), [search, section]);

  return <div className="space-y-6">
    <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">MODULE 16 · ADMINISTRATION</p>
      <h2 className="mt-3 text-3xl font-bold md:text-4xl">Platform administration readiness</h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Management actions are intentionally locked. This application has no authenticated PLATFORM_ADMIN identity, server-side permission checks or persistent administration APIs.</p>
    </section>

    <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-5"><div className="flex items-center gap-2"><LockKeyhole className="text-red-200" size={19} /><h3 className="font-semibold text-red-100">Admin console locked</h3></div><p className="mt-2 text-sm leading-6 text-red-100/80">No platform settings can be changed from this page. Enabling forms or buttons without server-side identity, scope checks, validation, durable storage and audit logging would create false security.</p><button type="button" onClick={() => setConfirmed((value) => !value)} className="mt-3 rounded-lg border border-red-200/20 px-3 py-2 text-xs text-red-100">{confirmed ? "Acknowledged" : "Acknowledge this limitation"}</button></div>

    <div className="grid gap-3 sm:grid-cols-3"><StatusCard label="Admin identity" value="Not authenticated" /><StatusCard label="Persistent configuration store" value="Not configured" /><StatusCard label="Audit on admin actions" value="Not configured" /></div>

    <nav aria-label="Administration sections" className="flex gap-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1a2b] p-3">{["Overview", "Users", "Departments", "Scholarships", "Knowledge sources", "AI configuration", "Languages", "Roles & permissions", "Integrations", "System health", "Audit viewer", "Workflows", "Disaster recovery"].map((item) => <button key={item} type="button" onClick={() => setSection(item)} className={`shrink-0 rounded-lg px-3 py-2 text-xs ${section === item ? "bg-orange-400 font-semibold text-slate-950" : "border border-white/10 text-slate-300"}`}>{item}</button>)}</nav>

    <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs text-orange-300">CONFIGURATION INVENTORY</p><h3 className="mt-1 text-xl font-bold">{section === "Overview" ? "Current platform capabilities" : section}</h3></div><input value={search} onChange={(event) => setSearch(event.target.value)} className="rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Search capabilities" /></div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">{visibleAreas.map(([name, description]) => <article key={name} className="rounded-xl border border-white/8 p-4"><div className="flex flex-wrap justify-between gap-2"><h4 className="font-medium text-slate-200">{name}</h4><span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-[11px] text-amber-200">Not configured</span></div><p className="mt-2 text-sm leading-6 text-slate-400">{description}</p><button type="button" disabled title="Requires authenticated PLATFORM_ADMIN and backend persistence" className="mt-3 cursor-not-allowed rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-500">Management action unavailable</button></article>)}</div>
      {!visibleAreas.length && <p className="mt-4 rounded-xl border border-dashed border-white/10 p-5 text-sm text-slate-400">No configuration areas match the search.</p>}
    </section>

    <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Integration readiness</h3><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{["PostgreSQL database", "Redis cache", "Government API adapters", "DigiLocker", "Email provider", "SMS provider", "AI provider", "Document scanning", "Background workers"].map((item) => <div key={item} className="flex items-center justify-between gap-2 rounded-xl border border-white/8 p-3 text-sm"><span className="text-slate-300">{item}</span><span className="text-xs text-slate-500">Not configured</span></div>)}</div><p className="mt-3 text-xs leading-5 text-slate-500">These are not marked connected because no provider-specific health checks or credentials are configured. Do not enter secrets in this frontend.</p></section>
  </div>;
}

function StatusCard({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 font-semibold text-amber-200">{value}</p></div>;
}
