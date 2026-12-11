import Link from "next/link";
import { redirect } from "next/navigation";
import { StaticPreviewNotice } from "@/components/PreviewNotice";
import { isStaticPreview } from "@/lib/deployment";

export default function Home() {
  if (isStaticPreview) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 px-5 py-10 text-slate-100 md:px-10">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold tracking-[0.2em] text-amber-300">JAN KALYAN AI · PUBLIC SERVICE GUIDANCE</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">Government services, made simpler.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">Explore multilingual public-service information, official directories, and prototype tools.</p>
          <div className="mt-8">
            <StaticPreviewNotice />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/overview" className="rounded-xl bg-amber-300 px-5 py-3 font-semibold text-slate-950 hover:bg-amber-200">Explore the preview</Link>
            <Link href="/government-services" className="rounded-xl border border-white/15 px-5 py-3 font-semibold hover:bg-white/5">Government services</Link>
            <Link href="/scheme-finder" className="rounded-xl border border-white/15 px-5 py-3 font-semibold hover:bg-white/5">Scheme directory</Link>
          </div>
          <p className="mt-12 border-t border-white/10 pt-5 text-sm text-slate-400">Independent research prototype · Not an official government website · Concept and development: Soumee Maity</p>
        </div>
      </main>
    );
  }

  redirect("/overview");
}
