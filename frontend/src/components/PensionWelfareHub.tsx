"use client";

import { useMemo, useState } from "react";
import { HeartHandshake, ShieldCheck } from "lucide-react";
import { statesAndUnionTerritories } from "@/lib/states";

type CitizenProfile = {
  state: string;
  age: number | null;
  income: number | null;
  maritalStatus: string;
  gender: string;
  bpl: string;
  disability: string;
  pregnant: boolean;
  qualifyingCategory: boolean;
  breadwinnerDeath: boolean;
  girlUnder10: boolean;
  governmentEmployee: boolean;
  enrolledStudent: boolean;
};

type WelfareScheme = {
  name: string;
  category: string;
  benefit: string;
  eligibility: string;
  documents: string[];
  url: string;
};

const stateCoverage: Record<string, string> = {
  "Andhra Pradesh": "NTR Bharosa Pension; women welfare",
  "Arunachal Pradesh": "State social-security pensions; women welfare",
  Assam: "Old-age, widow and disability pensions; Orunodoi",
  Bihar: "Mukhyamantri Vridhjan Pension; widow and disability pensions",
  Chhattisgarh: "Social-security pensions; Mahtari Vandan",
  Goa: "Dayanand Social Security Scheme; Griha Aadhar",
  Gujarat: "Vay Vandana; widow assistance and disability pension",
  Haryana: "Old-age, widow and disability pension; women welfare",
  "Himachal Pradesh": "Social Security Pension; widow and disability assistance",
  Jharkhand: "Universal Pension; Maiya Samman",
  Karnataka: "Sandhya Suraksha; widow and disability pensions; Gruha Lakshmi",
  Kerala: "Social Security Pension; unmarried women pension",
  "Madhya Pradesh": "Samagra Social Security Pension; Ladli Behna",
  Maharashtra: "Shravanbal Seva Rajya Nivruttivetan; Sanjay Gandhi Niradhar; Ladki Bahin",
  Manipur: "Old-age, widow and disability assistance",
  Meghalaya: "State old-age, widow and disability pensions",
  Mizoram: "State social-security and women welfare assistance",
  Nagaland: "Old-age, widow and disability assistance",
  Odisha: "Madhu Babu Pension Yojana; women welfare",
  Punjab: "Old-age, widow, dependent-children and disability pensions",
  Rajasthan: "Social Security Pension; widow and disability assistance",
  Sikkim: "State disability pension; unmarried women pension",
  "Tamil Nadu": "Old-age, destitute widow and disability pensions",
  Telangana: "Aasara Pension; women welfare",
  Tripura: "Social pension and women welfare",
  "Uttar Pradesh": "Old-age, widow and disability pension; Kanya Sumangala",
  Uttarakhand: "Old-age, widow and disability pension",
  "West Bengal": "Jai Bangla, Lakshmir Bhandar, Manabik, Rupashree and Kanyashree",
  "Andaman and Nicobar Islands": "Social-security and pension schemes",
  Chandigarh: "Old-age, widow and disability pension",
  "Dadra and Nagar Haveli and Daman and Diu": "Social-security pension and women welfare",
  "Delhi (NCT)": "Old-age, widow and disability pension",
  "Jammu and Kashmir": "Social-security pension and women welfare",
  Ladakh: "Social-security and disability assistance",
  Lakshadweep: "Social-welfare and pension schemes",
  Puducherry: "Old-age, widow and disability pension",
};

