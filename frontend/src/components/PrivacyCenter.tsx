"use client";

import { useState } from "react";

const dataFlows = [
  ["Grievance submission", "Message, language and optional district", "Stored in backend process memory; no account-based access controls or durable database are configured."],
  ["Scheme eligibility check", "State, age, gender, occupation and income band", "Used to return indicative matches; not stored by the endpoint."],
  ["Employment, agriculture and welfare forms", "Profile fields and draft content entered in the page", "Held in browser component state for the current page; not posted to a backend."],
  ["Resume and local drafts", "Contact details, issue descriptions or resume text entered in local builders", "Rendered in the current browser page only; do not enter sensitive identifiers."],
  ["Notification preferences", "Channel toggles, language and quiet-hours setting", "Stored in browser localStorage only when the user explicitly saves; not a delivery subscription."],
];

export default function PrivacyCenter() {
  const [activeSection, setActiveSection] = useState("overview");
  const sections = ["Overview", "Active consents", "Consent history", "Connected services", "Data access history", "Data rights", "Privacy policy & retention"];

  return <div className="space-y-6">
    <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">MODULE 14 · CONSENT & PRIVACY CENTER</p>
      <h2 className="mt-3 text-3xl font-bold md:text-4xl">Your data. Your choices.</h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">A transparency view of this prototype’s data flows. There is no signed-in citizen identity, consent database, authorized external document connector or privacy-request service configured.</p>
    </section>

    <nav aria-label="Privacy sections" className="flex gap-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1a2b] p-3">{sections.map((section) => <button key={section} type="button" onClick={() => setActiveSection(section.toLowerCase().replaceAll(" ", "-"))} className={`shrink-0 rounded-lg px-3 py-2 text-xs ${activeSection === section.toLowerCase().replaceAll(" ", "-") ? "bg-orange-400 font-semibold text-slate-950" : "border border-white/10 text-slate-300"}`}>{section}</button>)}</nav>

    {activeSection === "overview" && <section className="grid gap-4 sm:grid-cols-3"><StatusCard label="Active consent records" value="None available" note="No consent store or signed-in user is configured." /><StatusCard label="Connected external services" value="None verified" note="A portal link does not grant data access." /><StatusCard label="Access history" value="Not available" note="No access-log service is configured." /></section>}

    {activeSection === "active-consents" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Active consents</h3><EmptyState text="No consent has been recorded. No consent is preselected or implied. Consent grant/revocation controls remain unavailable until identity, purpose-specific consent storage and integration enforcement are implemented." /><div className="mt-4 rounded-xl border border-white/8 p-4"><h4 className="text-sm font-medium">Required consent receipt fields</h4><p className="mt-2 text-xs leading-5 text-slate-500">A valid record should include consent ID, authenticated user, service provider, data categories, purpose, grant/expiry/revocation timestamps, status, consent version and proof. This prototype does not create such records.</p></div></section>}

    {activeSection === "consent-history" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Consent history</h3><EmptyState text="There is no consent history to display because changes are not persisted by a consent service." /></section>}

    {activeSection === "connected-services" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Connected services</h3><EmptyState text="No external data-access integration is verified as connected. Government portal links open separately and do not share data with Jan Kalyan AI." /></section>}

    {activeSection === "data-access-history" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Data access history</h3><EmptyState text="No access log is available. The project does not currently have authenticated user and department access logging." /></section>}

    {activeSection === "data-rights" && <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Data rights requests</h3><p className="mt-2 text-sm text-slate-400">Export, correction and deletion requests require a verified account and a backend workflow. No request is submitted from this page.</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{["Request data export", "Request correction", "Request account deletion"].map((item) => <button key={item} type="button" disabled title="Requires verified account and privacy API" className="rounded-xl border border-white/10 p-4 text-left text-sm text-slate-500 disabled:cursor-not-allowed">{item}<span className="mt-2 block text-xs">Unavailable: privacy API not configured</span></button>)}</div><EmptyState text="No privacy requests are recorded." /></section>}

    {activeSection === "privacy-policy-&-retention" && <section className="space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Where is my data?</h3><div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="p-3">Feature</th><th className="p-3">Information</th><th className="p-3">Current handling</th></tr></thead><tbody>{dataFlows.map(([feature, information, handling]) => <tr key={feature} className="border-t border-white/8 align-top"><td className="p-3 font-medium text-slate-300">{feature}</td><td className="p-3 text-slate-400">{information}</td><td className="p-3 text-slate-400">{handling}</td></tr>)}</tbody></table></div><div className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">No formal retention schedule, deletion automation or data-export service is configured. Grievance records exist only in backend process memory and are lost when that process restarts. Do not enter Aadhaar, bank credentials, OTPs, medical records or other sensitive information into this prototype.</div><p className="text-xs text-slate-500">Production deployment requires a reviewed privacy notice, defined legal basis and purpose, retention schedule, access controls, request handling and applicable legal review.</p></section>}

    <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">This screen is transparency guidance, not a consent ledger or legal privacy-rights portal. No permission is granted, revoked or recorded here.</div>
  </div>;
}

function StatusCard({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-lg font-semibold text-slate-200">{value}</p><p className="mt-2 text-xs leading-5 text-slate-500">{note}</p></div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="mt-4 rounded-xl border border-dashed border-white/10 p-6 text-sm leading-6 text-slate-400">{text}</div>;
}
