"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { StaticPreviewNotice } from "@/components/PreviewNotice";
import { isStaticPreview } from "@/lib/deployment";

const API = "";
type LoginMode = "citizen" | "register" | "admin";

export default function LoginPage() {
  if (isStaticPreview) {
    return (
      <main className="min-h-screen bg-slate-950 px-5 py-12 text-slate-100">
        <div className="mx-auto max-w-2xl space-y-6">
          <h1 className="text-3xl font-bold">Sign-in is unavailable in this preview</h1>
          <StaticPreviewNotice />
          <Link href="/overview" className="inline-flex rounded-xl bg-orange-300 px-5 py-3 font-semibold text-slate-950">Continue to the public preview</Link>
        </div>
      </main>
    );
  }

  return (
    <Suspense fallback={<main className="min-h-screen bg-black p-8 text-sm text-slate-400">Loading sign-in…</main>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<LoginMode>(() => searchParams.get("mode") === "admin" ? "admin" : "citizen");
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [language, setLanguage] = useState("bn");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingOtp, setPendingOtp] = useState(false);
  const [challengeId, setChallengeId] = useState("");
  const [otp, setOtp] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (mode === "register" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const path = mode === "admin"
        ? "/api/v1/auth/login"
        : mode === "register"
          ? "/api/v1/auth/citizens/register"
          : "/api/v1/auth/citizens/login";
      const payload = mode === "admin"
        ? { email, password }
        : mode === "register"
          ? {
            full_name: fullName,
            mobile,
            email: email || null,
            password,
            preferred_language: language,
            state,
            district: district || null,
          }
          : { mobile, password };
      const response = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        const detail = typeof body?.detail === "string" ? body.detail : `Request failed (${response.status}).`;
        throw new Error(detail);
      }

      if (mode === "register" || mode === "admin" || body?.verification_status === "pending_otp") {
        if (typeof body?.challenge_id !== "string") {
          throw new Error("The server did not return an OTP challenge. Please try again.");
        }
        setChallengeId(body.challenge_id);
        setOtp("");
        setPendingOtp(true);
        setMessage(`A verification code was sent to ${mode === "admin" ? "the administrator mobile on file" : `+91 ${mobile}`}.`);
        return;
      }
      router.push("/overview");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not complete the request.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const path = mode === "admin"
        ? "/api/v1/auth/login/verify-otp"
        : "/api/v1/auth/citizens/verify-otp";
      const response = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ challenge_id: challengeId, otp }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        const detail = typeof body?.detail === "string" ? body.detail : `Request failed (${response.status}).`;
        throw new Error(detail);
      }
      router.push(mode === "admin" ? "/dashboard/analytics" : "/overview");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not verify the code.");
    } finally {
      setBusy(false);
    }
  }

  async function resendOtp() {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch(`${API}/api/v1/auth/otp/resend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ challenge_id: challengeId }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        const detail = typeof body?.detail === "string" ? body.detail : `Request failed (${response.status}).`;
        throw new Error(detail);
      }
      if (typeof body?.challenge_id !== "string") {
        throw new Error("The server did not return a new OTP challenge. Please try again.");
      }
      setChallengeId(body.challenge_id);
      setOtp("");
      setMessage("A new verification code was sent.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not resend the code.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: LoginMode) {
    setMode(nextMode);
    setPasswordVisible(false);
    setError("");
    setMessage("");
    setPendingOtp(false);
    setChallengeId("");
    setOtp("");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(255,255,255,.025),transparent_38%),radial-gradient(ellipse_at_90%_15%,rgba(251,146,60,.08),transparent_34%)]" />
      <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 md:px-8">
        <Link href="/overview" className="flex items-center gap-3" aria-label="Jan Kalyan AI home">
          <Image
            src="/jan-kalyan-ai.png"
            alt=""
            width={1152}
            height={648}
            priority
            className="h-11 w-16 shrink-0 rounded-lg object-contain"
          />
          <span>
            <span className="block text-sm font-bold tracking-wide">JAN KALYAN <span className="text-emerald-400">AI</span></span>
            <span className="block text-[10px] text-slate-500">Citizen services · India</span>
          </span>
        </Link>
      </header>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-5 md:px-8 lg:grid-cols-[1fr_480px] lg:items-center lg:gap-16 lg:py-12">
        <section className="max-w-2xl">
          <Image
            src="/ashoka-stambha.png"
            alt="Stylized Ashoka Stambha emblem artwork"
            width={896}
            height={700}
            priority
            className="mx-auto w-full max-w-[360px] rounded-2xl object-contain shadow-[0_0_60px_rgba(251,146,60,.12)] sm:max-w-[430px] lg:mx-0"
          />
          <p className="mt-4 rounded-xl border border-amber-300/15 bg-amber-300/5 p-3 text-xs leading-5 text-amber-100/80">
            Jan Kalyan AI is an independent public-service guidance prototype, not an official government website.
          </p>
          <p className="mt-7 text-xs font-semibold tracking-[0.2em] text-cyan-300">PUBLIC SERVICES · MULTILINGUAL ACCESS</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Government services, <span className="text-orange-300">made simpler.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-400">
            Find service guidance, prepare documents and explore public-service information in your preferred language.
          </p>
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
              <ShieldCheck className="mt-0.5 shrink-0 text-emerald-300" size={18} />
              <p className="text-sm leading-6 text-slate-300">Admin accounts are provisioned privately; public admin registration is disabled.</p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
              <LockKeyhole className="mt-0.5 shrink-0 text-cyan-300" size={18} />
              <p className="text-sm leading-6 text-slate-300">Never enter Aadhaar, PAN, bank details or government-portal OTPs to register.</p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-[#090909]/95 p-5 shadow-2xl shadow-black/50 sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">WELCOME TO JAN KALYAN AI</p>
            <h2 className="mt-2 text-2xl font-semibold">
              {mode === "register" ? "Create citizen account" : mode === "admin" ? "Administrator sign in" : "Sign in"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {mode === "admin" ? "Authorized administrators only." : "Choose how you want to continue."}
            </p>
          </div>

          <div className="mb-5 grid grid-cols-3 gap-1 rounded-xl border border-white/8 bg-black/20 p-1">
            {([
              ["citizen", "Citizen"],
              ["register", "Register"],
              ["admin", "Admin"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => changeMode(key)}
                aria-pressed={mode === key}
                className={`rounded-lg px-2 py-2.5 text-xs font-medium transition ${mode === key ? "bg-orange-300 text-slate-950" : "text-slate-400 hover:text-white"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={pendingOtp ? verifyOtp : submit} className="space-y-4">
            {pendingOtp ? (
              <div className="space-y-4 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4">
                <div>
                  <p className="font-medium">{mode === "admin" ? "Administrator verification" : "Verify your mobile number"}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    Enter the six-digit SMS code. It expires in five minutes.
                  </p>
                </div>
                <Field label="Six-digit OTP">
                  <input
                    required
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    className={inputClass}
                  />
                </Field>
                <div className="flex flex-wrap gap-3 text-xs">
                  <button type="button" disabled={busy} onClick={() => void resendOtp()} className="text-cyan-300 hover:text-cyan-200 disabled:opacity-50">
                    Resend code
                  </button>
                  <button type="button" onClick={() => { setPendingOtp(false); setChallengeId(""); setOtp(""); setError(""); setMessage(""); }} className="text-slate-400 hover:text-white">
                    Back to sign in
                  </button>
                </div>
              </div>
            ) : (
              <>
            {mode === "register" && (
              <Field label="Full name">
                <input required autoComplete="name" minLength={2} maxLength={160} value={fullName} onChange={(event) => setFullName(event.target.value)} className={inputClass} />
              </Field>
            )}
            {mode === "admin" ? (
              <Field label="Administrator email">
                <input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
              </Field>
            ) : (
              <Field label="Mobile number">
                <input required type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength={10} placeholder="10-digit mobile number" value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))} className={inputClass} />
              </Field>
            )}
            {mode === "register" && (
              <>
                <Field label="Email address (optional)">
                  <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Preferred language">
                    <select required value={language} onChange={(event) => setLanguage(event.target.value)} className={inputClass}>
                      <option value="bn">বাংলা</option>
                      <option value="hi">हिन्दी</option>
                      <option value="en">English</option>
                    </select>
                  </Field>
                  <Field label="State">
                    <input required minLength={2} maxLength={100} autoComplete="address-level1" value={state} onChange={(event) => setState(event.target.value)} className={inputClass} />
                  </Field>
                </div>
                <Field label="District (optional)">
                  <input maxLength={120} autoComplete="address-level2" value={district} onChange={(event) => setDistrict(event.target.value)} className={inputClass} />
                </Field>
              </>
            )}
            <div>
              <label htmlFor="account-password" className="block text-xs font-medium text-slate-300">Password</label>
              <span className="relative mt-2 block">
                <input id="account-password" required type={passwordVisible ? "text" : "password"} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 12 : 1} maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} className={`${inputClass} mt-0 pr-12`} />
                <button type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? "Hide password" : "Show password"} aria-pressed={passwordVisible} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-white">
                  {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </div>
            {mode === "register" && (
              <div>
                <label htmlFor="confirm-password" className="block text-xs font-medium text-slate-300">Confirm password</label>
                <span className="relative mt-2 block">
                  <input id="confirm-password" required type={passwordVisible ? "text" : "password"} autoComplete="new-password" minLength={12} maxLength={256} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={`${inputClass} mt-0 pr-12`} />
                  <button type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? "Hide passwords" : "Show passwords"} aria-pressed={passwordVisible} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-white">
                    {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
              </div>
            )}

            {mode === "register" && (
              <p className="rounded-xl border border-cyan-300/15 bg-cyan-300/5 p-3 text-xs leading-5 text-cyan-100/80">
                Mobile verification uses an SMS OTP. Never share government-portal or bank OTPs with anyone.
              </p>
            )}
              </>
            )}
            {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-200">{error}</p>}
            {message && <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-200">{message}</p>}
            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-300 px-4 py-3 font-semibold text-slate-950 transition hover:bg-orange-200 disabled:cursor-wait disabled:opacity-60">
              {mode === "admin" ? <ShieldCheck size={17} /> : <UserRound size={17} />}
              {busy ? "Please wait…" : pendingOtp ? "Verify OTP" : mode === "register" ? "Create citizen account" : "Continue"}
            </button>
          </form>

          <div className="mt-5 border-t border-white/8 pt-4 text-center">
            <Link href="/overview" className="text-sm text-cyan-300 hover:text-cyan-200">Continue as guest</Link>
            <p className="mt-3 text-[11px] leading-5 text-slate-500">Verify instructions with the relevant authority before applying.</p>
          </div>
        </section>
      </div>
    </main>
  );
}

const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-[#050505] px-3 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-xs font-medium text-slate-300">{label}{children}</label>;
}
