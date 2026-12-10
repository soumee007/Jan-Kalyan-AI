"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { scholarships, type EducationLevel } from "@/lib/scholarships";
import { statesAndUnionTerritories } from "@/lib/states";
import EmploymentHub from "@/components/EmploymentHub";
import AgricultureHub from "@/components/AgricultureHub";
import PensionWelfareHub from "@/components/PensionWelfareHub";
import RationFoodHub from "@/components/RationFoodHub";
import UtilitiesMunicipalHub from "@/components/UtilitiesMunicipalHub";
import TransportHub from "@/components/TransportHub";
import ComplaintsLegalHub from "@/components/ComplaintsLegalHub";
import AnalyticsHub from "@/components/AnalyticsHub";
import GovernmentServicesHub from "@/components/GovernmentServicesHub";
import DocumentIntelligence from "@/components/DocumentIntelligence";
import CameraCentre from "@/components/CameraCentre";
import NotificationCenter from "@/components/NotificationCenter";
import PrivacyCenter from "@/components/PrivacyCenter";
import SecurityCenter from "@/components/SecurityCenter";
import AdminCenter from "@/components/AdminCenter";
import {
  AlertCircle,
  CheckCircle2,
  FileBadge,
  GraduationCap,
  HeartPulse,
  Landmark,
  Loader2,
  Mic,
  MicOff,
  Scale,
  Search,
  Send,
  Tractor,
  TrainFront,
  Users,
  Volume2,
  WalletCards,
  Zap,
} from "lucide-react";

const API = "";

const names: Record<string, { title: string; subtitle: string }> = {
  overview: { title: "Overview", subtitle: "Citizen service command center" },
  "ai-grievance-center": { title: "AI Grievance Center", subtitle: "Describe a public-service issue for preliminary analysis" },
  "complaint-tracking": { title: "Complaint Tracking", subtitle: "Search an actual record created in this prototype" },
  "scholarship-ai": { title: "Scholarship AI", subtitle: "Discover scholarships and prepare to apply" },
  "document-intelligence": { title: "Document Intelligence", subtitle: "Upload a document for local file validation only" },
  "scheme-finder": { title: "Government Scheme Finder", subtitle: "Search a source-grounded scheme database" },
  "government-services": { title: "Bharat Government Gateway", subtitle: "Search official central and state government service portals" },
  "camera-centre": { title: "Camera Intelligence Centre", subtitle: "Capture images locally with explicit browser permission" },
  "employment-hub": { title: "Employment & Career Hub", subtitle: "Explore official employment, apprenticeship and skill services" },
  agriculture: { title: "Agriculture & Farmer Welfare", subtitle: "Find farmer schemes, services and official market resources" },
  "pension-welfare": { title: "Pension & Welfare", subtitle: "Explore central pensions and state welfare directories" },
  "ration-food": { title: "Ration & Food Services", subtitle: "Find state PDS services and ONORC guidance" },
  "utilities-municipal": { title: "Utilities & Municipal Services", subtitle: "Navigate electricity, water, property-tax and civic services" },
  "transport-services": { title: "Transport Services", subtitle: "Find official driving licence, vehicle and challan services" },
  "complaints-legal": { title: "Complaints & Legal Assistance", subtitle: "Find official reporting, grievance, RTI and legal-aid services" },
  "intelligence-analytics": { title: "Intelligence Analytics", subtitle: "Privacy-preserving aggregates from actual prototype records" },
  notifications: { title: "Notification Center", subtitle: "Review notifications and local channel preferences" },
  "consent-privacy": { title: "Consent & Privacy Center", subtitle: "Review data handling and privacy service readiness" },
  "audit-security": { title: "Audit & Security", subtitle: "Review actual security configuration and limits" },
  "multilingual-assistant": { title: "Multilingual Assistant", subtitle: "Bengali, Hindi and English assistance" },
  "knowledge-ai": { title: "Government Knowledge AI", subtitle: "Retrieval requires indexed official documents" },
  "officer-dashboard": { title: "Officer Dashboard", subtitle: "Department-authorized case workspace" },
  "case-management": { title: "Case Management", subtitle: "Permission-checked case operations" },
  administration: { title: "Administration", subtitle: "Platform configuration readiness; management actions require secure backend authorization" },
  settings: { title: "Settings", subtitle: "Account and interface preferences" },
};

type GrievanceResult = {
  reference_id: string;
  category: string;
  suggested_department: string;
  explanation: string;
  status: string;
};

type HealthcareScheme = {
  name: string;
  state: "All India" | "West Bengal";
  benefitType: string;
  benefit: string;
  ageLabel: string;
  ageGroups: string[];
  beneficiaries: string[];
  incomeBands?: string[];
  summary: string;
  incomeCriteria: string;
  documents: string[];
  officialUrl: string;
  action: string;
};

