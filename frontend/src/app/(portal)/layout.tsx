"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { StaticPreviewNotice } from "@/components/PreviewNotice";
import { isStaticPreview } from "@/lib/deployment";
import {
  Bell,
  Camera,
  BriefcaseBusiness,
  Tractor,
  WalletCards,
  Utensils,
  Zap,
  TrainFront,
  Scale,
  ChevronLeft,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  Search,
  Settings,
  UserRound,
  UsersRound,
  ChartNoAxesCombined,
  Globe2,
  Landmark,
  FolderLock,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { label: "Overview", href: "/overview", icon: LayoutDashboard },
  { label: "AI Grievance Center", href: "/ai-grievance-center", icon: MessageSquareText },
  { label: "Scholarship AI", href: "/scholarship-ai", icon: GraduationCap },
  { label: "Employment & Career Hub", href: "/employment-hub", icon: BriefcaseBusiness },
  { label: "Agriculture & Farmer Welfare", href: "/agriculture", icon: Tractor },
  { label: "Pension & Welfare", href: "/pension-welfare", icon: WalletCards },
  { label: "Ration & Food Services", href: "/ration-food", icon: Utensils },
  { label: "Utilities & Municipal", href: "/utilities-municipal", icon: Zap },
  { label: "Transport Services", href: "/transport-services", icon: TrainFront },
  { label: "Complaints & Legal", href: "/complaints-legal", icon: Scale },
  { label: "Document Intelligence", href: "/document-intelligence", icon: FileSearch },
  { label: "Camera Intelligence Centre", href: "/camera-centre", icon: Camera },
  { label: "Government Scheme Finder", href: "/scheme-finder", icon: Globe2 },
  { label: "Government Services Hub", href: "/government-services", icon: Landmark },
  { label: "Officer Dashboard", href: "/officer-dashboard", icon: UsersRound },
  { label: "Case Management", href: "/case-management", icon: ClipboardCheck },
  { label: "Intelligence Analytics", href: "/dashboard/analytics", icon: ChartNoAxesCombined },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { label: "Consent & Privacy", href: "/dashboard/privacy", icon: FolderLock },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <>
      <div className="flex h-18 items-center justify-between border-b border-white/8 px-4">
        <Link href="/overview" className="flex items-center gap-3">
          <Image src="/jan-kalyan-ai.png" alt="" width={1152} height={648} className="h-10 w-14 shrink-0 rounded-lg object-contain" />
          {!collapsed && (
            <div>
              <p className="font-bold tracking-wide">JAN KALYAN <span className="text-orange-400">AI</span></p>
              <p className="text-[10px] text-slate-500">Public Service Guidance</p>
            </div>
          )}
        </Link>
        <button aria-label="Close navigation" className="text-slate-400 lg:hidden" onClick={() => setMobileOpen(false)}><X size={20} /></button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = false;
          return (
            <Link key={href} href={href} onClick={() => setMobileOpen(false)} title={collapsed ? label : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-orange-400/12 text-orange-300" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/8 p-3">
        <button onClick={() => setCollapsed((value) => !value)} className="hidden w-full items-center justify-end rounded-lg p-2 text-slate-500 hover:bg-white/5 lg:flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <ChevronLeft size={18} className={collapsed ? "rotate-180" : ""} />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#07111f] via-[#12345a] to-[#f1dda0] text-slate-100">
      <aside className={`${collapsed ? "lg:w-16" : "lg:w-64"} fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-orange-300/10 bg-gradient-to-b from-[#07111f] via-[#0d2948] to-[#173b5f] transition-all lg:flex`}>
        {sidebar}
      </aside>
      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Close navigation overlay" className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} /><aside className="relative flex h-full w-72 flex-col border-r border-white/10 bg-gradient-to-b from-[#07111f] via-[#0d2948] to-[#173b5f]">{sidebar}</aside></div>}

      <div className={`${collapsed ? "lg:pl-16" : "lg:pl-64"} transition-all`}>
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-orange-200/10 bg-[#07111f]/90 px-4 backdrop-blur-xl md:px-7">
          <div className="flex items-center gap-3">
            <button aria-label="Open navigation" className="rounded-lg border border-white/10 p-2 text-slate-300 lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={19} /></button>
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
              <input aria-label="Global search" className="w-64 rounded-xl border border-white/8 bg-white/[0.03] py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-400/50" placeholder="Search services..." />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Image src="/jan-kalyan-ai.png" alt="Jan Kalyan AI logo" width={1152} height={648} className="hidden h-10 w-20 rounded-lg object-contain sm:block" />
            <select aria-label="Language" className="rounded-lg border border-white/8 bg-[#0b1a2b] px-2 py-2 text-xs text-slate-300">
              <option>EN</option><option>BN</option><option>HI</option>
            </select>
            <Link href="/login" className="rounded-lg border border-white/8 px-3 py-2 text-xs text-slate-300 hover:border-orange-300/30 hover:text-white">Sign in</Link>
            <button aria-label="Notifications" className="relative rounded-lg border border-white/8 p-2 text-slate-300"><Bell size={17} /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-orange-400" /></button>
            <button aria-label="Profile" className="rounded-lg border border-white/8 p-2 text-slate-300"><UserRound size={17} /></button>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] space-y-5 p-4 md:p-7">
          {isStaticPreview && <StaticPreviewNotice />}
          {children}
        </main>
        <footer className="mx-auto flex max-w-[1500px] flex-col gap-2 border-t border-white/10 px-4 py-5 text-xs text-slate-400 md:flex-row md:items-center md:justify-between md:px-7">
          <span>Independent public-service guidance prototype · Not an official government website</span>
          <span>Concept &amp; development: Soumee Maity</span>
        </footer>
      </div>
    </div>
  );
}
