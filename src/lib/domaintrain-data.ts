export const roleOptions = [
  "SaaS Platform Admin",
  "Training Content Writer",
  "Training Content Reviewer",
  "Institution Domain Admin",
  "Institution Trainer / Subject Expert",
  "Employee / Learner",
] as const;

export type PrototypeRole = (typeof roleOptions)[number];

export const prototypeRules = {
  assignmentWindowDays: 42,
  quizPassingScore: 80,
} as const;

export type CourseStatus =
  | "Published"
  | "In review"
  | "Approved"
  | "Requires update"
  | "Draft"
  | "Under review";

export type Course = {
  id: string;
  title: string;
  domain: "Healthcare" | "Transportation" | "Enterprise";
  category: string;
  audience: string;
  duration: string;
  modules: number;
  passingScore: number;
  validity: string;
  version: string;
  status: CourseStatus;
  expires: string;
  freshness: "Current" | "Due soon" | "Stale";
  usedBy: number;
};

export type Assignment = {
  id: string;
  employee: string;
  initials: string;
  department: string;
  course: string;
  assigned: string;
  due: string;
  progress: number;
  status: "In progress" | "Not started" | "Completed" | "Failed assessment" | "Overdue" | "Due soon";
  score?: number;
};

export type DemoEnquiry = {
  id: string;
  institution: string;
  domain: string;
  contact: string;
  courses: string;
  employees: number;
  status: string;
  updated: string;
};

export const initialCourses: Course[] = [
  {
    id: "DT-1048",
    title: "Infection Prevention & Control",
    domain: "Healthcare",
    category: "Patient safety",
    audience: "Clinical staff",
    duration: "45 min",
    modules: 5,
    passingScore: prototypeRules.quizPassingScore,
    validity: "12 months",
    version: "v2.4",
    status: "Published",
    expires: "18 Mar 2027",
    freshness: "Current",
    usedBy: 18,
  },
  {
    id: "DT-1051",
    title: "Hospital Fire Safety",
    domain: "Healthcare",
    category: "Workplace safety",
    audience: "All hospital staff",
    duration: "30 min",
    modules: 4,
    passingScore: prototypeRules.quizPassingScore,
    validity: "12 months",
    version: "v1.8",
    status: "Published",
    expires: "22 Dec 2026",
    freshness: "Due soon",
    usedBy: 23,
  },
  {
    id: "DT-1062",
    title: "Medical Equipment Safety",
    domain: "Healthcare",
    category: "Clinical operations",
    audience: "Biomedical engineers",
    duration: "55 min",
    modules: 6,
    passingScore: prototypeRules.quizPassingScore,
    validity: "24 months",
    version: "v1.3",
    status: "In review",
    expires: "—",
    freshness: "Current",
    usedBy: 0,
  },
  {
    id: "DT-1067",
    title: "Patient Handling & Safety",
    domain: "Healthcare",
    category: "Patient safety",
    audience: "Nursing staff",
    duration: "40 min",
    modules: 4,
    passingScore: prototypeRules.quizPassingScore,
    validity: "12 months",
    version: "v3.1",
    status: "Published",
    expires: "14 Jan 2027",
    freshness: "Stale",
    usedBy: 12,
  },
  {
    id: "DT-2014",
    title: "Defensive Driving",
    domain: "Transportation",
    category: "Driver safety",
    audience: "Fleet drivers",
    duration: "50 min",
    modules: 5,
    passingScore: prototypeRules.quizPassingScore,
    validity: "12 months",
    version: "v1.2",
    status: "Published",
    expires: "09 Jun 2027",
    freshness: "Current",
    usedBy: 8,
  },
  {
    id: "DT-3020",
    title: "Information Security Awareness",
    domain: "Enterprise",
    category: "Information security",
    audience: "All employees",
    duration: "25 min",
    modules: 3,
    passingScore: prototypeRules.quizPassingScore,
    validity: "12 months",
    version: "v2.1",
    status: "Published",
    expires: "28 Apr 2027",
    freshness: "Current",
    usedBy: 31,
  },
  {
    id: "DT-1075",
    title: "Emergency Response Essentials",
    domain: "Healthcare",
    category: "Emergency response",
    audience: "Clinical staff",
    duration: "60 min",
    modules: 6,
    passingScore: prototypeRules.quizPassingScore,
    validity: "12 months",
    version: "Draft",
    status: "Draft",
    expires: "—",
    freshness: "Current",
    usedBy: 0,
  },
];

