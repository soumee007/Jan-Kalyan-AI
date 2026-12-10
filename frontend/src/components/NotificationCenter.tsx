"use client";

import { useMemo, useState } from "react";

type ChannelPreferences = {
  email: boolean;
  sms: boolean;
  inApp: boolean;
  language: "en" | "hi" | "bn";
  quietHours: boolean;
};

type NotificationRecord = {
  id: string;
  category: string;
  title: string;
  preview: string;
  priority: string;
  status: "queued" | "sent" | "delivered" | "failed" | "read";
  createdAt: string;
  isRead: boolean;
};

const storageKey = "loksetu-notification-preferences";
const categories = ["All categories", "Grievance status", "Scholarship reminders", "Missing documents", "Officer responses", "Application progress", "Verification updates", "Security", "System"];

function isPreferences(value: unknown): value is ChannelPreferences {
  if (!value || typeof value !== "object") return false;
  const preferences = value as Partial<ChannelPreferences>;
  return typeof preferences.email === "boolean" &&
    typeof preferences.sms === "boolean" &&
    typeof preferences.inApp === "boolean" &&
    typeof preferences.quietHours === "boolean" &&
    ["en", "hi", "bn"].includes(String(preferences.language));
}

export default function NotificationCenter() {
  const [notifications] = useState<NotificationRecord[]>([]);
  const [tab, setTab] = useState<"all" | "unread" | "read" | "history">("all");
  const [category, setCategory] = useState("All categories");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<NotificationRecord | null>(null);
  const [preferences, setPreferences] = useState<ChannelPreferences>({ email: false, sms: false, inApp: false, language: "en", quietHours: false });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => notifications.filter((notification) => {
    const tabMatch = tab === "history" || tab === "all" || (tab === "unread" ? !notification.isRead : notification.isRead);
    const categoryMatch = category === "All categories" || notification.category === category;
    const searchMatch = `${notification.title} ${notification.preview}`.toLowerCase().includes(search.trim().toLowerCase());
    return tabMatch && categoryMatch && searchMatch;
  }), [category, notifications, search, tab]);

  function loadPreferences() {
    setError("");
    try {
      const savedValue = localStorage.getItem(storageKey);
      if (!savedValue) {
        setError("No saved browser preferences were found.");
        return;
      }
      const parsed: unknown = JSON.parse(savedValue);
      if (!isPreferences(parsed)) throw new Error("Saved notification preferences have an invalid format.");
      setPreferences(parsed);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load browser preferences.");
    }
  }

  function savePreferences() {
    setError("");
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
      setSaved(true);
    } catch (cause) {
      setSaved(false);
      setError(cause instanceof Error ? cause.message : "Could not save browser preferences.");
    }
  }

  function updatePreference<K extends keyof ChannelPreferences>(key: K, value: ChannelPreferences[K]) {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  return <div className="space-y-6">
    <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">MODULE 13 · NOTIFICATION CENTER</p>
      <h2 className="mt-3 text-3xl font-bold md:text-4xl">Your service updates, in one place.</h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Review service notices and set local channel preferences. No notification events or delivery provider are connected to this prototype.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">{["Queued", "Sent", "Delivered"].map((status) => <div key={status} className="rounded-xl border border-white/15 bg-black/10 p-4"><p className="text-xs text-slate-300">{status}</p><p className="mt-1 text-xl font-semibold">Not available</p></div>)}</div>
    </section>

    {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-200">{error}</p>}
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">Notifications & history</h3><div className="flex gap-2"><button type="button" disabled={!notifications.length} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 disabled:opacity-40">Mark all read</button><button type="button" disabled={!notifications.length} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 disabled:opacity-40">Delete selected</button></div></div>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_220px]"><input value={search} onChange={(event) => setSearch(event.target.value)} className="rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Search notifications" /><select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
        <div className="mt-4 flex gap-2 overflow-x-auto">{[["all", "All"], ["unread", "Unread"], ["read", "Read"], ["history", "History"]].map(([value, label]) => <button key={value} type="button" onClick={() => setTab(value as typeof tab)} className={`rounded-lg px-3 py-2 text-xs ${tab === value ? "bg-orange-400 font-semibold text-slate-950" : "border border-white/10 text-slate-300"}`}>{label}</button>)}</div>
        <div className="mt-4 space-y-3">{filtered.length ? filtered.map((notification) => <button key={notification.id} type="button" onClick={() => setSelected(notification)} className="w-full rounded-xl border border-white/8 p-4 text-left hover:border-orange-400/25"><div className="flex justify-between gap-2"><span className="font-medium text-slate-200">{notification.title}</span><span className="text-xs text-slate-500">{notification.priority}</span></div><p className="mt-2 text-sm text-slate-400">{notification.preview}</p><p className="mt-2 text-xs text-slate-500">{notification.category} · {notification.status} · {new Date(notification.createdAt).toLocaleString()}</p></button>) : <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 p-6 text-center"><p className="text-sm font-medium text-slate-300">No notifications to display</p><p className="mt-2 max-w-md text-xs leading-5 text-slate-500">{notifications.length ? "No notification matches those filters." : "Notifications require a signed-in citizen account and an event-backed notification service. No sample events are shown."}</p></div>}</div>
        {selected && <div role="dialog" aria-modal="true" aria-label="Notification details" className="mt-4 rounded-xl border border-orange-400/20 bg-orange-400/5 p-4"><div className="flex justify-between"><h4 className="font-medium">{selected.title}</h4><button type="button" onClick={() => setSelected(null)} className="text-xs text-orange-300">Close</button></div><p className="mt-2 text-sm text-slate-300">{selected.preview}</p><p className="mt-2 text-xs text-slate-500">Delivery status: {selected.status}. Provider delivery is not inferred.</p></div>}
      </section>

      <aside className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
        <h3 className="font-semibold">Notification preferences</h3>
        <p className="text-xs leading-5 text-slate-500">Saved only in this browser. These settings are not sent to a server and do not subscribe you to email/SMS.</p>
        <label className="block text-xs text-slate-400">Language<select value={preferences.language} onChange={(event) => updatePreference("language", event.target.value as ChannelPreferences["language"])} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="en">English</option><option value="hi">Hindi</option><option value="bn">Bengali</option></select></label>
        {[["inApp", "In-app alerts"], ["email", "Email preference"], ["sms", "SMS preference"], ["quietHours", "Quiet hours (10 PM–8 AM)"]].map(([key, label]) => <label key={key} className="flex items-center justify-between gap-3 rounded-lg border border-white/8 p-3 text-sm text-slate-300"><span>{label}</span><input type="checkbox" checked={preferences[key as keyof ChannelPreferences] as boolean} onChange={(event) => updatePreference(key as keyof ChannelPreferences, event.target.checked)} className="accent-orange-400" /></label>)}
        <div className="flex gap-2"><button type="button" onClick={savePreferences} className="flex-1 rounded-lg bg-orange-400 px-3 py-2.5 text-sm font-semibold text-slate-950">Save on this device</button><button type="button" onClick={loadPreferences} className="rounded-lg border border-white/15 px-3 py-2.5 text-xs text-slate-300">Load</button></div>
        {saved && <p role="status" className="text-xs text-emerald-300">Preferences saved locally on this device.</p>}
        <p className="border-t border-white/8 pt-3 text-xs leading-5 text-slate-500">Email, SMS and WhatsApp adapters, retry policies, delivery logs and notification persistence are not configured. No delivery is claimed.</p>
      </aside>
    </div>
  </div>;
}