const centralPensions: WelfareScheme[] = [
  { name: "Indira Gandhi National Old Age Pension (IGNOAPS)", category: "Old-age pension", benefit: "Central assistance: ₹200/month for ages 60–79; ₹500/month from age 80 under the cited NSAP framework. State top-ups may apply.", eligibility: "Age 60+ and eligible BPL household. State rules, documents and total pension vary.", documents: ["Age proof", "Residence proof", "BPL/ration-card or income evidence as required", "Bank account details", "Photograph and mobile number"], url: "https://nsap.nic.in/" },
  { name: "Indira Gandhi National Widow Pension (IGNWPS)", category: "Widow pension", benefit: "Central assistance: ₹300/month for ages 40–79; ₹500/month from age 80 under the cited NSAP framework. State top-ups may apply.", eligibility: "Widowed women aged 40+ from eligible BPL households under the cited central framework.", documents: ["Husband's death certificate", "Age and residence proof", "BPL/ration-card or income evidence as required", "Bank details", "Photograph and mobile number"], url: "https://nsap.nic.in/" },
  { name: "Indira Gandhi National Disability Pension (IGNDPS)", category: "Disability pension", benefit: "Published NSAP framework lists ₹300/month for ages 18–79 and ₹500/month from age 80; verify current implementation.", eligibility: "Historically, age 18+, BPL and severe disability threshold applied. A reported 2026 restructuring is awaiting detailed operational guidelines; confirm current rules before treating the announced 40% threshold or revised amounts as active.", documents: ["Disability certificate/UDID", "Age and residence proof", "BPL/ration-card or income evidence as required", "Bank details", "Photograph and mobile number"], url: "https://nsap.nic.in/" },
  { name: "National Family Benefit Scheme (NFBS)", category: "Family assistance", benefit: "₹20,000 one-time assistance under the cited framework.", eligibility: "Eligible BPL family after death of its primary breadwinner aged 18–59; state-level processing requirements apply.", documents: ["Death certificate", "Proof of breadwinner age", "Family identity and residence proof", "BPL evidence", "Bank details"], url: "https://nsap.nic.in/" },
];

const womenSupport: WelfareScheme[] = [
  { name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)", category: "Direct maternity assistance", benefit: "₹5,000 for the first child; ₹6,000 for the second child if a girl, subject to scheme conditions.", eligibility: "Eligible pregnant and lactating women in qualifying categories. Examples include SC/ST, BPL/NFSA, 40%+ disability, PM-JAY, e-Shram, MGNREGA, women farmers under PM-KISAN, annual family income below ₹8 lakh and eligible frontline workers.", documents: ["Aadhaar", "Aadhaar-linked bank or post-office account", "MCP/RCHI and pregnancy details", "Proof of a qualifying category", "Birth registration and immunisation details where applicable"], url: "https://pmmvy.wcd.gov.in/" },
  { name: "Sukanya Samriddhi Yojana", category: "Savings scheme (not a pension)", benefit: "Long-term savings account for a girl child; returns and rules are set by the current scheme.", eligibility: "Account may be opened by a guardian for a girl child below 10, subject to current account rules.", documents: ["Girl child's age/birth proof", "Guardian identity/address proof", "Account opening documents requested by the post office or bank"], url: "https://www.indiapost.gov.in/" },
  { name: "Mission Shakti", category: "Women support services", benefit: "One Stop Centres, helpline and support services; not a universal cash pension.", eligibility: "Women and girls seeking eligible safety, support and empowerment services.", documents: ["No universal document list; the relevant service centre will advise based on need."], url: "https://missionshakti.wcd.gov.in/" },
  { name: "DAY-NRLM", category: "Livelihood and financial inclusion", benefit: "Support for eligible rural poor women and self-help groups; not a universal pension.", eligibility: "Programme and SHG participation conditions apply; check local mission implementation.", documents: ["Local SHG/mission enrolment records and identity/residence evidence as requested"], url: "https://aajeevika.gov.in/" },
  { name: "Beti Bachao Beti Padhao", category: "Awareness and protection programme", benefit: "Awareness, education and protection initiatives; not a universal cash benefit.", eligibility: "Community and service activities are implemented through relevant authorities; no universal cash application is implied.", documents: ["No universal applicant document checklist"], url: "https://wcd.gov.in/" },
];