export const initialAssignments: Assignment[] = [
  {
    id: "AS-2841",
    employee: "Dr. Priya Nair",
    initials: "PN",
    department: "Critical Care",
    course: "Infection Prevention & Control",
    assigned: "10 Jan 2027",
    due: "21 Feb 2027",
    progress: 68,
    status: "In progress",
  },
  {
    id: "AS-2838",
    employee: "Daniel Thomas",
    initials: "DT",
    department: "Nursing",
    course: "Hospital Fire Safety",
    assigned: "04 Jan 2027",
    due: "15 Feb 2027",
    progress: 0,
    status: "Not started",
  },
  {
    id: "AS-2826",
    employee: "Aisha Rahman",
    initials: "AR",
    department: "Nursing",
    course: "Patient Handling & Safety",
    assigned: "22 Dec 2026",
    due: "02 Feb 2027",
    progress: 100,
    status: "Completed",
    score: 92,
  },
  {
    id: "AS-2819",
    employee: "Martin Joseph",
    initials: "MJ",
    department: "Biomedical",
    course: "Medical Equipment Safety",
    assigned: "18 Nov 2026",
    due: "30 Dec 2026",
    progress: 36,
    status: "Overdue",
  },
  {
    id: "AS-2845",
    employee: "Nina Kapoor",
    initials: "NK",
    department: "Administration",
    course: "Information Security Awareness",
    assigned: "12 Jan 2027",
    due: "23 Feb 2027",
    progress: 25,
    status: "Due soon",
  },
];

export const institutionNames = [
  "Greenfield Multispeciality Hospital",
  "Sunrise Nursing Home",
  "MetroCare Medical Centre",
  "City Ambulance Services",
  "SwiftFleet Transport",
];

export const initialEnquiries: DemoEnquiry[] = [
  {
    id: "ENQ-2408",
    institution: "Greenfield Multispeciality Hospital",
    domain: "Healthcare",
    contact: "Meera Kapoor",
    courses: "Infection control, Fire safety",
    employees: 420,
    status: "Proposal preparation",
    updated: "Today, 10:42 AM",
  },
  {
    id: "ENQ-2403",
    institution: "Sunrise Nursing Home",
    domain: "Healthcare",
    contact: "Arun Mathew",
    courses: "Patient handling, Emergency response",
    employees: 86,
    status: "Demo scheduled",
    updated: "Yesterday",
  },
  {
    id: "ENQ-2396",
    institution: "City Ambulance Services",
    domain: "Transportation",
    contact: "Sofia George",
    courses: "Defensive driving, Emergency handling",
    employees: 124,
    status: "Under review",
    updated: "12 Jan 2027",
  },
  {
    id: "ENQ-2389",
    institution: "MetroCare Medical Centre",
    domain: "Healthcare",
    contact: "Rahul Das",
    courses: "Medical equipment, Patient safety",
    employees: 210,
    status: "Awaiting approval",
    updated: "11 Jan 2027",
  },
];

export const activityFeed = [
  { initials: "AR", name: "Aisha Rahman", action: "completed Patient Handling & Safety", time: "18 min ago", tone: "green" },
  { initials: "MK", name: "Meera Kapoor", action: "submitted a new institution enquiry", time: "1 hour ago", tone: "blue" },
  { initials: "JS", name: "J. Shah", action: "approved version 2.4 of Infection Prevention", time: "3 hours ago", tone: "violet" },
  { initials: "DT", name: "Daniel Thomas", action: "was assigned Hospital Fire Safety", time: "Yesterday", tone: "amber" },
];