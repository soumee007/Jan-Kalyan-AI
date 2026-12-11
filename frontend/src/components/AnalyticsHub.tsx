"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Download, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import {
  Bar as RechartsBar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const API = "";

type AnalyticsGroup = { label: string; count: number | null };
type AnalyticsSnapshot = {
  source: string;
  generated_at: string;
  freshest_record_at: string | null;
  reporting_period: { start_date: string | null; end_date: string | null };
  privacy_threshold: number;
  total_grievances: number | null;
  pending_grievances: number | null;
  resolved_grievances: number | null;
  resolution_rate: number | null;
  median_resolution_hours: number | null;
  sla_compliance_rate: number | null;
  sla_compliance_message: string;
  grievance_categories: AnalyticsGroup[];
  category_trends: Array<{ period: string; category: string; count: number }>;
  departments: AnalyticsGroup[];
  languages: AnalyticsGroup[];
  districts: AnalyticsGroup[];
  resolution_trends: Array<{ period: string; count: number }>;
  filter_options: {
    departments: string[];
    districts: string[];
    categories: string[];
    languages: string[];
  };
  unavailable_sections: Record<string, string>;
};

type SectionKey = "overview" | "forecast" | "districts" | "root-causes" | "recommendations" | "benchmarks" | "copilot" | "reports";
type ForecastData = {
  available: boolean;
  reason: string | null;
  model: string | null;
  model_version?: string | null;
  data_coverage_weeks: number;
  historical_records?: number;
  forecast_horizon_days?: number;
  metric?: string;
  history: Array<{ period: string; count: number }>;
  forecast: Array<{ period: string; expected_per_day: number; lower_bound: number; upper_bound: number }>;
  uncertainty_method?: string | null;
  evaluation_metrics?: { mae: number; rmse: number; mape: number | null };
  limitations?: string;
};
type RootCauseData = { findings: Array<{ category: string; evidence_count: number; finding: string; limitation: string }>; message: string | null };
type Recommendation = { id: string; title: string; finding: string; suggested_action: string; evidence_count: number; status: string; review_note: string | null; created_at: string };
type BenchmarkData = {
  department_workload: Array<{ department: string; grievance_count: number }>;
  department_resolution_metrics?: Array<{
    department: string;
    resolved_cases: number;
    median_resolution_hours: number;
    average_resolution_hours: number;
  }>;
  district_workload?: Array<{ district: string; grievance_count: number }>;
  district_resolution_metrics?: Array<{
    district: string;
    resolved_cases: number;
    median_resolution_hours: number;
    average_resolution_hours: number;
  }>;
  reopening_rate?: number | null;
  sla_compliance_rate?: number | null;
  resolution_metrics_available: boolean;
  message: string;
};
type CopilotResult = {
  intent: string;
  metric: string;
  filters: {
    period_start: string | null;
    period_end: string | null;
    language: string | null;
    status: string;
  };
  result: AnalyticsGroup[];
  generated_at: string;
  source: string;
  explanation: string;
};
type ReportMeta = { id: string; created_by: string; generated_at: string; period_start: string | null; period_end: string | null; period_type?: string };

const sections: Array<{ key: SectionKey; label: string }> = [
  { key: "overview", label: "Intelligence Overview" },
  { key: "forecast", label: "AI Predictive Analytics" },
  { key: "districts", label: "District Intelligence Map" },
  { key: "root-causes", label: "AI Root Cause Analysis" },
  { key: "recommendations", label: "AI Recommendation Engine" },
  { key: "benchmarks", label: "Performance Benchmarking" },
  { key: "copilot", label: "Natural Language Analytics Copilot" },
  { key: "reports", label: "Weekly and Monthly Governance Reports" },
];

const colors = ["#fb923c", "#38bdf8", "#a78bfa", "#34d399", "#f472b6", "#facc15", "#60a5fa"];
const axisStyle = { fill: "#94a3b8", fontSize: 11 };
const tooltipStyle = { backgroundColor: "#07111f", border: "1px solid #334155", borderRadius: 8 };

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      typeof body?.detail === "string" ? body.detail : `Request failed (${response.status}).`,
      response.status,
    );
  }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

function EmptyAnalytics({ message }: { message: string }) {
  return <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 p-6 text-center"><p className="text-sm font-medium text-slate-300">Insufficient data</p><p className="mt-2 max-w-lg text-xs leading-5 text-slate-500">{message}</p></div>;
}