const healthcareSchemes: HealthcareScheme[] = [
  {
    name: "Ayushman Bharat – PM-JAY",
    state: "All India",
    benefitType: "Hospitalisation cover",
    benefit: "Up to ₹5 lakh per eligible family per year",
    ageLabel: "All ages; eligible seniors aged 70+ irrespective of income",
    ageGroups: ["all", "senior"],
    beneficiaries: ["senior"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Families identified through the prescribed beneficiary database and eligibility criteria. Eligible rural deprived households and specified urban occupational categories may qualify. Seniors aged 70 and above are eligible irrespective of income under the expanded scheme.",
    incomeCriteria: "Database-based eligibility applies to families. People aged 70+ are eligible irrespective of income under the expanded scheme; confirm age and beneficiary records on the official portal.",
    documents: ["Aadhaar card", "Ration card or family ID", "Mobile number", "Age proof for seniors aged 70+", "Other identity or eligibility documents if requested"],
    officialUrl: "https://pmjay.gov.in/",
    action: "Check eligibility and apply",
  },
  {
    name: "Swasthya Sathi",
    state: "West Bengal",
    benefitType: "Hospitalisation cover",
    benefit: "Up to ₹5 lakh per family per year",
    ageLabel: "All ages",
    ageGroups: ["all"],
    beneficiaries: [],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Eligible families residing in West Bengal may receive family-based coverage. Families generally have no income ceiling and should not be covered under another government-sponsored medical insurance scheme, subject to current rules.",
    incomeCriteria: "Generally no income ceiling; other scheme and enrolment conditions apply.",
    documents: ["Aadhaar cards of family members where available", "Voter ID", "Ration card", "Residence proof", "Mobile number", "Family details and photographs as required during enrolment"],
    officialUrl: "https://swasthyasathi.gov.in/",
    action: "Open official portal",
  },
  {
    name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
    state: "All India",
    benefitType: "Maternity assistance",
    benefit: "₹5,000 for first child; ₹6,000 for second child if a girl, subject to conditions",
    ageLabel: "Eligible pregnant and lactating women",
    ageGroups: ["adult", "women"],
    beneficiaries: ["women"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Eligible pregnant and lactating women in specified disadvantaged categories may receive ₹5,000 for the first child and ₹6,000 for a second child if the child is a girl. Categories include SC/ST, women with 40%+ disability, BPL/NFSA ration-card holders, PM-JAY beneficiaries, e-Shram and MGNREGA cardholders, women farmers under PM-KISAN, women with annual family income below ₹8 lakh, and pregnant/lactating Anganwadi workers, helpers and ASHAs.",
    incomeCriteria: "Annual family income below ₹8 lakh is one qualifying category; other listed categories may also qualify. The ₹5 lakh-and-above filter includes only possible matches—check whether income is below ₹8 lakh or another category applies. Husband's Aadhaar is not mandatory.",
    documents: ["Aadhaar card", "MCP/RCHI card", "Bank or post-office account details", "Mobile number", "Proof of one eligible category, such as BPL card, caste certificate, MGNREGA card, e-Shram card or income certificate"],
    officialUrl: "https://pmmvy.wcd.gov.in/",
    action: "Apply for PMMVY",
  },
  {
    name: "Janani Suraksha Yojana",
    state: "All India",
    benefitType: "Maternity assistance",
    benefit: "Conditional cash assistance for institutional delivery",
    ageLabel: "Adult women",
    ageGroups: ["adult", "women"],
    beneficiaries: ["women"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Pregnant women may qualify under state-specific rules. In low-performing states, all pregnant women delivering in eligible government/accredited facilities are covered; in high-performing states, eligibility generally includes BPL and SC/ST women.",
    incomeCriteria: "Eligibility varies by state; BPL and SC/ST conditions generally apply in high-performing states. Confirm the rules for the applicant's state.",
    documents: ["Aadhaar card", "MCP card", "BPL card where applicable", "SC/ST certificate where applicable", "Bank passbook/account details", "Hospital delivery certificate or discharge records"],
    officialUrl: "https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309",
    action: "View JSY guidelines",
  },
  {
    name: "Janani Shishu Suraksha Karyakram",
    state: "All India",
    benefitType: "Free public healthcare",
    benefit: "Free delivery, C-section, medicines, diagnostics, blood and transport under scheme entitlements",
    ageLabel: "Pregnant women and sick newborns/infants up to 1 year",
    ageGroups: ["women", "children"],
    beneficiaries: ["women", "children"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "All pregnant women delivering in government health institutions and sick newborns/infants up to one year may receive free delivery, C-section, medicines, diagnostics, blood, diet and transport as per scheme entitlements.",
    incomeCriteria: "The supplied scheme information states no income test; entitlements depend on the public institution and applicable scheme rules.",
    documents: ["MCP or pregnancy registration card", "Aadhaar card if available", "Hospital registration slip", "Child's birth record for infant benefits", "Medical records if available"],
    officialUrl: "https://nhm.gov.in/",
    action: "View JSSK guidelines",
  },
  {
    name: "Ayushman Bharat Digital Mission – ABHA",
    state: "All India",
    benefitType: "Digital health",
    benefit: "Digital health identity and consent-based health record linking",
    ageLabel: "All ages",
    ageGroups: ["all"],
    beneficiaries: [],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Every Indian resident may voluntarily create an ABHA to link and access health records with consent. ABHA is a digital health identity, not health insurance.",
    incomeCriteria: "No income, age or BPL restriction is stated in the supplied information.",
    documents: ["Aadhaar card or driving licence", "Mobile number for verification", "Basic personal details"],
    officialUrl: "https://abdm.gov.in/",
    action: "Create ABHA ID",
  },
  {
    name: "Pradhan Mantri Bhartiya Janaushadhi Pariyojana",
    state: "All India",
    benefitType: "Affordable medicines",
    benefit: "Affordable generic medicines through Janaushadhi Kendras",
    ageLabel: "All ages",
    ageGroups: ["all"],
    beneficiaries: [],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "All citizens can purchase affordable generic medicines from Jan Aushadhi Kendras. Availability varies by location.",
    incomeCriteria: "No income or category restriction is stated in the supplied information.",
    documents: ["Doctor's prescription for prescription-based medicines", "No separate scheme registration card is required", "Identity proof may be needed for specific benefits"],
    officialUrl: "https://janaushadhi.gov.in/",
    action: "Find Janaushadhi services",
  },
  {
    name: "eSanjeevani",
    state: "All India",
    benefitType: "Telemedicine",
    benefit: "Online doctor consultations",
    ageLabel: "All ages",
    ageGroups: ["all"],
    beneficiaries: [],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Citizens can seek online doctor consultations through the national telemedicine platform, subject to service availability.",
    incomeCriteria: "No income, caste or BPL restriction for general consultations is stated in the supplied information.",
    documents: ["Active mobile number for OTP verification", "Basic patient details (name, age and gender)", "Previous medical reports and prescriptions if available"],
    officialUrl: "https://esanjeevani.mohfw.gov.in/",
    action: "Consult a doctor online",
  },
  {
    name: "Pradhan Mantri Surakshit Matritva Abhiyan",
    state: "All India",
    benefitType: "Maternity assistance",
    benefit: "Free antenatal check-ups at designated facilities",
    ageLabel: "All pregnant women, particularly in the 2nd and 3rd trimesters",
    ageGroups: ["adult", "women"],
    beneficiaries: ["women"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Free antenatal check-ups for pregnant women at designated government health facilities, commonly on the 9th of each month.",
    incomeCriteria: "No income or caste restriction is stated in the supplied information.",
    documents: ["Aadhaar card if available", "MCP card", "Pregnancy registration card", "Previous medical and ultrasound reports if available"],
    officialUrl: "https://pmsma.mohfw.gov.in/",
    action: "Visit National Health Mission",
  },
  {
    name: "Rashtriya Bal Swasthya Karyakram",
    state: "All India",
    benefitType: "Child healthcare",
    benefit: "Screening and early intervention for childhood health conditions",
    ageLabel: "Birth to 18 years",
    ageGroups: ["children"],
    beneficiaries: ["children"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "All children from birth to 18 years can be screened for birth defects, diseases, deficiencies and developmental delays. Screening and eligible treatment are free.",
    incomeCriteria: "No income or BPL restriction is stated in the supplied information.",
    documents: ["Child's birth certificate or age proof", "Aadhaar card if available", "Parent/guardian identity proof", "School ID or Anganwadi registration if applicable", "Medical records if available"],
    officialUrl: "https://rbsk.mohfw.gov.in/",
    action: "View RBSK information",
  },
  {
    name: "Free Diagnostics Service Initiative",
    state: "All India",
    benefitType: "Free public healthcare",
    benefit: "Free essential diagnostic tests at participating public facilities",
    ageLabel: "All ages",
    ageGroups: ["all", "children", "women", "senior"],
    beneficiaries: ["children", "women", "senior"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "Patients at participating government health facilities may receive essential laboratory and radiology tests free, according to the tests available and facility-level provisions.",
    incomeCriteria: "Facility and service availability determine access; confirm the local facility's provisions.",
    documents: ["Doctor's prescription or test requisition", "OPD/hospital registration slip", "Aadhaar card if available"],
    officialUrl: "https://nhm.gov.in/",
    action: "View NHM services",
  },
  {
    name: "SUMAN – Surakshit Matritva Aashwasan",
    state: "All India",
    benefitType: "Maternity assistance",
    benefit: "Assured respectful and free maternal and newborn healthcare",
    ageLabel: "Pregnant women and newborns",
    ageGroups: ["women", "children"],
    beneficiaries: ["women", "children"],
    incomeBands: ["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"],
    summary: "All pregnant women and newborns visiting public health facilities may receive antenatal, delivery and postnatal healthcare services.",
    incomeCriteria: "No income or BPL restriction is stated in the supplied information.",
    documents: ["Aadhaar card if available", "MCP card", "Pregnancy registration or medical records", "Hospital/health-centre registration details"],
    officialUrl: "https://nhm.gov.in/",
    action: "View SUMAN information",
  },
];

const annualIncomeBands = [
  { value: "below_1_lakh", label: "Below ₹1,00,000" },
  { value: "1_to_2_lakh", label: "₹1,00,000–₹1,99,999" },
  { value: "2_to_5_lakh", label: "₹2,00,000–₹4,99,999" },
  { value: "above_5_lakh", label: "₹5,00,000 and above" },
];

const scholarshipIncomeBands = [
  { value: "below_1_lakh", label: "Below ₹1 lakh", min: 0, max: 99999 },
  { value: "1_to_2_lakh", label: "₹1 lakh–₹1,99,999", min: 100000, max: 199999 },
  { value: "2_to_2_5_lakh", label: "₹2 lakh–₹2,49,999", min: 200000, max: 249999 },
  { value: "2_5_to_4_5_lakh", label: "₹2.5 lakh–₹4,49,999", min: 250000, max: 449999 },
  { value: "4_5_to_8_lakh", label: "₹4.5 lakh–₹7,99,999", min: 450000, max: 799999 },
  { value: "above_8_lakh", label: "₹8 lakh and above", min: 800000, max: Number.POSITIVE_INFINITY },
];

const scholarshipEducationLevels: { value: "all" | EducationLevel; label: string }[] = [
  { value: "all", label: "All education levels" },
  { value: "school", label: "School" },
  { value: "college", label: "College" },
  { value: "professional", label: "Professional course" },
  { value: "university", label: "University" },
  { value: "postgraduate", label: "Postgraduate" },
];

const scholarshipCategories = [
  ["all", "All categories"],
  ["sc", "SC"],
  ["st", "ST"],
  ["obc", "OBC"],
  ["minority", "Minority"],
  ["ebc", "EBC"],
  ["dnt", "DNT"],
  ["disability", "Persons with disabilities"],
] as const;

export default function ModulePage() {
  return (
    <Suspense fallback={<div className="rounded-2xl border border-white/8 p-6 text-slate-400">Loading module...</div>}>
      <ModuleContent />
    </Suspense>
  );
}

function ModuleContent() {
  const params = useParams<{ module: string }>();
  const router = useRouter();
  const moduleSlug = params.module;
  const meta = names[moduleSlug] || { title: "Not found", subtitle: "This module is unavailable" };
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("bn");
  const [district, setDistrict] = useState("");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GrievanceResult | null>(null);
  const [tracking, setTracking] = useState<Record<string, unknown> | null>(null);
  const [health, setHealth] = useState("checking");
  const [schemeSearch, setSchemeSearch] = useState("");
  const [schemeStateFilter, setSchemeStateFilter] = useState("all");
  const [schemeAgeFilter, setSchemeAgeFilter] = useState("any");
  const [schemeIncomeFilter, setSchemeIncomeFilter] = useState("any");
  const [schemeBenefitFilter, setSchemeBenefitFilter] = useState("all");
  const [schemeBeneficiaryFilter, setSchemeBeneficiaryFilter] = useState<string[]>([]);
  const [expandedScheme, setExpandedScheme] = useState<string | null>(null);
  const [filtersVisible, setFiltersVisible] = useState(true);
  const [scholarshipSearch, setScholarshipSearch] = useState("");
  const [scholarshipStateFilter, setScholarshipStateFilter] = useState("all");
  const [scholarshipEducationFilter, setScholarshipEducationFilter] = useState<"all" | EducationLevel>("all");
  const [scholarshipCategoryFilter, setScholarshipCategoryFilter] = useState("all");
  const [scholarshipGenderFilter, setScholarshipGenderFilter] = useState("all");
  const [scholarshipAgeFilter, setScholarshipAgeFilter] = useState("any");
  const [scholarshipIncomeFilter, setScholarshipIncomeFilter] = useState("any");
  const [scholarshipScoreType, setScholarshipScoreType] = useState<"percentage" | "percentile">("percentage");
  const [scholarshipScore, setScholarshipScore] = useState("");
  const [expandedScholarship, setExpandedScholarship] = useState<string | null>(null);
  const [scholarshipFiltersVisible, setScholarshipFiltersVisible] = useState(true);
  const [scholarshipMatchSearched, setScholarshipMatchSearched] = useState(false);
  const [assistantQuery, setAssistantQuery] = useState("");
  const [assistantReply, setAssistantReply] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("bn-IN");
  const [listening, setListening] = useState(false);

  const filteredHealthcareSchemes = useMemo(() => {
    const query = schemeSearch.trim().toLowerCase();
    return healthcareSchemes.filter((scheme) => {
      const stateMatch =
        schemeStateFilter === "all" ||
        scheme.state === "All India" ||
        scheme.state === schemeStateFilter;
      const ageMatch =
        schemeAgeFilter === "any" ||
        scheme.ageGroups.includes("all") ||
        scheme.ageGroups.includes(schemeAgeFilter);
      const incomeMatch =
        schemeIncomeFilter === "any" ||
        Boolean(scheme.incomeBands?.includes(schemeIncomeFilter));
      const benefitMatch =
        schemeBenefitFilter === "all" || scheme.benefitType === schemeBenefitFilter;
      const beneficiaryMatch = schemeBeneficiaryFilter.every((group) =>
        scheme.beneficiaries.includes(group),
      );
      const searchMatch =
        !query ||
        [scheme.name, scheme.benefitType, scheme.benefit, scheme.summary, scheme.state]
          .join(" ")
          .toLowerCase()
          .includes(query);

      return stateMatch && ageMatch && incomeMatch && benefitMatch && beneficiaryMatch && searchMatch;
    });
  }, [
    schemeAgeFilter,
    schemeBeneficiaryFilter,
    schemeBenefitFilter,
    schemeIncomeFilter,
    schemeSearch,
    schemeStateFilter,
  ]);

  const filteredScholarships = useMemo(() => {
    const query = scholarshipSearch.trim().toLowerCase();
    const selectedIncome = scholarshipIncomeBands.find((band) => band.value === scholarshipIncomeFilter);
    const score = scholarshipScore.trim() === "" ? null : Number(scholarshipScore);

    return scholarships.filter((scholarship) => {
      const stateMatch =
        scholarshipStateFilter === "all" ||
        scholarship.state === "All India" ||
        scholarship.state === scholarshipStateFilter;
      const educationMatch =
        scholarshipEducationFilter === "all" ||
        scholarship.educationLevels.includes(scholarshipEducationFilter);
      const categoryMatch =
        scholarshipCategoryFilter === "all" ||
        scholarship.categories.includes("all") ||
        scholarship.categories.includes(scholarshipCategoryFilter);
      const genderMatch =
        scholarshipGenderFilter === "all" ||
        scholarship.gender === "any" ||
        scholarship.gender === scholarshipGenderFilter;
      const selectedAge =
        scholarshipAgeFilter === "under18"
          ? { min: 0, max: 17 }
          : scholarshipAgeFilter === "18to25"
            ? { min: 18, max: 25 }
            : scholarshipAgeFilter === "over25"
              ? { min: 26, max: 120 }
              : null;
      const ageMatch =
        selectedAge === null ||
        scholarship.ageMin === undefined ||
        scholarship.ageMax === undefined ||
        (scholarship.ageMin <= selectedAge.max && scholarship.ageMax >= selectedAge.min);
      const incomeMatch =
        selectedIncome === undefined ||
        scholarship.incomeType === "none" ||
        scholarship.incomeExceptions === true ||
        scholarship.incomeMax === undefined ||
        selectedIncome.min <= scholarship.incomeMax;
      let academicMatch = true;
      if (score !== null && Number.isFinite(score)) {
        if (scholarshipScoreType === "percentile" && scholarship.minimumPercentile !== undefined) {
          academicMatch = score >= scholarship.minimumPercentile;
        } else if (scholarshipScoreType === "percentage") {
          const threshold = scholarshipEducationFilter === "all"
            ? Math.min(...Object.values(scholarship.minimumPercentageByLevel ?? {}), scholarship.minimumPercentage ?? Number.POSITIVE_INFINITY)
            : scholarship.minimumPercentageByLevel?.[scholarshipEducationFilter] ?? scholarship.minimumPercentage;
          if (threshold !== undefined && Number.isFinite(threshold)) academicMatch = score >= threshold;
        }
      }
      const searchMatch =
        !query ||
        [scholarship.name, scholarship.benefit, scholarship.eligibility, scholarship.categories.join(" "), scholarship.state]
          .join(" ")
          .toLowerCase()
          .includes(query);

      return stateMatch && educationMatch && categoryMatch && genderMatch && ageMatch && incomeMatch && academicMatch && searchMatch;
    });
  }, [
    scholarshipAgeFilter,
    scholarshipCategoryFilter,
    scholarshipEducationFilter,
    scholarshipGenderFilter,
    scholarshipIncomeFilter,
    scholarshipScore,
    scholarshipScoreType,
    scholarshipSearch,
    scholarshipStateFilter,
  ]);

  useEffect(() => {
    fetch(`${API}/api/v1/health`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setHealth(data.status))
      .catch(() => setHealth("offline"));
  }, []);

  async function submitGrievance(event: FormEvent) {
    event.preventDefault();
    if (message.trim().length < 5) {
      setError("Enter at least 5 characters.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(`${API}/api/v1/grievances`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, language, district: district.trim() || null }),
      });
      if (!response.ok) throw new Error("The grievance service is unavailable.");
      setResult(await response.json());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  async function trackGrievance(event: FormEvent) {
    event.preventDefault();
    if (!reference.trim()) {
      setError("Enter a complaint reference.");
      return;
    }
    setBusy(true);
    setError("");
    setTracking(null);
    try {
      const response = await fetch(`${API}/api/v1/tracking/${encodeURIComponent(reference.trim())}`);
      if (!response.ok) throw new Error("Tracking service is unavailable.");
      setTracking(await response.json());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tracking failed.");
    } finally {
      setBusy(false);
    }
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) {
      setAssistantReply("Text-to-speech is not available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLanguage;
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  }

  function answerAssistant(query: string) {
    const normalized = query.toLowerCase();
    let reply: string;
    let destination: string | null = null;

    if (normalized.includes("pension") || normalized.includes("বয়স্ক") || normalized.includes("पेंशन") || normalized.includes("old age")) {
      reply = "Open Pension and Welfare to explore central pensions and your state's welfare directory. The official authority confirms eligibility.";
      destination = "/pension-welfare";
    } else if (normalized.includes("job") || normalized.includes("employment") || normalized.includes("career") || normalized.includes("চাকরি") || normalized.includes("रोजगार")) {
      reply = "Open the Employment & Career Hub for job registration, apprenticeship and skill-development guidance.";
      destination = "/employment-hub";
    } else if (normalized.includes("farmer") || normalized.includes("agriculture") || normalized.includes("কৃষি") || normalized.includes("किसान")) {
      reply = "Open Agriculture & Farmer Welfare for scheme guidance, document checklists and official mandi-price resources.";
      destination = "/agriculture";
    } else if (normalized.includes("ration") || normalized.includes("food card") || normalized.includes("onorc") || normalized.includes("রেশন")) {
      reply = "Open Ration & Food Services for state PDS portals, ration-card guidance and ONORC information.";
      destination = "/ration-food";
    } else if (normalized.includes("electricity") || normalized.includes("water bill") || normalized.includes("property tax") || normalized.includes("municipal") || normalized.includes("বিদ্যুৎ")) {
      reply = "Open Utilities & Municipal Services to find local provider links and service-specific document guidance.";
      destination = "/utilities-municipal";
    } else if (normalized.includes("driving licence") || normalized.includes("driving license") || normalized.includes("vehicle") || normalized.includes("challan") || normalized.includes("গাড়ি")) {
      reply = "Open Transport Services for official Sarathi, VAHAN and e-Challan guidance.";
      destination = "/transport-services";
    } else if (normalized.includes("cybercrime") || normalized.includes("cyber crime") || normalized.includes("rti") || normalized.includes("legal aid") || normalized.includes("police complaint") || normalized.includes("કાનૂની")) {
      reply = "Open Complaints & Legal Assistance for official police, cybercrime, RTI, CPGRAMS and NALSA resources.";
      destination = "/complaints-legal";
    } else if (normalized.includes("scholarship") || normalized.includes("বৃত্তি") || normalized.includes("छात्रवृत्ति")) {
      reply = "Open Scholarship AI to check relevant guidance and document requirements.";
      destination = "/scholarship-ai";
    } else if (normalized.includes("complaint") || normalized.includes("grievance") || normalized.includes("অভিযোগ") || normalized.includes("शिकायत")) {
      reply = "Open the AI Grievance Center to describe the issue and receive a preliminary department suggestion.";
      destination = "/ai-grievance-center";
    } else if (normalized.includes("document") || normalized.includes("ডকুমেন্ট") || normalized.includes("दस्तावेज")) {
      reply = "Open Document Intelligence for document guidance. It does not certify authenticity.";
      destination = "/document-intelligence";
    } else {
      reply = "I can guide you to schemes, documents, pensions and complaint services. Please say or enter the service you need.";
    }

    setAssistantReply(reply);
    speak(reply);
    if (destination) router.push(destination);
  }

  function startVoiceInput() {
    type RecognitionInstance = {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      start: () => void;
    };
    type RecognitionConstructor = new () => RecognitionInstance;

    const speechWindow = window as typeof window & {
      SpeechRecognition?: RecognitionConstructor;
      webkitSpeechRecognition?: RecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setAssistantReply("Voice input is not supported in this browser. Please type your question.");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = voiceLanguage;
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setAssistantReply("I could not hear that clearly. Please try again or type your question.");
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAssistantQuery(transcript);
      answerAssistant(transcript);
    };
    recognition.start();
  }

  const emptyState = (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] text-center">
      <AlertCircle className="mb-3 text-slate-500" size={26} />
      <p className="font-medium text-slate-300">No records available</p>
      <p className="mt-1 max-w-md text-sm text-slate-500">This prototype has not loaded or created any verified records for this module.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-orange-400">JAN KALYAN AI / {moduleSlug.replaceAll("-", " ").toUpperCase()}</p>
          <h1 className="mt-2 text-2xl font-bold md:text-3xl">{meta.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{meta.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-white/8 px-3 py-2 text-xs text-slate-400">
          <span className={`h-2 w-2 rounded-full ${health === "healthy" ? "bg-emerald-400" : health === "offline" ? "bg-red-400" : "bg-amber-400"}`} />
          API {health}
        </div>
      </div>

      {moduleSlug === "ai-grievance-center" && (
        <form onSubmit={submitGrievance} className="grid gap-5 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="text-sm text-slate-300">Complaint</label>
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={8} className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#07111f] p-4 outline-none focus:border-orange-400/60" placeholder="Describe the public-service issue..." />
          </div>
          <div className="space-y-4">
            <div><label className="text-sm text-slate-300">Language</label><select value={language} onChange={(event) => setLanguage(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#07111f] p-3"><option value="bn">বাংলা</option><option value="hi">हिन्दी</option><option value="en">English</option></select></div>
            <div><label className="text-sm text-slate-300">District</label><input value={district} onChange={(event) => setDistrict(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#07111f] p-3" placeholder="Optional" /></div>
            <button disabled={busy || health !== "healthy"} className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-400 py-3 font-semibold text-slate-950 disabled:opacity-40">{busy ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />} Submit preview</button>
          </div>
          {error && <p className="text-sm text-red-400 md:col-span-3">{error}</p>}
          {result && <div className="rounded-xl border border-orange-400/20 bg-orange-400/5 p-5 md:col-span-3"><div className="flex items-center gap-2 text-orange-300"><CheckCircle2 size={18} /><strong>{result.reference_id}</strong></div><p className="mt-3 text-sm">Category: {result.category}</p><p className="mt-1 text-sm">Suggested department: {result.suggested_department}</p><p className="mt-3 text-sm text-slate-400">{result.explanation}</p></div>}
        </form>
      )}

      {moduleSlug === "complaint-tracking" && (
        <div className="space-y-5">
          <form onSubmit={trackGrievance} className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-[#0c1a2b] p-5 sm:flex-row">
            <input value={reference} onChange={(event) => setReference(event.target.value)} className="flex-1 rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 outline-none focus:border-orange-400/60" placeholder="LK-XXXXXXXXXX" />
            <button disabled={busy} className="flex items-center justify-center gap-2 rounded-xl bg-orange-400 px-5 py-3 font-semibold text-slate-950 disabled:opacity-40">{busy ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />} Track</button>
          </form>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {tracking ? (
            tracking.found ? <pre className="overflow-auto rounded-2xl border border-orange-400/20 bg-[#0c1a2b] p-5 text-sm text-slate-300">{JSON.stringify(tracking, null, 2)}</pre> : <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5 text-sm text-amber-200">No record exists for this reference in the current prototype.</div>
          ) : emptyState}
        </div>
      )}

      {moduleSlug === "document-intelligence" && <DocumentIntelligence />}

      {moduleSlug === "overview" && (
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-3xl border border-orange-300/20 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-400/10 blur-3xl" />
            <div className="relative max-w-4xl">
              <Image
                src="/jan-kalyan-ai.png"
                alt="Jan Kalyan AI logo"
                width={1152}
                height={648}
                priority
                className="mb-5 h-20 w-36 rounded-xl object-contain md:absolute md:right-0 md:top-0 md:mb-0"
              />
              <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">JAN KALYAN AI · PUBLIC SERVICE GUIDANCE</p>
              <h2 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">Government services, <span className="text-orange-400">made simple.</span></h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">Discover public services through voice or text, in your preferred language.</p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <select value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value)} aria-label="Assistant language" className="rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-sm outline-none focus:border-orange-400/60">
                  <option value="bn-IN">বাংলা</option>
                  <option value="hi-IN">हिन्दी</option>
                  <option value="en-IN">English</option>
                </select>
                <button type="button" onClick={startVoiceInput} className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold ${listening ? "bg-red-400 text-slate-950" : "bg-orange-400 text-slate-950"}`}>
                  {listening ? <MicOff size={18} /> : <Mic size={18} />}
                  {listening ? "Listening..." : "Speak"}
                </button>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (assistantQuery.trim()) answerAssistant(assistantQuery);
                }}
                className="mt-3 flex max-w-3xl flex-col gap-3 rounded-2xl border border-white/10 bg-black/10 p-2 sm:flex-row"
              >
                <input value={assistantQuery} onChange={(event) => setAssistantQuery(event.target.value)} className="min-w-0 flex-1 rounded-xl border-0 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-slate-500" placeholder="Ask about any government service..." />
                <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950"><Send size={16} /> Ask</button>
              </form>

              {assistantReply && (
                <div className="mt-4 flex max-w-3xl items-start justify-between gap-4 rounded-xl border border-orange-400/20 bg-orange-400/5 p-4">
                  <p className="text-sm leading-6 text-slate-300">{assistantReply}</p>
                  <button type="button" aria-label="Read response aloud" onClick={() => speak(assistantReply)} className="shrink-0 rounded-lg border border-orange-400/20 p-2 text-orange-300"><Volume2 size={17} /></button>
                </div>
              )}
            </div>
          </section>

          <section>
            <div className="mb-5"><p className="text-xs text-orange-400">PUBLIC SERVICES</p><h3 className="mt-1 text-xl font-bold">How can we help you today?</h3></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                ["Government Documents", "/document-intelligence", FileBadge],
                ["Healthcare", "/scheme-finder", HeartPulse],
                ["Education", "/scholarship-ai", GraduationCap],
                ["Agriculture", "/agriculture", Tractor],
                ["Employment", "/employment-hub", Users],
                ["Pension & Welfare", "/pension-welfare", WalletCards],
                ["Ration Services", "/ration-food", Landmark],
                ["Utilities & Municipal", "/utilities-municipal", Zap],
                ["Transport", "/transport-services", TrainFront],
                ["Complaints & Legal", "/complaints-legal", Scale],
              ].map(([title, href, Icon]) => (
                <a key={String(title)} href={String(href)} className="group rounded-2xl border border-white/8 bg-[#0c1a2b] p-5 transition hover:-translate-y-1 hover:border-orange-400/40">
                  <Icon className="text-orange-400" size={25} />
                  <p className="mt-5 font-semibold">{String(title)}</p>
                  <p className="mt-2 text-xs text-slate-500 group-hover:text-slate-400">Open service guidance</p>
                </a>
              ))}
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            {[["Pension guide", "Explore central and state welfare directories", "/pension-welfare"], ["Agriculture services", "Explore farmer schemes and market resources", "/agriculture"], ["Employment hub", "Find employment and training pathways", "/employment-hub"]].map(([title, description, href]) => (
              <a key={title} href={href} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5 transition hover:border-orange-400/30"><p className="font-semibold">{title}</p><p className="mt-2 text-sm text-slate-400">{description}</p></a>
            ))}
          </section>

          <section>
            <div className="mb-4"><p className="text-xs text-orange-400">YOUR DASHBOARD</p><h3 className="mt-1 text-xl font-bold">Governance intelligence and privacy</h3></div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[["Intelligence Analytics", "/dashboard/analytics"], ["Notifications", "/dashboard/notifications"], ["Consent & Privacy", "/dashboard/privacy"]].map(([title, href]) => <a key={title} href={href} className="rounded-xl border border-white/8 bg-[#0c1a2b] p-4 text-sm font-medium hover:border-orange-400/30">{title}<span className="mt-2 block text-xs text-slate-500">Open module</span></a>)}
            </div>
          </section>

          <section aria-labelledby="project-idea-title" className="grid gap-5 rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-[#0c1a2b] to-[#102f55] p-6 md:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.6fr)] md:p-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">THE IDEA BEHIND JAN KALYAN AI</p>
              <h3 id="project-idea-title" className="mt-3 text-2xl font-bold">Make public-service guidance easier to find, understand and act on.</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                Jan Kalyan AI brings multilingual service directories, plain-language guidance, document preparation, local camera tools and grievance previews into one accessible starting point. The goal is to help people understand possible next steps and reach the relevant official portal without pretending to submit an application, decide eligibility or replace a government authority.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                The project is designed to grow only when verified information, authorized integrations and privacy safeguards are available. It avoids collecting government-portal OTPs or sensitive identity and banking details; local document checks do not prove authenticity, and analytics must reflect real records rather than invented figures.
              </p>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-black/20 p-5">
              <p className="text-xs font-semibold tracking-[0.16em] text-orange-300">PROJECT CREDIT</p>
              <p className="mt-3 text-lg font-semibold">Idea &amp; development</p>
              <p className="mt-1 text-2xl font-bold text-white">Soumee Maity</p>
              <p className="mt-3 text-xs leading-5 text-slate-400">An independent public-service guidance prototype; not affiliated with or endorsed by a government body.</p>
            </div>
          </section>
        </div>
      )}

      {moduleSlug === "scholarship-ai" && (
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
            <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">AI-POWERED STUDENT SUPPORT</p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Scholarship AI</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">Find scholarships that may fit your profile. Understand income and academic requirements, prepare documents and continue through official portals.</p>
            <p className="mt-3 text-xs text-slate-300">8 scholarships · Central Government and West Bengal · One directory</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                <input value={scholarshipSearch} onChange={(event) => setScholarshipSearch(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#07111f]/70 py-3 pl-10 pr-4 text-sm outline-none placeholder:text-slate-400 focus:border-orange-400/60" placeholder="Search scholarship, benefit, category or eligibility" />
              </div>
              <button type="button" onClick={() => document.getElementById("scholarship-filters")?.scrollIntoView({ behavior: "smooth" })} className="rounded-xl border border-white/20 px-5 py-3 text-sm font-medium hover:bg-white/10">Eligibility filters</button>
            </div>
          </section>

          <div className={scholarshipFiltersVisible ? "grid gap-5 lg:grid-cols-[300px_1fr]" : "grid grid-cols-1 gap-5"}>
            {scholarshipFiltersVisible && (
              <form id="scholarship-filters" onSubmit={(event) => {
                event.preventDefault();
                setScholarshipMatchSearched(true);
                document.getElementById("scholarship-results")?.scrollIntoView({ behavior: "smooth" });
              }} className="h-fit rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Eligibility filters</h3>
                  <button type="button" onClick={() => {
                    setScholarshipSearch("");
                    setScholarshipStateFilter("all");
                    setScholarshipEducationFilter("all");
                    setScholarshipCategoryFilter("all");
                    setScholarshipGenderFilter("all");
                    setScholarshipAgeFilter("any");
                    setScholarshipIncomeFilter("any");
                    setScholarshipScoreType("percentage");
                    setScholarshipScore("");
                    setScholarshipMatchSearched(false);
                  }} className="text-xs text-orange-300 hover:text-orange-200">Reset</button>
                </div>
                <div className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="scholarship-state" className="text-xs text-slate-400">State</label>
                    <select id="scholarship-state" value={scholarshipStateFilter} onChange={(event) => setScholarshipStateFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm">
                      <option value="all">All states</option>
                      {statesAndUnionTerritories.map((state) => <option key={state} value={state}>{state}</option>)}
                    </select>
                    <p className="mt-1 text-[11px] leading-4 text-slate-500">Central scholarships are included for every state. State-specific entries are currently for West Bengal.</p>
                  </div>
                  <div>
                    <label htmlFor="scholarship-level" className="text-xs text-slate-400">Education level</label>
                    <select id="scholarship-level" value={scholarshipEducationFilter} onChange={(event) => setScholarshipEducationFilter(event.target.value as "all" | EducationLevel)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm">
                      {scholarshipEducationLevels.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="scholarship-category" className="text-xs text-slate-400">Student category</label>
                    <select id="scholarship-category" value={scholarshipCategoryFilter} onChange={(event) => setScholarshipCategoryFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm">
                      {scholarshipCategories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="scholarship-gender" className="text-xs text-slate-400">Gender</label>
                    <select id="scholarship-gender" value={scholarshipGenderFilter} onChange={(event) => setScholarshipGenderFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm">
                      <option value="all">All</option><option value="female">Female</option><option value="male">Male</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="scholarship-age" className="text-xs text-slate-400">Age group</label>
                    <select id="scholarship-age" value={scholarshipAgeFilter} onChange={(event) => setScholarshipAgeFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm">
                      <option value="any">Any age</option><option value="under18">Under 18</option><option value="18to25">18–25</option><option value="over25">Over 25</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="scholarship-income" className="text-xs text-slate-400">Annual family income</label>
                    <select id="scholarship-income" value={scholarshipIncomeFilter} onChange={(event) => setScholarshipIncomeFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm">
                      <option value="any">Any income</option>
                      {scholarshipIncomeBands.map((band) => <option key={band.value} value={band.value}>{band.label}</option>)}
                    </select>
                    <p className="mt-1 text-[11px] leading-4 text-slate-500">Band results are indicative; schemes may have exceptions or component-specific limits.</p>
                  </div>
                  <div>
                    <label htmlFor="scholarship-score-type" className="text-xs text-slate-400">Academic result type</label>
                    <select id="scholarship-score-type" value={scholarshipScoreType} onChange={(event) => setScholarshipScoreType(event.target.value as "percentage" | "percentile")} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm">
                      <option value="percentage">Percentage marks</option><option value="percentile">Board percentile</option>
                    </select>
                    <label htmlFor="scholarship-score" className="mt-3 block text-xs text-slate-400">Academic marks / percentile</label>
                    <input id="scholarship-score" type="number" min="0" max="100" step="0.01" value={scholarshipScore} onChange={(event) => setScholarshipScore(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm" placeholder="Any marks" />
                    <p className="mt-1 text-[11px] leading-4 text-slate-500">Percentile and percentage are treated separately. Unknown score rules remain potential matches.</p>
                  </div>
                </div>
                <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-400 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-orange-300"><GraduationCap size={17} /> Find my eligible scholarships</button>
              </form>
            )}

            <section id="scholarship-results" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-xs text-orange-400">SCHOLARSHIP RESULTS</p>
                  <h3 className="mt-1 text-xl font-bold">{filteredScholarships.length} {filteredScholarships.length === 1 ? "scholarship" : "scholarships"} found</h3>
                  {scholarshipMatchSearched && <p className="mt-1 text-xs text-slate-500">Indicative matches from the selected filters. Final eligibility is determined by the scheme authority.</p>}
                </div>
                <button type="button" onClick={() => setScholarshipFiltersVisible((visible) => !visible)} className="text-xs text-orange-300 hover:text-orange-200">{scholarshipFiltersVisible ? "Hide filters" : "Show filters"}</button>
              </div>

              {filteredScholarships.length ? filteredScholarships.map((scholarship) => (
                <article key={scholarship.name} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5 transition hover:border-orange-400/25">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-orange-400/10 px-2.5 py-1 text-orange-300">{scholarship.state}</span>
                        <span className="rounded-full border border-white/10 px-2.5 py-1 text-slate-400">{scholarship.categories.includes("all") ? "All eligible categories" : scholarship.categories.map((category) => scholarshipCategories.find(([value]) => value === category)?.[1] ?? category).join(" / ")}</span>
                      </div>
                      <h4 className="mt-3 text-lg font-semibold">{scholarship.name}</h4>
                      <p className="mt-2 text-sm text-slate-200">{scholarship.benefit}</p>
                      <p className="mt-2 text-xs text-slate-500">Education: {scholarship.educationLevels.map((level) => scholarshipEducationLevels.find((item) => item.value === level)?.label ?? level).join(" / ")} · For: {scholarship.gender === "female" ? "Female students" : "All eligible students"}</p>
                    </div>
                  </div>

                  {expandedScholarship === scholarship.name && (
                    <div className="mt-5 rounded-xl border border-white/8 bg-[#07111f]/70 p-4">
                      <h5 className="text-sm font-semibold">Eligibility</h5>
                      <p className="mt-2 text-sm leading-6 text-slate-400">{scholarship.eligibility}</p>
                      <p className="mt-3 text-sm leading-6 text-slate-400"><span className="font-medium text-slate-300">Income:</span> {scholarship.incomeSourceNote}</p>
                      <p className="mt-3 text-sm leading-6 text-slate-400"><span className="font-medium text-slate-300">Academic criteria:</span> {scholarship.academicCriteria}</p>
                      <h5 className="mt-4 text-sm font-semibold">Documents to prepare (confirm with the portal)</h5>
                      <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">{scholarship.documents.map((document) => <li key={document}>{document}</li>)}</ul>
                      <p className="mt-4 text-xs leading-5 text-slate-500">Application windows, rules and documents can change by academic year and scheme component. No current deadline is asserted here.</p>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap gap-3 border-t border-white/8 pt-4">
                    <button type="button" onClick={() => setExpandedScholarship((current) => current === scholarship.name ? null : scholarship.name)} className="rounded-lg border border-orange-400/30 px-3 py-2 text-xs font-medium text-orange-300 hover:bg-orange-400/10">{expandedScholarship === scholarship.name ? "Hide eligibility and documents" : "View eligibility and documents"}</button>
                    <a href={scholarship.officialUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-orange-300">Visit official scholarship portal</a>
                  </div>
                </article>
              )) : <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">No scholarships match these filters. Reset or adjust the profile; verify exceptions and current rules on the official portals.</div>}

              <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100">
                This is a rule-based hackathon prototype, not an official eligibility decision or connected LLM. Simplified filters may not include every exception, category condition or current-year application window. Confirm details with the official scheme portal.
              </div>
            </section>
          </div>
        </div>
      )}

      {moduleSlug === "employment-hub" && <EmploymentHub />}
      {moduleSlug === "agriculture" && <AgricultureHub />}
      {moduleSlug === "pension-welfare" && <PensionWelfareHub />}
      {moduleSlug === "ration-food" && <RationFoodHub />}
      {moduleSlug === "utilities-municipal" && <UtilitiesMunicipalHub />}
      {moduleSlug === "transport-services" && <TransportHub />}
      {moduleSlug === "complaints-legal" && <ComplaintsLegalHub />}
      {moduleSlug === "intelligence-analytics" && <AnalyticsHub />}
      {moduleSlug === "government-services" && <GovernmentServicesHub />}
      {moduleSlug === "camera-centre" && <CameraCentre />}
      {moduleSlug === "notifications" && <NotificationCenter />}
      {moduleSlug === "consent-privacy" && <PrivacyCenter />}
      {moduleSlug === "audit-security" && <SecurityCenter />}
      {moduleSlug === "administration" && <AdminCenter />}

      {moduleSlug === "scheme-finder" && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-orange-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#d8c66d] p-6 md:p-8">
            <p className="text-xs font-semibold tracking-[0.18em] text-orange-300">GOVERNMENT SERVICES DIRECTORY</p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Smart Healthcare Assistance</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-200">One platform. Multiple government health schemes. Easier access to healthcare benefits.</p>
            <p className="mt-2 text-xs text-slate-300">Search 12 healthcare schemes</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                <input value={schemeSearch} onChange={(event) => setSchemeSearch(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#07111f]/70 py-3 pl-10 pr-4 text-sm outline-none placeholder:text-slate-400 focus:border-orange-400/60" placeholder="Search scheme name, service, benefit or eligibility" />
              </div>
              <button type="button" onClick={() => document.getElementById("healthcare-filters")?.scrollIntoView({ behavior: "smooth" })} className="rounded-xl border border-white/20 px-5 py-3 text-sm font-medium hover:bg-white/10">Filter schemes</button>
            </div>
          </section>

          <div className={filtersVisible ? "grid gap-5 lg:grid-cols-[290px_1fr]" : "grid grid-cols-1 gap-5"}>
            {filtersVisible && <aside id="healthcare-filters" className="h-fit rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Filter schemes</h3>
                <button type="button" onClick={() => {
                  setSchemeStateFilter("all");
                  setSchemeAgeFilter("any");
                  setSchemeIncomeFilter("any");
                  setSchemeBenefitFilter("all");
                  setSchemeBeneficiaryFilter([]);
                  setSchemeSearch("");
                }} className="text-xs text-orange-300 hover:text-orange-200">Reset all</button>
              </div>
              <div className="mt-5 space-y-4">
                <div><label htmlFor="scheme-state-filter" className="text-xs text-slate-400">State / Union Territory</label><select id="scheme-state-filter" value={schemeStateFilter} onChange={(event) => setSchemeStateFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="all">All States &amp; UTs</option>{statesAndUnionTerritories.map((state) => <option key={state} value={state}>{state}</option>)}</select><p className="mt-1 text-[11px] leading-4 text-slate-500">Central schemes appear for every selection. State-specific entries currently cover West Bengal only.</p></div>
                <div><label htmlFor="scheme-age-filter" className="text-xs text-slate-400">Age group</label><select id="scheme-age-filter" value={schemeAgeFilter} onChange={(event) => setSchemeAgeFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="any">Any age</option><option value="children">Children</option><option value="adult">Adults</option><option value="senior">Senior citizens</option></select></div>
                <div><label htmlFor="scheme-income-filter" className="text-xs text-slate-400">Annual family income</label><select id="scheme-income-filter" value={schemeIncomeFilter} onChange={(event) => setSchemeIncomeFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="any">Any income</option>{annualIncomeBands.map((band) => <option key={band.value} value={band.value}>{band.label}</option>)}</select><p className="mt-1 text-[11px] leading-4 text-slate-500">Shows services with no income restriction and schemes with a potentially relevant category. Other conditions still apply.</p></div>
                <div><label htmlFor="scheme-benefit-filter" className="text-xs text-slate-400">Healthcare benefit type</label><select id="scheme-benefit-filter" value={schemeBenefitFilter} onChange={(event) => setSchemeBenefitFilter(event.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-2.5 text-sm"><option value="all">All benefits</option>{Array.from(new Set(healthcareSchemes.map((scheme) => scheme.benefitType))).map((benefit) => <option key={benefit} value={benefit}>{benefit}</option>)}</select></div>
                <fieldset>
                  <legend className="text-xs text-slate-400">Target beneficiaries</legend>
                  <p className="mt-1 text-[11px] text-slate-500">Results match all selected groups.</p>
                  <div className="mt-3 space-y-2">
                    {[["women", "Women / Pregnant women"], ["children", "Children"], ["senior", "Senior citizens"]].map(([value, label]) => (
                      <label key={value} className="flex items-center gap-2 text-sm text-slate-300">
                        <input type="checkbox" checked={schemeBeneficiaryFilter.includes(value)} onChange={(event) => setSchemeBeneficiaryFilter((selected) => event.target.checked ? [...selected, value] : selected.filter((item) => item !== value))} className="accent-orange-400" />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </aside>}

            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div><p className="text-xs text-orange-400">AVAILABLE SCHEMES</p><h3 className="mt-1 text-xl font-bold">{filteredHealthcareSchemes.length} {filteredHealthcareSchemes.length === 1 ? "result" : "results"}</h3></div>
                <div className="flex items-center gap-3"><p className="text-xs text-slate-500">Central Government and West Bengal</p><button type="button" onClick={() => setFiltersVisible((visible) => !visible)} className="text-xs text-orange-300 hover:text-orange-200">{filtersVisible ? "Hide filters" : "Show filters"}</button></div>
              </div>
              {filteredHealthcareSchemes.length ? filteredHealthcareSchemes.map((scheme) => (
                <article key={scheme.name} className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5 transition hover:border-orange-400/25">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-orange-400/10 px-2.5 py-1 text-orange-300">{scheme.benefitType}</span><span className="rounded-full border border-white/10 px-2.5 py-1 text-slate-400">{scheme.state}</span></div>
                      <h4 className="mt-3 text-lg font-semibold">{scheme.name}</h4>
                      <p className="mt-2 text-sm text-slate-200">{scheme.benefit}</p>
                      <p className="mt-2 text-xs text-slate-500">{scheme.ageLabel}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">{scheme.beneficiaries.map((group) => <span key={group} className="rounded-full border border-orange-300/20 px-2.5 py-1 text-xs text-orange-200">{group === "senior" ? "Senior citizens" : group === "women" ? "Women" : "Children"}</span>)}</div>
                  </div>
                  {expandedScheme === scheme.name && (
                    <div className="mt-5 rounded-xl border border-white/8 bg-[#07111f]/70 p-4">
                      <h5 className="text-sm font-semibold">Eligibility guidance</h5>
                      <p className="mt-2 text-sm leading-6 text-slate-400">{scheme.summary}</p>
                      <p className="mt-3 text-sm leading-6 text-slate-400"><span className="font-medium text-slate-300">Income and financial eligibility:</span> {scheme.incomeCriteria}</p>
                      <h5 className="mt-4 text-sm font-semibold">Documents to prepare (confirm with the portal or facility)</h5>
                      <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-400">{scheme.documents.map((document) => <li key={document}>{document}</li>)}</ul>
                      <p className="mt-4 text-xs leading-5 text-slate-500">This directory is for preliminary discovery only. Requirements and availability can change; confirm with the official portal or government office.</p>
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-white/8 pt-4">
                    <button type="button" onClick={() => setExpandedScheme((current) => current === scheme.name ? null : scheme.name)} className="rounded-lg border border-orange-400/30 px-3 py-2 text-xs font-medium text-orange-300 hover:bg-orange-400/10">{expandedScheme === scheme.name ? "Hide eligibility and documents" : "View eligibility and documents"}</button>
                    <a href={scheme.officialUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-orange-300">{scheme.action}</a>
                  </div>
                </article>
              )) : <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-400">No healthcare schemes match these filters. Try changing or resetting your filters.</div>}
            </section>
          </div>

          <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-100">
            <strong>Important information:</strong> This directory provides preliminary scheme discovery, not official eligibility approval. Benefits, eligibility, document requirements and availability can change. Confirm all conditions with the relevant official portal or government office. Central and West Bengal schemes may have different coverage rules.
            <p className="mt-2 font-semibold">Emergency medical assistance: call <a href="tel:112" className="underline underline-offset-2">112</a> in India.</p>
          </div>

        </div>
      )}

      {!["ai-grievance-center", "complaint-tracking", "document-intelligence", "overview", "scheme-finder", "government-services", "camera-centre", "scholarship-ai", "employment-hub", "agriculture", "pension-welfare", "ration-food", "utilities-municipal", "transport-services", "complaints-legal", "intelligence-analytics", "notifications", "consent-privacy", "audit-security", "administration"].includes(moduleSlug) && (
        <div className="space-y-5">
          {["multilingual-assistant", "knowledge-ai", "scheme-finder", "scholarship-ai"].includes(moduleSlug) ? (
            <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
              <div className="flex gap-3"><input className="flex-1 rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 outline-none focus:border-orange-400/60" placeholder="Enter a search or question" /><button className="rounded-xl border border-orange-400/30 px-4 text-orange-300">Search</button></div>
            </div>
          ) : null}
          {emptyState}
        </div>
      )}
    </div>
  );
}