const westBengalSchemes: WelfareScheme[] = [
  { name: "Lakshmir Bhandar", category: "Women welfare", benefit: "Financial assistance; current benefit amount and category rules must be verified on the official state portal.", eligibility: "The supplied reference describes women aged 25–60 resident in West Bengal and not in government employment. Confirm current conditions and any exceptions.", documents: ["Aadhaar/identity proof", "Residence proof", "Bank account details", "Any current scheme-specific application documents"], url: "https://bsk.wb.gov.in/scheme_bsk/" },
  { name: "Jai Bangla – Old-age pension", category: "Old-age pension", benefit: "State pension; verify current amount and eligibility with the department.", eligibility: "Eligible senior citizens; state age, income and other rules must be checked.", documents: ["Age and residence proof", "Income/BPL evidence where applicable", "Bank details", "Photograph"], url: "https://socialsecurity.wb.gov.in/" },
  { name: "Jai Bangla – Widow pension", category: "Widow pension", benefit: "State pension; verify current amount and eligibility with the department.", eligibility: "Eligible widows; current state conditions apply.", documents: ["Husband's death certificate", "Identity and residence proof", "Income/BPL evidence where applicable", "Bank details"], url: "https://socialsecurity.wb.gov.in/" },
  { name: "Manabik pension", category: "Disability assistance", benefit: "State disability pension; verify current amount and rules.", eligibility: "Eligible persons with disabilities under current state rules.", documents: ["Disability certificate/UDID", "Identity and residence proof", "Bank details"], url: "https://socialsecurity.wb.gov.in/" },
  { name: "Rupashree Prakalpa", category: "Marriage assistance", benefit: "One-time assistance; confirm current amount and process with the state.", eligibility: "Eligible economically disadvantaged families for a woman's first marriage, subject to current scheme conditions.", documents: ["Applicant age, residence and identity proof", "Income evidence", "Marriage-related documents required by the portal"], url: "https://bsk.wb.gov.in/scheme_bsk/" },
  { name: "Kanyashree Prakalpa", category: "Girl students", benefit: "Annual and one-time support under scheme components; verify current details.", eligibility: "Eligible girl students; age, enrolment and other component-specific rules apply.", documents: ["Age proof", "School/college enrolment details", "Bank account details", "Scheme-specific certificates"], url: "https://wbkanyashree.gov.in/" },
];

const commonDocuments = ["Aadhaar or accepted identity proof", "Age proof", "Residence/domicile proof", "Income certificate or BPL/ration-card evidence where applicable", "Bank passbook/account details", "Passport-size photograph", "Mobile number"];

function isCentralMatch(schemeName: string, profile: CitizenProfile) {
  if (schemeName.includes("Old Age")) return profile.age !== null && profile.age >= 60 && profile.bpl === "yes";
  if (schemeName.includes("Widow Pension")) return profile.age !== null && profile.age >= 40 && profile.maritalStatus === "widowed" && profile.bpl === "yes";
  if (schemeName.includes("Disability Pension")) return profile.age !== null && profile.age >= 18 && profile.disability === "yes" && profile.bpl === "yes";
  if (schemeName.includes("Family Benefit")) return profile.breadwinnerDeath && profile.bpl === "yes";
  return false;
}

function isWomenSupportMatch(schemeName: string, profile: CitizenProfile) {
  if (schemeName.startsWith("Pradhan Mantri Matru")) return profile.gender === "female" && profile.pregnant && (profile.qualifyingCategory || (profile.income !== null && profile.income < 800000));
  if (schemeName.startsWith("Sukanya")) return profile.girlUnder10;
  return true;
}

function isWestBengalMatch(schemeName: string, profile: CitizenProfile) {
  if (schemeName === "Lakshmir Bhandar") return profile.gender === "female" && profile.age !== null && profile.age >= 25 && profile.age <= 60 && !profile.governmentEmployee;
  if (schemeName === "Jai Bangla – Old-age pension") return profile.age !== null && profile.age >= 60;
  if (schemeName === "Jai Bangla – Widow pension") return profile.maritalStatus === "widowed";
  if (schemeName === "Manabik pension") return profile.disability === "yes";
  if (schemeName === "Rupashree Prakalpa") return profile.gender === "female" && profile.maritalStatus === "unmarried";
  if (schemeName === "Kanyashree Prakalpa") return profile.gender === "female" && profile.enrolledStudent && profile.age !== null && profile.age <= 19;
  return false;
}