function BarChart({ groups, label }: { groups: AnalyticsGroup[]; label: string }) {
  const visible = groups.filter((group): group is { label: string; count: number } => group.count !== null);
  const max = Math.max(0, ...visible.map((group) => group.count));
  if (!visible.length || max === 0) return <EmptyAnalytics message="No countable records are available. Small groups are withheld to protect privacy." />;
  return <div role="img" aria-label={label} className="space-y-3">{visible.map((group, index) => <div key={group.label}><div className="mb-1 flex justify-between gap-3 text-xs"><span className="truncate text-slate-300">{group.label}</span><span className="text-slate-400">{group.count}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full" style={{ width: `${Math.max(4, (group.count / max) * 100)}%`, backgroundColor: colors[index % colors.length] }} /></div></div>)}</div>;
}

function AnalyticsBarChart({ groups, label }: { groups: AnalyticsGroup[]; label: string }) {
  const data = groups.filter((group): group is { label: string; count: number } => group.count !== null);
  if (!data.length || data.every((item) => item.count === 0)) {
    return <EmptyAnalytics message="No reportable chart data is available. Small groups are withheld to protect privacy." />;
  }
  return (
    <div role="img" aria-label={label} className="h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 8, right: 12, bottom: 42, left: -18 }}>
          <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={axisStyle} angle={-20} textAnchor="end" interval="preserveStartEnd" height={58} />
          <YAxis tick={axisStyle} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <RechartsBar dataKey="count" name="Records" fill="#38bdf8" radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

function CategoryDonutChart({ groups, label }: { groups: AnalyticsGroup[]; label: string }) {
  const data = groups.filter((group): group is { label: string; count: number } => group.count !== null && group.count > 0);
  if (!data.length) return <EmptyAnalytics message="No reportable categories are available. Small groups are withheld to protect privacy." />;
  return (
    <div role="img" aria-label={label} className="h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="label" innerRadius="52%" outerRadius="78%" paddingAngle={2} isAnimationActive={false}>
            {data.map((item, index) => <Cell key={item.label} fill={colors[index % colors.length]} />)}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function MonthlyTrendChart({ data, label }: { data: Array<{ period: string; count: number }>; label: string }) {
  if (!data.length) return <EmptyAnalytics message="No monthly records meet the reporting threshold for this trend." />;
  return (
    <div role="img" aria-label={label} className="h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: -16 }}>
          <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
          <XAxis dataKey="period" tick={axisStyle} />
          <YAxis tick={axisStyle} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line type="monotone" dataKey="count" name="Resolved grievances" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function MonthlyCategoryTrendChart({ data }: { data: AnalyticsSnapshot["category_trends"] }) {
  const periods = Array.from(new Set(data.map((item) => item.period))).sort();
  const categories = Array.from(new Set(data.map((item) => item.category))).sort();
  if (!periods.length || !categories.length) {
    return <EmptyAnalytics message="Monthly category trends are unavailable or withheld below the privacy threshold." />;
  }
  const values = new Map(data.map((item) => [`${item.period}:${item.category}`, item.count]));
  const chartData = periods.map((period) => {
    const point: Record<string, string | number | null> = { period };
    categories.forEach((name) => {
      point[name] = values.get(`${period}:${name}`) ?? null;
    });
    return point;
  });
  return (
    <div role="img" aria-label="Monthly reportable grievance counts by category" className="h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: -16 }}>
          <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
          <XAxis dataKey="period" tick={axisStyle} />
          <YAxis tick={axisStyle} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 11 }} />
          {categories.map((name, index) => (
            <Line key={name} type="monotone" dataKey={name} name={name} stroke={colors[index % colors.length]} strokeWidth={2} dot={false} connectNulls={false} isAnimationActive={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-1 text-[11px] text-slate-500">Only reportable category-month groups are shown; suppressed groups are not imputed.</p>
    </div>
  );
}

function ForecastChart({ data }: { data: ForecastData }) {
  const forecastWeeks = new Map<number, { expected: number; lower: number; upper: number }>();
  data.forecast.forEach((point, index) => {
    const week = Math.floor(index / 7) + 1;
    const current = forecastWeeks.get(week) ?? { expected: 0, lower: 0, upper: 0 };
    current.expected += point.expected_per_day;
    current.lower += point.lower_bound;
    current.upper += point.upper_bound;
    forecastWeeks.set(week, current);
  });
  const points = [
    ...data.history.map((point) => ({ label: point.period, historical: point.count, forecast: null, lower_bound: null, upper_bound: null })),
    ...Array.from(forecastWeeks, ([week, values]) => ({
      label: `Forecast week ${week}`,
      historical: null,
      forecast: Math.round(values.expected),
      lower_bound: Math.floor(values.lower),
      upper_bound: Math.ceil(values.upper),
    })),
  ];
  if (!points.length || points.every((point) => (point.historical ?? point.forecast ?? 0) === 0)) {
    return <EmptyAnalytics message="No countable historical or forecast values are available." />;
  }
  return (
    <div role="img" aria-label="Weekly historical grievance counts, forecast and approximate range" className="h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 16, bottom: 8, left: -16 }}>
          <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={axisStyle} />
          <YAxis tick={axisStyle} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 11 }} />
          <Line type="monotone" dataKey="historical" name="Historical" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
          <Line type="monotone" dataKey="forecast" name="Forecast" stroke="#fb923c" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
          <Line type="monotone" dataKey="lower_bound" name="Approx. lower range" stroke="#facc15" strokeDasharray="4 4" dot={false} isAnimationActive={false} />
          <Line type="monotone" dataKey="upper_bound" name="Approx. upper range" stroke="#facc15" strokeDasharray="4 4" dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="mb-4 font-semibold">{title}</h3>{children}</div>;
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-xl font-semibold text-slate-100">{value}</p></div>;
}

export default function AnalyticsHub() {
  const [section, setSection] = useState<SectionKey>("overview");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [department, setDepartment] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [language, setLanguage] = useState("");
  const [forecastDays, setForecastDays] = useState<7 | 15 | 30>(30);
  const [forecastCategory, setForecastCategory] = useState("");
  const [forecastDepartment, setForecastDepartment] = useState("");
  const [forecastMetric, setForecastMetric] = useState<"incoming" | "pending">("incoming");
  const [reportPeriod, setReportPeriod] = useState<"weekly" | "monthly" | "custom">("monthly");
  const [snapshot, setSnapshot] = useState<AnalyticsSnapshot | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [panelLoading, setPanelLoading] = useState(false);
  const [error, setError] = useState("");
  const [panelError, setPanelError] = useState("");
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [districtData, setDistrictData] = useState<{ districts: AnalyticsGroup[]; map_available: boolean; message: string } | null>(null);
  const [rootCauses, setRootCauses] = useState<RootCauseData | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [benchmarks, setBenchmarks] = useState<BenchmarkData | null>(null);
  const [copilotQuestion, setCopilotQuestion] = useState("");
  const [copilotResult, setCopilotResult] = useState<CopilotResult | null>(null);
  const [reports, setReports] = useState<ReportMeta[]>([]);
  const [reportId, setReportId] = useState("");
  const [exporting, setExporting] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (startDate) params.set("start_date", startDate);
    if (endDate) params.set("end_date", endDate);
    if (department) params.set("department", department);
    if (district) params.set("district", district);
    if (category) params.set("category", category);
    if (language) params.set("language", language);
    return params.toString();
  }, [category, department, district, endDate, language, startDate]);

  const loadSnapshot = useCallback(async () => {
    const data = await request<AnalyticsSnapshot>(`/api/v1/analytics/overview${query ? `?${query}` : ""}`);
    setSnapshot(data);
    setError("");
  }, [query]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await loadSnapshot();
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        setAuthorized(false);
      } else {
        setError(cause instanceof Error ? cause.message : "Analytics could not be loaded.");
      }
      setSnapshot(null);
    } finally {
      setLoading(false);
    }
  }, [loadSnapshot]);

  useEffect(() => {
    let active = true;
    async function checkSessionAndLoad() {
      try {
        await request("/api/v1/auth/me");
        if (!active) return;
        setAuthorized(true);
        const data = await request<AnalyticsSnapshot>(`/api/v1/analytics/overview${query ? `?${query}` : ""}`);
        if (active) {
          setSnapshot(data);
          setError("");
        }
      } catch (cause) {
        if (active) {
          if (cause instanceof ApiError && cause.status === 401) {
            setAuthorized(false);
          } else {
            setError(cause instanceof Error ? cause.message : "Administrator session could not be checked.");
          }
          setSnapshot(null);
        }
      } finally {
        if (active) {
          setAuthChecked(true);
          setLoading(false);
        }
      }
    }
    void checkSessionAndLoad();
    return () => { active = false; };
  }, [query]);

  const loadSection = useCallback(async (nextSection: SectionKey) => {
    setSection(nextSection);
    setPanelError("");
    setPanelLoading(true);
    try {
      if (nextSection === "forecast") {
        setForecast(await request<ForecastData>("/api/v1/analytics/forecasts/run", {
          method: "POST",
          body: JSON.stringify({
            days: forecastDays,
            start_date: startDate || null,
            end_date: endDate || null,
            category: forecastCategory || null,
            department: forecastDepartment || null,
            language: language || null,
            metric: forecastMetric,
          }),
        }));
      } else if (nextSection === "districts") {
        setDistrictData(await request<{ districts: AnalyticsGroup[]; map_available: boolean; message: string }>(`/api/v1/analytics/districts${query ? `?${query}` : ""}`));
      } else if (nextSection === "root-causes") {
        const params = new URLSearchParams();
        if (startDate) params.set("start_date", startDate);
        if (endDate) params.set("end_date", endDate);
        if (department) params.set("department", department);
        if (district) params.set("district", district);
        if (category) params.set("category", category);
        if (language) params.set("language", language);
        setRootCauses(await request<RootCauseData>(`/api/v1/analytics/root-causes/analyze${params.size ? `?${params}` : ""}`, { method: "POST" }));
      } else if (nextSection === "recommendations") {
        const result = await request<{ recommendations: Recommendation[] }>("/api/v1/analytics/recommendations");
        setRecommendations(result.recommendations);
      } else if (nextSection === "benchmarks") {
        const params = new URLSearchParams();
        if (startDate) params.set("start_date", startDate);
        if (endDate) params.set("end_date", endDate);
        if (department) params.set("department", department);
        if (district) params.set("district", district);
        if (category) params.set("category", category);
        if (language) params.set("language", language);
        setBenchmarks(await request<BenchmarkData>(`/api/v1/analytics/benchmarks${params.size ? `?${params}` : ""}`));
      } else if (nextSection === "reports") {
        setReports(await request<ReportMeta[]>("/api/v1/analytics/reports"));
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) setAuthorized(false);
      else setPanelError(cause instanceof Error ? cause.message : "This analytics section could not be loaded.");
    } finally {
      setPanelLoading(false);
    }
  }, [category, department, district, endDate, forecastCategory, forecastDays, forecastDepartment, forecastMetric, language, query, startDate]);

  async function exportCsv() {
    await download(`/api/v1/analytics/export${query ? `?${query}` : ""}`, "jan-kalyan-ai-analytics.csv");
  }

  async function download(path: string, filename: string) {
    setExporting(true);
    setError("");
    try {
      const response = await fetch(`${API}${path}`, { credentials: "include", cache: "no-store" });
      if (!response.ok) {
        if (response.status === 401) setAuthorized(false);
        throw new Error(`Download failed (${response.status}).`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Report export failed.");
    } finally {
      setExporting(false);
    }
  }

  async function generateRecommendations() {
    setPanelLoading(true);
    setPanelError("");
    try {
      await request("/api/v1/analytics/recommendations/generate", { method: "POST" });
      const result = await request<{ recommendations: Recommendation[] }>("/api/v1/analytics/recommendations");
      setRecommendations(result.recommendations);
    } catch (cause) {
      setPanelError(cause instanceof Error ? cause.message : "Recommendations could not be generated.");
    } finally {
      setPanelLoading(false);
    }
  }

  async function reviewRecommendation(id: string, decision: "accepted" | "rejected" | "modified") {
    const modifiedAction = decision === "modified"
      ? window.prompt("Enter the revised investigation action:")?.trim()
      : undefined;
    if (decision === "modified" && !modifiedAction) return;
    setPanelLoading(true);
    setPanelError("");
    try {
      await request(`/api/v1/analytics/recommendations/${id}/review`, {
        method: "POST",
        body: JSON.stringify({
          decision,
          note: decision === "accepted"
            ? "Accepted for human follow-up."
            : decision === "rejected"
              ? "Not accepted for follow-up."
              : "Modified by an authorized reviewer.",
          modified_action: modifiedAction,
        }),
      });
      const result = await request<{ recommendations: Recommendation[] }>("/api/v1/analytics/recommendations");
      setRecommendations(result.recommendations);
    } catch (cause) {
      setPanelError(cause instanceof Error ? cause.message : "Recommendation review failed.");
    } finally {
      setPanelLoading(false);
    }
  }

  async function submitCopilot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPanelLoading(true);
    setPanelError("");
    setCopilotResult(null);
    try {
      setCopilotResult(await request<CopilotResult>("/api/v1/analytics/copilot/query", {
        method: "POST",
        body: JSON.stringify({ question: copilotQuestion }),
      }));
    } catch (cause) {
      setPanelError(cause instanceof Error ? cause.message : "Copilot query failed.");
    } finally {
      setPanelLoading(false);
    }
  }

  async function generateReport() {
    setPanelLoading(true);
    setPanelError("");
    try {
      const result = await request<{ id: string }>("/api/v1/analytics/reports/generate", {
        method: "POST",
        body: JSON.stringify({
          start_date: startDate || null,
          end_date: endDate || null,
          period_type: reportPeriod,
          department: department || null,
          district: district || null,
          category: category || null,
          language: language || null,
        }),
      });
      setReportId(result.id);
      setReports(await request<ReportMeta[]>("/api/v1/analytics/reports"));
    } catch (cause) {
      setPanelError(cause instanceof Error ? cause.message : "Report could not be generated.");
    } finally {
      setPanelLoading(false);
    }
  }

  async function logout() {
    try {
      await request("/api/v1/auth/logout", { method: "POST" });
      setAuthorized(false);
      setSnapshot(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign out failed.");
    }
  }

  if (!authChecked || loading && !snapshot) {
    return <p className="rounded-xl border border-white/8 p-5 text-sm text-slate-400">Checking administrator access…</p>;
  }

  if (!authorized) {
    return <section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#0c1a2b] p-8 text-center">
      <ShieldCheck className="mx-auto text-orange-300" size={32} />
      <h2 className="mt-4 text-2xl font-semibold">Administrator sign-in required</h2>
      <p className="mt-3 text-sm leading-6 text-slate-400">Intelligence Analytics contains restricted aggregate reports. Sign in with an administrator account to continue.</p>
      {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
      <Link href="/login?mode=admin" className="mt-6 inline-flex rounded-xl bg-orange-300 px-5 py-3 text-sm font-semibold text-slate-950">Administrator sign in</Link>
    </section>;
  }

  const total = snapshot?.total_grievances === null ? "Withheld" : snapshot?.total_grievances ?? "—";
  const pending = snapshot?.pending_grievances === null ? "Withheld" : snapshot?.pending_grievances ?? "—";
  const resolved = snapshot?.resolved_grievances === null ? "Withheld" : snapshot?.resolved_grievances ?? "—";

  return <div className="space-y-6">
    <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">GOVERNANCE INTELLIGENCE CENTER</p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div><h2 className="text-3xl font-bold md:text-4xl">Governance Intelligence Center</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Evidence-led analytics from persisted grievance records. Unconfigured datasets are reported as unavailable; no synthetic metrics are mixed into reports.</p></div>
        <div className="flex gap-2">
          <Link href="/dashboard/analytics/research" className="rounded-lg border border-white/20 px-3 py-2 text-sm">Research &amp; Methodology</Link>
          <button type="button" onClick={() => void refresh()} disabled={loading} className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm disabled:opacity-50"><RefreshCw size={15} className={loading ? "animate-spin" : ""} />Refresh</button>
          <button type="button" onClick={() => void exportCsv()} disabled={exporting || !snapshot} className="flex items-center gap-2 rounded-lg bg-orange-300 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50"><Download size={15} />Export CSV</button>
          <button type="button" onClick={() => void logout()} className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm"><LogOut size={15} />Sign out</button>
        </div>
      </div>
    </section>

    {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">{error}</p>}

    <form onSubmit={(event) => { event.preventDefault(); void refresh(); }} className="grid gap-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-4 sm:grid-cols-2 lg:grid-cols-6">
      <label className="text-xs text-slate-400">From<input type="date" value={startDate} max={endDate || undefined} onChange={(event) => setStartDate(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" /></label>
      <label className="text-xs text-slate-400">To<input type="date" value={endDate} min={startDate || undefined} onChange={(event) => setEndDate(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" /></label>
      <label className="text-xs text-slate-400">Department<select value={department} onChange={(event) => setDepartment(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="">All departments</option>{snapshot?.filter_options.departments.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="text-xs text-slate-400">District<select value={district} onChange={(event) => setDistrict(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="">All districts</option>{snapshot?.filter_options.districts.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="text-xs text-slate-400">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="">All categories</option>{snapshot?.filter_options.categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="text-xs text-slate-400">Language<select value={language} onChange={(event) => setLanguage(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="">All languages</option><option value="bn">বাংলা</option><option value="hi">हिन्दी</option><option value="en">English</option></select></label>
      <button className="self-end rounded-lg bg-orange-300 px-4 py-2.5 text-sm font-semibold text-slate-950">Apply filters</button>
    </form>
    <p className="text-xs leading-5 text-slate-500">State-level filtering and GIS boundaries are unavailable because grievance records do not include a verified state field or boundary dataset.</p>

    {snapshot && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      <Metric label="Reportable grievances" value={total} />
      <Metric label="Pending" value={pending} />
      <Metric label="Resolved" value={resolved} />
      <Metric label="Resolution rate" value={snapshot.resolution_rate === null ? "Not available" : `${snapshot.resolution_rate}%`} />
      <Metric label="Median resolution time" value={snapshot.median_resolution_hours === null ? "Not available" : `${snapshot.median_resolution_hours} hours`} />
      <Metric label="SLA compliance" value={snapshot.sla_compliance_rate === null ? "Not configured" : `${snapshot.sla_compliance_rate}%`} />
    </div>}

    <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-4">
      <div className="flex gap-2 overflow-x-auto pb-2">{sections.map(({ key, label }) => <button key={key} type="button" onClick={() => void loadSection(key)} aria-pressed={section === key} className={`shrink-0 rounded-lg px-3 py-2 text-xs ${section === key ? "bg-orange-300 font-semibold text-slate-950" : "border border-white/10 text-slate-300"}`}>{label}</button>)}</div>
      {panelError && <p role="alert" className="mt-3 rounded-lg border border-red-400/20 p-3 text-sm text-red-200">{panelError}</p>}
      {panelLoading && <p className="mt-4 text-sm text-slate-400">Loading section…</p>}
      <div className="mt-4">
        {section === "overview" && snapshot && (
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Complaint category mix"><CategoryDonutChart groups={snapshot.grievance_categories} label="Complaint category distribution" /></Panel>
            <Panel title="Department workload"><AnalyticsBarChart groups={snapshot.departments} label="Department workload" /></Panel>
            <Panel title="Monthly category trends"><MonthlyCategoryTrendChart data={snapshot.category_trends} /></Panel>
            <Panel title="Monthly resolved grievances"><MonthlyTrendChart data={snapshot.resolution_trends} label="Monthly resolved grievance trend" /></Panel>
            <Panel title="Language demand"><AnalyticsBarChart groups={snapshot.languages} label="Language usage" /></Panel>
            <Panel title="District service demand"><AnalyticsBarChart groups={snapshot.districts} label="District service demand" /></Panel>
            <Panel title="Scholarship and document trends"><div className="space-y-3"><EmptyAnalytics message={snapshot.unavailable_sections.scholarships} /><EmptyAnalytics message={snapshot.unavailable_sections.documents} /></div></Panel>
            <Panel title="Resolution and SLA definitions"><p className="text-sm leading-6 text-slate-400">Resolution rate uses resolved records divided by reportable grievance records in the selected period. SLA compliance is not calculated because no SLA rules or due dates are stored.</p><p className="mt-3 text-xs text-amber-200/80">{snapshot.sla_compliance_message}</p></Panel>
          </div>
        )}
        {section === "forecast" && <div className="space-y-5"><div className="grid gap-3 rounded-xl border border-white/8 bg-[#0c1a2b] p-4 sm:grid-cols-2 lg:grid-cols-5"><label className="text-xs text-slate-400">Horizon<select value={forecastDays} onChange={(event) => setForecastDays(Number(event.target.value) as 7 | 15 | 30)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value={7}>7 days</option><option value={15}>15 days</option><option value={30}>30 days</option></select></label><label className="text-xs text-slate-400">Forecast metric<select value={forecastMetric} onChange={(event) => setForecastMetric(event.target.value as "incoming" | "pending")} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="incoming">Incoming grievances</option><option value="pending">Pending workload</option></select></label><label className="text-xs text-slate-400">Category<select value={forecastCategory} onChange={(event) => setForecastCategory(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="">All categories</option>{snapshot?.filter_options.categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-xs text-slate-400">Department<select value={forecastDepartment} onChange={(event) => setForecastDepartment(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="">All departments</option>{snapshot?.filter_options.departments.map((item) => <option key={item}>{item}</option>)}</select></label><button type="button" disabled={panelLoading} onClick={() => void loadSection("forecast")} className="self-end rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50">Run forecast</button></div>{forecast?.available ? <div className="grid gap-5 lg:grid-cols-2"><Panel title="Historical vs forecast volume"><p className="mb-4 text-xs text-slate-400">{forecast.model} · {forecast.data_coverage_weeks} weeks · {forecast.historical_records} records · {forecast.forecast_horizon_days}-day horizon</p><ForecastChart data={forecast} /></Panel><Panel title="Daily forecast and evaluation"><div className="mb-4 grid grid-cols-2 gap-3 text-xs"><p className="rounded-lg border border-white/8 p-3">MAE <strong className="ml-2">{forecast.evaluation_metrics?.mae ?? "—"}</strong></p><p className="rounded-lg border border-white/8 p-3">RMSE <strong className="ml-2">{forecast.evaluation_metrics?.rmse ?? "—"}</strong></p></div><div className="max-h-80 overflow-auto"><table className="w-full text-left text-sm"><thead className="text-slate-400"><tr><th className="p-2">Date</th><th className="p-2">Expected/day</th><th className="p-2">Approx. range/day</th></tr></thead><tbody>{forecast.forecast.map((item) => <tr key={item.period} className="border-t border-white/8"><td className="p-2">{item.period}</td><td className="p-2">{item.expected_per_day}</td><td className="p-2">{item.lower_bound}–{item.upper_bound}</td></tr>)}</tbody></table></div><p className="mt-3 text-xs text-amber-200/80">{forecast.uncertainty_method}</p><p className="mt-2 text-xs text-slate-400">{forecast.limitations}</p></Panel></div> : <Panel title="Forecast availability"><EmptyAnalytics message={forecast?.reason || "Run a forecast to check whether the stored history supports a statistical estimate."} /></Panel>}</div>}
        {section === "districts" && <div className="grid gap-5 lg:grid-cols-2"><Panel title="District-level aggregates"><BarChart groups={districtData?.districts ?? snapshot?.districts ?? []} label="District grievance aggregates" /></Panel><Panel title="Map readiness"><EmptyAnalytics message={districtData?.message || snapshot?.unavailable_sections.district_map || "Verified district boundaries are not configured. Aggregate counts are shown without a map."} /></Panel></div>}
        {section === "root-causes" && <Panel title="Evidence-backed patterns">{rootCauses?.findings.length ? <div className="space-y-3">{rootCauses.findings.map((item) => <article key={item.category} className="rounded-xl border border-white/8 p-4"><div className="flex flex-wrap justify-between gap-2"><h4 className="font-medium">{item.category}</h4><span className="text-xs text-slate-400">{item.evidence_count} records</span></div><p className="mt-2 text-sm text-slate-300">{item.finding}</p><p className="mt-2 text-xs text-amber-200/80">{item.limitation}</p></article>)}</div> : <EmptyAnalytics message={rootCauses?.message || "Select this section to inspect reportable repeated categories."} />}</Panel>}
        {section === "recommendations" && <Panel title="Human-reviewed recommendations"><button type="button" disabled={panelLoading} onClick={() => void generateRecommendations()} className="mb-4 rounded-lg bg-cyan-300 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50">Generate from reportable findings</button>{recommendations.length ? <div className="space-y-3">{recommendations.map((item) => <article key={item.id} className="rounded-xl border border-white/8 p-4"><div className="flex flex-wrap justify-between gap-2"><h4 className="font-medium">{item.title}</h4><span className="text-xs text-slate-400">{item.status.replace("_", " ")}</span></div><p className="mt-2 text-sm text-slate-300">{item.finding}</p><p className="mt-2 text-sm text-slate-400">Suggested investigation: {item.suggested_action}</p><p className="mt-2 text-xs text-slate-500">Evidence count: {item.evidence_count} · Recommendations never trigger automatic administrative action.</p>{item.status === "pending_review" && <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void reviewRecommendation(item.id, "accepted")} className="rounded-lg border border-emerald-300/20 px-3 py-2 text-xs text-emerald-200">Accept for follow-up</button><button type="button" onClick={() => void reviewRecommendation(item.id, "modified")} className="rounded-lg border border-cyan-300/20 px-3 py-2 text-xs text-cyan-200">Modify action</button><button type="button" onClick={() => void reviewRecommendation(item.id, "rejected")} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300">Reject</button></div>}</article>)}</div> : <EmptyAnalytics message="No evidence-backed recommendations have been created." />}<p className="mt-4 text-xs text-slate-500">Review decisions are audited. Assignment to individual officers and outcome tracking require an authorized staff directory and are not configured.</p></Panel>}
        {section === "benchmarks" && <div className="grid gap-5 lg:grid-cols-2"><Panel title="Department workload"><div className="space-y-3">{benchmarks?.department_workload.map((item) => <div key={item.department} className="flex justify-between gap-4 border-b border-white/8 pb-2 text-sm"><span>{item.department}</span><span className="text-slate-400">{item.grievance_count}</span></div>)}</div></Panel><Panel title="Department resolution times">{benchmarks?.department_resolution_metrics?.length ? <div className="space-y-3">{benchmarks.department_resolution_metrics.map((item) => <div key={item.department} className="border-b border-white/8 pb-3 text-sm"><p>{item.department} · {item.resolved_cases} resolved cases</p><p className="mt-1 text-xs text-slate-400">Median {item.median_resolution_hours} h · average {item.average_resolution_hours} h</p></div>)}</div> : <EmptyAnalytics message="Median and average are shown only when at least five resolved cases exist in a department." />}<p className="mt-3 text-xs text-slate-500">Reopen rate: {benchmarks?.reopening_rate == null ? "Insufficient reportable data" : `${benchmarks.reopening_rate}%`} · SLA: not configured</p></Panel><Panel title="District workload"><div className="space-y-3">{benchmarks?.district_workload?.length ? benchmarks.district_workload.map((item) => <div key={item.district} className="flex justify-between gap-4 border-b border-white/8 pb-2 text-sm"><span>{item.district}</span><span className="text-slate-400">{item.grievance_count}</span></div>) : <EmptyAnalytics message="Only districts with at least five reportable cases are shown." />}</div></Panel><Panel title="District resolution times">{benchmarks?.district_resolution_metrics?.length ? <div className="space-y-3">{benchmarks.district_resolution_metrics.map((item) => <div key={item.district} className="border-b border-white/8 pb-3 text-sm"><p>{item.district} · {item.resolved_cases} resolved cases</p><p className="mt-1 text-xs text-slate-400">Median {item.median_resolution_hours} h · average {item.average_resolution_hours} h</p></div>)}</div> : <EmptyAnalytics message="Resolution times are shown only when five resolved cases exist in a district." />}</Panel><div className="lg:col-span-2"><EmptyAnalytics message={benchmarks?.message || "Case mix, department responsibilities and SLA definitions must be included before fair rankings are possible."} /></div></div>}
        {section === "copilot" && <Panel title="Natural Language Analytics Copilot"><p className="mb-4 text-sm text-slate-400">Ask in English, Bengali or Hindi about district, department, category, language, pending cases or supported resolution-time aggregates. Questions are mapped to predefined, read-only metrics; arbitrary SQL is never executed.</p><form onSubmit={submitCopilot} className="flex flex-col gap-2 sm:flex-row"><input required minLength={3} maxLength={500} value={copilotQuestion} onChange={(event) => setCopilotQuestion(event.target.value)} placeholder="Which district has the most pending complaints?" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#07111f] p-3 text-sm" /><button disabled={panelLoading} className="rounded-lg bg-orange-300 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-50">Ask</button></form>{copilotResult && <div className="mt-4 rounded-xl border border-cyan-300/15 bg-cyan-300/5 p-4"><p className="text-sm font-medium">Matched metric: {copilotResult.metric} · {copilotResult.intent}</p><p className="mt-1 text-xs text-slate-400">{copilotResult.explanation}</p><p className="mt-1 text-xs text-slate-500">Filters: {copilotResult.filters.period_start || "all available"} to {copilotResult.filters.period_end || "all available"} · Language: {copilotResult.filters.language || "all"} · Status: {copilotResult.filters.status}</p><div className="mt-4"><BarChart groups={copilotResult.result} label={`Copilot ${copilotResult.intent} results`} /></div><p className="mt-3 text-xs text-slate-500">Source: {copilotResult.source} · {new Date(copilotResult.generated_at).toLocaleString()}</p></div>}</Panel>}
        {section === "reports" && <Panel title="Governance report studio"><p className="mb-4 text-sm text-slate-400">Reports include the period, applied filters, source snapshot, extraction time, calculation definitions and limitations.</p><div className="mb-4 flex flex-wrap items-end gap-3"><label className="text-xs text-slate-400">Reporting period<select value={reportPeriod} onChange={(event) => setReportPeriod(event.target.value as "weekly" | "monthly" | "custom")} className="mt-2 block rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="weekly">Current week</option><option value="monthly">Current month</option><option value="custom">Custom date filters</option></select></label><button type="button" disabled={panelLoading} onClick={() => void generateReport()} className="rounded-lg bg-orange-300 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50">Generate report</button></div>{reportId && <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => void download(`/api/v1/analytics/reports/${reportId}/download?format=csv`, `jan-kalyan-ai-report-${reportId}.csv`)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Download CSV</button><button type="button" onClick={() => void download(`/api/v1/analytics/reports/${reportId}/download?format=xlsx`, `jan-kalyan-ai-report-${reportId}.xlsx`)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Download Excel</button><button type="button" onClick={() => void download(`/api/v1/analytics/reports/${reportId}/download?format=pdf`, `jan-kalyan-ai-report-${reportId}.pdf`)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Download PDF</button><button type="button" onClick={() => void download(`/api/v1/analytics/reports/${reportId}/download?format=json`, `jan-kalyan-ai-report-${reportId}.json`)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Download JSON</button></div>}{reports.length > 0 && <div className="mt-5 space-y-2">{reports.map((report) => <div key={report.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/8 p-3 text-xs"><span>{report.period_type || "Custom"} · {new Date(report.generated_at).toLocaleString()} · {report.period_start || "All available"} – {report.period_end || "All available"}</span><button type="button" onClick={() => { setReportId(report.id); void download(`/api/v1/analytics/reports/${report.id}/download?format=csv`, `jan-kalyan-ai-report-${report.id}.csv`); }} className="text-cyan-300">Download CSV</button></div>)}</div>}{reports.length === 0 && <p className="mt-4 text-xs text-slate-500">No reports have been generated yet.</p>}<p className="mt-4 text-xs text-amber-200/80">Scholarship, document-verification, SLA and GIS data remain unavailable until their source systems and verified boundary data are connected.</p></Panel>}
      </div>
    </section>

    {snapshot && <p className="text-xs leading-5 text-slate-500">Source: {snapshot.source} · Generated: {new Date(snapshot.generated_at).toLocaleString()} · Period: {snapshot.reporting_period.start_date || "all available"} to {snapshot.reporting_period.end_date || "all available"} · Privacy threshold: {snapshot.privacy_threshold}. Citizen-level fields are not returned.</p>}
  </div>;
}
