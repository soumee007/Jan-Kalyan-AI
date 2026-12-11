import Link from "next/link";

export function StaticPreviewNotice() {
  return (
    <div role="status" className="rounded-xl border border-amber-300/25 bg-amber-300/10 p-4 text-sm leading-6 text-amber-100">
      <strong>Static GitHub Pages preview.</strong> The FastAPI backend is not connected. Accounts, OTP, grievance submission and live analytics are unavailable. Do not enter personal or complaint information.
    </div>
  );
}

export function BackendUnavailableNotice({ feature }: { feature: string }) {
  return (
    <section className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-5 text-sm leading-6 text-amber-100">
      <h2 className="font-semibold">{feature} is unavailable in this preview</h2>
      <p className="mt-2 text-amber-100/80">This GitHub Pages site has no connected backend, so this feature cannot read or save live records.</p>
      <Link href="/overview" className="mt-4 inline-flex rounded-lg border border-amber-200/20 px-3 py-2 text-xs font-medium hover:bg-amber-200/10">Return to the preview</Link>
    </section>
  );
}