export default function PensionWelfareHub() {
  const [profile, setProfile] = useState<CitizenProfile>({
    state: "West Bengal",
    age: null,
    income: null,
    maritalStatus: "unsure",
    gender: "unsure",
    bpl: "unsure",
    disability: "unsure",
    pregnant: false,
    qualifyingCategory: false,
    breadwinnerDeath: false,
    girlUnder10: false,
    governmentEmployee: false,
    enrolledStudent: false,
  });
  const [hasSearched, setHasSearched] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const matchedCentral = useMemo(() => centralPensions.filter((scheme) => isCentralMatch(scheme.name, profile)), [profile]);
  const matchedWomen = useMemo(() => womenSupport.filter((scheme) => isWomenSupportMatch(scheme.name, profile)), [profile]);
  const matchedWestBengal = useMemo(() => westBengalSchemes.filter((scheme) => isWestBengalMatch(scheme.name, profile)), [profile]);
  const profileAnswered = profile.age !== null || profile.income !== null || profile.maritalStatus !== "unsure" || profile.disability !== "unsure" || profile.bpl !== "unsure";

  function update<K extends keyof CitizenProfile>(key: K, value: CitizenProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  function resetProfile() {
    setProfile({
      state: "West Bengal",
      age: null,
      income: null,
      maritalStatus: "unsure",
      gender: "unsure",
      bpl: "unsure",
      disability: "unsure",
      pregnant: false,
      qualifyingCategory: false,
      breadwinnerDeath: false,
      girlUnder10: false,
      governmentEmployee: false,
      enrolledStudent: false,
    });
    setHasSearched(false);
  }

  const allMatches = [...matchedCentral, ...matchedWomen, ...(profile.state === "West Bengal" ? matchedWestBengal : [])];

  function renderScheme(scheme: WelfareScheme, source: string) {
    return <article key={scheme.name} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap gap-2"><span className="rounded-full bg-orange-400/10 px-2.5 py-1 text-xs text-orange-300">{source}</span><span className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-slate-400">{scheme.category}</span></div><h4 className="mt-3 font-semibold">{scheme.name}</h4><p className="mt-2 text-sm text-slate-200">{scheme.benefit}</p></div><button type="button" onClick={() => setExpanded((current) => current === scheme.name ? null : scheme.name)} className="rounded-lg border border-orange-400/30 px-3 py-2 text-xs text-orange-300">{expanded === scheme.name ? "Hide details" : "Eligibility & documents"}</button></div>
      {expanded === scheme.name && <div className="mt-4 grid gap-4 border-t border-white/8 pt-4 md:grid-cols-2"><div><h5 className="text-sm font-medium">Eligibility criteria</h5><p className="mt-2 text-sm leading-6 text-slate-400">{scheme.eligibility}</p><h5 className="mt-4 text-sm font-medium">Application process</h5><p className="mt-2 text-sm leading-6 text-slate-400">Review the current official instructions, prepare the listed records, and apply through the portal or designated state/local authority. Track status only through official channels.</p></div><div><h5 className="text-sm font-medium">Documents to prepare</h5><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">{scheme.documents.map((document) => <li key={document}>{document}</li>)}</ul></div></div>}
      <div className="mt-4 border-t border-white/8 pt-4"><a href={scheme.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">Open official information</a></div>
    </article>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">PENSION & WELFARE · SAHAAY</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Government support, made accessible.</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Explore central pensions, women’s welfare services and state scheme directories using your state and circumstances.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Old-age pension", "Senior citizen support"], ["Widow pension", "Support for eligible widows"], ["Disability assistance", "Pensions and services"], ["Women welfare", "Financial and social assistance"]].map(([title, detail]) => <div key={title} className="rounded-xl border border-white/15 bg-black/10 p-4"><p className="font-medium">{title}</p><p className="mt-1 text-xs text-slate-300">{detail}</p></div>)}</div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[340px_1fr]">
        <form onSubmit={(event) => { event.preventDefault(); setHasSearched(true); }} className="h-fit space-y-4 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <div className="flex items-center gap-2"><HeartHandshake className="text-orange-300" size={20} /><h3 className="font-semibold">Find schemes for me</h3></div>
          <label className="block text-xs text-slate-400">State / Union Territory
            <select value={profile.state} onChange={(event) => update("state", event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200">{statesAndUnionTerritories.map((state) => <option key={state}>{state}</option>)}</select>
          </label>
          <label className="block text-xs text-slate-400">Age
            <input type="number" min="0" max="120" value={profile.age ?? ""} onChange={(event) => update("age", event.target.value === "" ? null : Number(event.target.value))} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="Enter age" />
          </label>
          <label className="block text-xs text-slate-400">Annual family income
            <input type="number" min="0" value={profile.income ?? ""} onChange={(event) => update("income", event.target.value === "" ? null : Number(event.target.value))} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200" placeholder="₹, optional" />
          </label>
          <label className="block text-xs text-slate-400">Gender (for relevant schemes)
            <select value={profile.gender} onChange={(event) => update("gender", event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="unsure">Prefer not to say / not relevant</option><option value="female">Female</option><option value="other">Other</option></select>
          </label>
          <label className="block text-xs text-slate-400">Marital status
            <select value={profile.maritalStatus} onChange={(event) => update("maritalStatus", event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="unsure">Not specified</option><option value="unmarried">Unmarried</option><option value="married">Married</option><option value="widowed">Widowed</option></select>
          </label>
          <label className="block text-xs text-slate-400">Eligible BPL household evidence?
            <select value={profile.bpl} onChange={(event) => update("bpl", event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="unsure">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select>
          </label>
          <label className="block text-xs text-slate-400">Disability certificate / UDID
            <select value={profile.disability} onChange={(event) => update("disability", event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm text-slate-200"><option value="unsure">Not specified</option><option value="yes">Yes</option><option value="no">No</option></select>
          </label>
          <div className="space-y-2 text-sm text-slate-300">
            <label className="flex items-start gap-2"><input type="checkbox" checked={profile.pregnant} onChange={(event) => update("pregnant", event.target.checked)} className="mt-1 accent-orange-400" />Pregnant or recently delivered</label>
            <label className="flex items-start gap-2"><input type="checkbox" checked={profile.qualifyingCategory} onChange={(event) => update("qualifyingCategory", event.target.checked)} className="mt-1 accent-orange-400" />Meets a PMMVY qualifying category other than income</label>
            <label className="flex items-start gap-2"><input type="checkbox" checked={profile.breadwinnerDeath} onChange={(event) => update("breadwinnerDeath", event.target.checked)} className="mt-1 accent-orange-400" />Primary breadwinner (age 18–59) died</label>
            <label className="flex items-start gap-2"><input type="checkbox" checked={profile.girlUnder10} onChange={(event) => update("girlUnder10", event.target.checked)} className="mt-1 accent-orange-400" />Girl child under age 10 in household</label>
            <label className="flex items-start gap-2"><input type="checkbox" checked={profile.governmentEmployee} onChange={(event) => update("governmentEmployee", event.target.checked)} className="mt-1 accent-orange-400" />Applicant is a government employee</label>
            <label className="flex items-start gap-2"><input type="checkbox" checked={profile.enrolledStudent} onChange={(event) => update("enrolledStudent", event.target.checked)} className="mt-1 accent-orange-400" />Girl applicant is enrolled in education</label>
          </div>
          <div className="flex gap-2"><button type="submit" className="flex-1 rounded-lg bg-orange-400 px-4 py-3 text-sm font-semibold text-slate-950">Explore potential matches</button><button type="button" onClick={resetProfile} className="rounded-lg border border-white/15 px-3 text-xs text-slate-300">Reset</button></div>
        </form>

        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs text-orange-300">POTENTIAL MATCHES</p><h3 className="mt-1 text-xl font-bold">{hasSearched ? `${allMatches.length} possible match${allMatches.length === 1 ? "" : "es"}` : "Complete your profile to explore"}</h3></div><span className="text-xs text-slate-500">{profile.state}</span></div>
          {!hasSearched && <div className="rounded-xl border border-white/8 bg-[#0c1a2b] p-5 text-sm text-slate-400">Submit the profile to see preliminary central and relevant West Bengal matches. State rules often require more details than this prototype collects.</div>}
          {hasSearched && allMatches.length === 0 && <div className="rounded-xl border border-white/8 bg-[#0c1a2b] p-5 text-sm text-slate-400">No simplified-rule matches found from the details provided. This does not mean you are ineligible: check the selected state’s schemes and official criteria below.</div>}
          {hasSearched && matchedCentral.map((scheme) => renderScheme(scheme, "Central · NSAP"))}
          {hasSearched && matchedWomen.map((scheme) => renderScheme(scheme, "Central · Women welfare"))}
          {hasSearched && profile.state === "West Bengal" && matchedWestBengal.map((scheme) => renderScheme(scheme, "West Bengal"))}
          {hasSearched && profile.state !== "West Bengal" && <div className="rounded-xl border border-white/8 bg-[#0c1a2b] p-5 text-sm leading-6 text-slate-400">State-specific scheme matching for {profile.state} is not yet configured. Its coverage directory is listed below; confirm eligibility, benefit amount and process with the state department.</div>}
        </section>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <h3 className="font-semibold">Common pension documents</h3><ul className="mt-3 list-inside list-disc space-y-1 text-sm text-slate-400">{commonDocuments.map((document) => <li key={document}>{document}</li>)}<li>Widow pension: spouse&apos;s death certificate and marital-status proof</li><li>Disability pension: valid disability certificate/UDID</li><li>Additional state-specific certificates as requested</li></ul>
          <a href="https://nsap.nic.in/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950">National Social Assistance Programme</a>
        </div>
        <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5"><h3 className="font-semibold">Women’s welfare: understand the support type</h3><p className="mt-2 text-xs text-slate-500">The directory distinguishes cash assistance from savings, service and awareness programmes.</p><div className="mt-3 flex flex-wrap gap-2">{womenSupport.map((scheme) => <button key={scheme.name} type="button" onClick={() => setExpanded((current) => current === scheme.name ? null : scheme.name)} className="rounded-lg border border-white/10 px-3 py-2 text-left text-xs text-orange-200">{scheme.name}</button>)}</div>{womenSupport.filter((scheme) => expanded === scheme.name).map((scheme) => <div key={scheme.name} className="mt-4 rounded-xl border border-white/8 p-4"><p className="font-medium">{scheme.name} <span className="text-xs font-normal text-orange-300">· {scheme.category}</span></p><p className="mt-2 text-sm text-slate-400">{scheme.eligibility}</p><p className="mt-2 text-sm text-slate-300">{scheme.benefit}</p><a href={scheme.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-orange-300 hover:underline">Official information</a></div>)}</div>
      </section>

      <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs text-orange-300">ALL-INDIA COVERAGE</p><h3 className="mt-1 text-lg font-semibold">State & Union Territory scheme directory</h3></div><a href="https://igod.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-orange-300">Integrated Government Online Directory</a></div>
        <p className="mt-2 text-xs leading-5 text-slate-500">These are scheme names and programme leads to investigate, not proof that applications are open or that a user qualifies. Only West Bengal has a preliminary scheme-level directory here; state-specific matching and benefit amounts need official verification.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{statesAndUnionTerritories.map((state) => <div key={state} className={`rounded-xl border p-3 ${profile.state === state ? "border-orange-400/35 bg-orange-400/5" : "border-white/8"}`}><p className="text-sm font-medium text-slate-200">{state}</p><p className="mt-1 text-xs leading-5 text-slate-500">{stateCoverage[state]}</p></div>)}</div>
      </section>

      <section className="rounded-2xl border border-orange-400/20 bg-orange-400/5 p-5">
        <div className="flex items-center gap-2"><ShieldCheck className="text-orange-300" size={19} /><h3 className="font-semibold">Important eligibility and rate notice</h3></div>
        <p className="mt-3 text-sm leading-6 text-slate-300">Central NSAP figures shown are the cited framework’s central contribution; states may add money and apply separate conditions. BPL status cannot be inferred from income alone. A reported 2026 disability-pension change (40% benchmark disability and revised assistance) is marked pending detailed operational guidelines here; do not rely on it as active until the government publishes implementation rules. The filters are preliminary and never guarantee approval.</p>
        <div className="mt-4 flex flex-wrap gap-2"><a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-orange-200">myScheme</a><a href="https://wcd.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-orange-200">Women & Child Development</a><a href="https://depwd.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-orange-200">Disability empowerment</a><a href="https://bsk.wb.gov.in/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-2 text-xs text-orange-200">Bangla Sahayata Kendra</a></div>
        {profileAnswered && <p className="mt-3 text-xs text-slate-500">Profile entered in this browser session only. Clear it with Reset when finished.</p>}
      </section>
    </div>
  );
}
