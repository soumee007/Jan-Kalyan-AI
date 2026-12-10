export type EducationLevel = "school" | "college" | "professional" | "university" | "postgraduate";

export type Scholarship = {
  name: string;
  state: "All India" | "West Bengal";
  categories: string[];
  gender: "any" | "female";
  ageMin?: number;
  ageMax?: number;
  educationLevels: EducationLevel[];
  benefit: string;
  eligibility: string;
  incomeType: "none" | "threshold" | "varies";
  incomeMax?: number;
  incomeExceptions?: boolean;
  academicCriteria: string;
  minimumPercentage?: number;
  minimumPercentageByLevel?: Partial<Record<EducationLevel, number>>;
  minimumPercentile?: number;
  documents: string[];
  officialUrl: string;
  incomeSourceNote: string;
};

export const scholarships: Scholarship[] = [
  {
    name: "Swami Vivekananda Merit-cum-Means Scholarship (SVMCM)",
    state: "West Bengal",
    categories: ["all"],
    gender: "any",
    educationLevels: ["school", "college", "university", "postgraduate"],
    benefit: "Monthly financial assistance according to course level.",
    eligibility:
      "West Bengal domicile; meritorious students in Class XI, XII, undergraduate or postgraduate courses. Generally 60% for school/UG, 53% for general PG and 55% for engineering PG. Kanyashree K3 applicants have separate rules.",
    incomeType: "varies",
    incomeMax: 250000,
    incomeExceptions: true,
    academicCriteria:
      "Generally 60% for school/UG, 53% for general PG and 55% for engineering PG; category/course exceptions may apply.",
    minimumPercentage: 60,
    minimumPercentageByLevel: {
      school: 60,
      college: 60,
      postgraduate: 53,
      professional: 55,
    },
    documents: [
      "Aadhaar card",
      "Previous qualifying examination marksheet",
      "Current admission receipt",
      "Family income certificate",
      "Domicile or residence proof",
      "Bank passbook",
      "Recent passport-size photograph",
      "Institution verification details if required",
    ],
    officialUrl: "https://svmcm.wb.gov.in/",
    incomeSourceNote: "Generally annual family income up to ₹2.5 lakh; some categories have exceptions.",
  },
  {
    name: "Aikyashree Scholarship",
    state: "West Bengal",
    categories: ["minority"],
    gender: "any",
    educationLevels: ["school", "college", "professional", "university", "postgraduate"],
    benefit: "Pre-matric, post-matric and merit-cum-means financial assistance.",
    eligibility:
      "West Bengal residents from notified minority communities: Muslim, Christian, Sikh, Buddhist, Jain and Parsi. Generally 50% marks in the previous examination, subject to scheme-specific exceptions.",
    incomeType: "varies",
    academicCriteria: "Generally at least 50% in the previous examination; scheme-specific exceptions apply.",
    minimumPercentage: 50,
    documents: [
      "Aadhaar card",
      "Minority community certificate/declaration as prescribed",
      "Previous examination marksheet",
      "Current admission receipt",
      "Family income certificate",
      "Domicile or residence proof",
      "Bank passbook",
      "Recent passport-size photograph",
      "Active mobile number",
    ],
    officialUrl: "https://wbmdfc.org/",
    incomeSourceNote: "Income limits vary by scholarship category; check the current scheme rules.",
  },
  {
    name: "OASIS Scholarship",
    state: "West Bengal",
    categories: ["sc", "st", "obc"],
    gender: "any",
    educationLevels: ["school", "college", "university", "postgraduate"],
    benefit: "Pre-matric and post-matric educational financial assistance.",
    eligibility:
      "West Bengal residents from SC, ST or OBC communities. Applicants must meet the applicable educational and attendance conditions.",
    incomeType: "varies",
    academicCriteria: "Educational and attendance conditions depend on category and scholarship level.",
    documents: [
      "Aadhaar card",
      "SC/ST/OBC caste certificate",
      "Previous examination marksheet",
      "Current admission certificate or fee receipt",
      "Family income certificate",
      "Domicile certificate",
      "Bank passbook",
      "Passport-size photograph",
      "Active mobile number",
    ],
    officialUrl: "https://oasis.gov.in/",
    incomeSourceNote: "Family income limits depend on category and scholarship level.",
  },
  {
    name: "Kanyashree Prakalpa",
    state: "West Bengal",
    categories: ["all"],
    gender: "female",
    ageMin: 13,
    ageMax: 19,
    educationLevels: ["school", "college"],
    benefit: "Annual and one-time financial assistance under K1 and K2.",
    eligibility:
      "Unmarried West Bengal resident girls enrolled in a recognised educational institution. K1: ages 13–18; K2: ages 18–19. Income-limit exceptions apply to some girls with disabilities, orphans and girls in registered institutions.",
    incomeType: "varies",
    incomeMax: 120000,
    incomeExceptions: true,
    academicCriteria: "Must remain enrolled in a recognised educational institution; verify current K1/K2 rules.",
    documents: [
      "Birth certificate or age proof",
      "Parent/guardian voter ID",
      "Applicant's bank passbook in her own name",
      "Unmarried status declaration",
      "Passport-size photograph",
      "Disability certificate if applicable",
      "School/college enrolment details",
    ],
    officialUrl: "https://wbkanyashree.gov.in/",
    incomeSourceNote: "Generally annual family income up to ₹1.2 lakh; exceptions apply to specified groups.",
  },
  {
    name: "PM-USP Central Sector Scholarship (CSSS)",
    state: "All India",
    categories: ["all"],
    gender: "any",
    educationLevels: ["college", "university", "postgraduate"],
    benefit: "₹12,000 annually for the first three graduation years; higher rates at specified later stages.",
    eligibility:
      "Class XII pass students above the 80th percentile in their board/stream, pursuing a regular degree. Must satisfy income and non-duplication rules. Renewal generally requires 50% marks and 75% attendance.",
    incomeType: "threshold",
    incomeMax: 450000,
    academicCriteria:
      "Above the 80th percentile in the relevant Class XII board stream; this is a percentile, not a percentage-mark cutoff.",
    minimumPercentile: 80,
    documents: [
      "Aadhaar card or NSP One-Time Registration (OTR)",
      "Class XII marksheet",
      "Family income certificate",
      "Current admission/bonafide certificate",
      "Bank passbook",
      "Caste certificate if applicable",
      "Disability certificate if applicable",
      "Previous year's marksheet for renewal",
    ],
    officialUrl: "https://scholarships.gov.in/",
    incomeSourceNote: "Generally annual family income up to ₹4.5 lakh, subject to scheme conditions.",
  },
  {
    name: "PM-YASASVI",
    state: "All India",
    categories: ["obc", "ebc", "dnt"],
    gender: "any",
    educationLevels: ["school", "college", "university"],
    benefit: "Financial assistance for eligible school and college education.",
    eligibility:
      "OBC, EBC and DNT students. Different components cover pre-matric, post-matric and top-class students; class, course and institution requirements depend on the component.",
    incomeType: "threshold",
    incomeMax: 250000,
    academicCriteria: "Class/course criteria vary by PM-YASASVI component.",
    documents: [
      "Aadhaar card",
      "OBC/EBC/DNT category certificate",
      "Family income certificate",
      "Previous examination marksheet",
      "Current admission certificate",
      "Bank passbook",
      "Domicile certificate",
      "Passport-size photograph",
      "NSP OTR where required",
    ],
    officialUrl: "https://scholarships.gov.in/",
    incomeSourceNote: "Generally annual family income up to ₹2.5 lakh; confirm the selected component's current rules.",
  },
  {
    name: "Top Class Education for SC Students",
    state: "All India",
    categories: ["sc"],
    gender: "any",
    educationLevels: ["college", "university", "professional"],
    benefit: "Financial support for eligible studies at notified institutions.",
    eligibility:
      "SC students admitted to a full-time prescribed course at an institution on the notified list. Selection is subject to available scholarship slots.",
    incomeType: "threshold",
    incomeMax: 800000,
    academicCriteria: "Admission to a full-time prescribed course at a notified institution is required.",
    documents: [
      "Aadhaar card",
      "Valid SC caste certificate",
      "Family income certificate",
      "Class XII marksheet",
      "Entrance examination/admission proof if applicable",
      "Current admission and fee receipt",
      "Bank passbook",
      "Institution verification details",
      "Passport-size photograph",
    ],
    officialUrl: "https://scholarships.gov.in/",
    incomeSourceNote: "Generally annual family income up to ₹8 lakh under the supplied scheme summary; confirm current guidelines.",
  },
  {
    name: "Scholarship for Students with Disabilities",
    state: "All India",
    categories: ["disability"],
    gender: "any",
    educationLevels: ["school", "college", "university", "postgraduate"],
    benefit: "Educational assistance under applicable disability scholarship components.",
    eligibility:
      "Indian citizens with benchmark disability of at least 40% and a valid disability certificate/UDID. Pre-matric, post-matric and top-class components have different course and institution rules.",
    incomeType: "varies",
    incomeMax: 800000,
    academicCriteria: "Course, institution and renewal requirements depend on the scholarship component.",
    documents: [
      "Aadhaar card",
      "UDID card or valid disability certificate",
      "Family income certificate",
      "Previous examination marksheet",
      "Current admission/bonafide certificate",
      "Bank passbook",
      "Passport-size photograph",
      "Fee receipt",
      "NSP OTR",
    ],
    officialUrl: "https://scholarships.gov.in/",
    incomeSourceNote: "Annual family income limits generally range from ₹2.5 lakh to ₹8 lakh by component.",
  },
];
