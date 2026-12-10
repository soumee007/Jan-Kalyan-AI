"use client";

import { useEffect, useState } from "react";
import { RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";

const API = "";
const securitySections = ["Overview", "Audit logs", "Login history", "Sessions", "Roles & permissions", "Suspicious activity", "API security", "File security", "Access control", "Configuration"];
const intendedRoles = [
  ["CITIZEN", "Own applications, grievances, notifications and consent records"],
  ["OFFICER", "Assigned department cases, case updates, document review and assigned workflow"],
  ["DEPARTMENT_ADMIN", "Department users, cases, reporting and department configuration"],
  ["PLATFORM_ADMIN", "Authorized platform configuration, users, roles, departments, integrations and security"],
];

export default function SecurityCenter() {
  const [section, setSection] = useState("Overview");
  const [apiStatus, setApiStatus] = useState("Checking");
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function fetchApiHealth() {
    const response = await fetch(`${API}/api/v1/health`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Health check failed (${response.status}).`);
    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("status" in data) || data.status !== "healthy") {
      throw new Error("The API did not report a healthy status.");
    }
  }

  function applyHealthResult(cause?: unknown) {
    setCheckedAt(new Date().toISOString());
    if (cause === undefined) {
      setApiStatus("Reachable");
      setError("");
    } else {
      setApiStatus("Unavailable");
      setError(cause instanceof Error ? cause.message : "The API health check failed.");
    }
  }

  function checkApi() {
    setError("");
    setApiStatus("Checking");
    void fetchApiHealth().then(() => applyHealthResult()).catch((cause: unknown) => applyHealthResult(cause));
  }

  useEffect(() => {
    let active = true;
    fetchApiHealth().then(() => {
      if (active) applyHealthResult();
    }).catch((cause: unknown) => {
      if (active) applyHealthResult(cause);
    });
    return () => { active = false; };
  }, []);

  return <div className="space-y-6">
    <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">MODULE 15 · AUDIT & SECURITY</p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-3xl font-bold md:text-4xl">Security status & accountability</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">This is a security readiness view, not an authenticated SOC. No user login, JWT, RBAC, audit-log store, session service or secure file vault is configured.</p></div><button type="button" onClick={checkApi} className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm"><RefreshCw size={15} />Check API</button></div>
    </section>

    {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-200">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Status label="Backend API" value={apiStatus} note={`Health endpoint only${checkedAt ? ` · checked ${new Date(checkedAt).toLocaleTimeString()}` : ""}`} good={apiStatus === "Reachable"} />
      <Status label="Authentication" value="Not configured" note="No JWT or session authentication." />
      <Status label="Authorization / RBAC" value="Not configured" note="No server-side role or resource checks." />
      <Status label="Persistent audit store" value="Not configured" note="No append-only audit log or database." />
    </div>

    <nav aria-label="Security sections" className="flex gap-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1a2b] p-3">{securitySections.map((item) => <button key={item} type="button" onClick={() => setSection(item)} className={`shrink-0 rounded-lg px-3 py-2 text-xs ${section === item ? "bg-orange-400 font-semibold text-slate-950" : "border border-white/10 text-slate-300"}`}>{item}</button>)}</nav>

    {section === "Overview" && <div className="grid gap-5 lg:grid-cols-2"><Panel title="Security controls"><p>Passwords, MFA, short-lived tokens, refresh rotation, rate limits, CSRF controls, security headers, secret management and secure file scanning are not implemented in the current backend.</p></Panel><Panel title="No live incident feed"><p>No suspicious activity is generated or inferred. An empty alert list is not proof that the application is secure.</p></Panel></div>}
    {section === "Roles & permissions" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><div className="flex items-center gap-2"><ShieldAlert className="text-amber-300" size={18} /><h3 className="font-semibold">Intended role boundaries (not enforced)</h3></div><p className="mt-2 text-xs leading-5 text-amber-100">These are design requirements only. Do not treat frontend visibility as access control.</p><div className="mt-4 space-y-3">{intendedRoles.map(([role, permissions]) => <div key={role} className="rounded-xl border border-white/8 p-4"><p className="text-sm font-semibold text-slate-200">{role}</p><p className="mt-1 text-sm text-slate-400">{permissions}</p><p className="mt-2 text-xs text-red-300">Not enforced by an authenticated backend</p></div>)}</div></section>}
    {section !== "Overview" && section !== "Roles & permissions" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">{section}</h3><div className="mt-4 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 p-6 text-center"><ShieldCheck size={24} className="text-slate-500" /><p className="mt-3 text-sm font-medium text-slate-300">No security records available</p><p className="mt-2 max-w-lg text-xs leading-5 text-slate-500">The authentication, session, audit, alert and file-security services required for this view are not configured. No sample security events are shown.</p></div></section>}

    <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-xs leading-5 text-red-100">Do not deploy this prototype with sensitive citizen data. API health reports service availability only; it is not a security certification or proof of authorization controls.</div>
  </div>;
}

function Status({ label, value, note, good = false }: { label: string; value: string; note: string; good?: boolean }) {
  return <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-4"><p className="text-xs text-slate-500">{label}</p><p className={`mt-2 font-semibold ${good ? "text-emerald-300" : "text-amber-200"}`}>{value}</p><p className="mt-1 text-xs leading-5 text-slate-500">{note}</p></div>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">{title}</h3><div className="mt-3 text-sm leading-6 text-slate-400">{children}</div></section>;
}
