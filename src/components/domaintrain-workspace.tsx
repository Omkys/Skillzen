import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  CreditCard,
  Download,
  FileCheck2,
  FileClock,
  FilePlus2,
  FileText,
  Flame,
  Gauge,
  GraduationCap,
  HeartPulse,
  History,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  UserRoundCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  activityFeed,
  initialAssignments,
  initialCourses,
  initialEnquiries,
  institutionNames,
  prototypeRules,
  roleOptions,
  type Assignment,
  type Course,
  type PrototypeRole,
} from "@/lib/domaintrain-data";
import { takeRegistrationEnquiry } from "@/lib/domaintrain-registration";
import { canActivateTrainingAccess, getDefaultDueDate } from "@/lib/domaintrain-workflow";

type ViewKey =
  | "overview"
  | "enquiries"
  | "institutions"
  | "people"
  | "catalogue"
  | "assignments"
  | "compliance"
  | "learner"
  | "certificates"
  | "history"
  | "content"
  | "review"
  | "freshness"
  | "reminders"
  | "billing"
  | "support"
  | "audit";

type NavItem = { key: ViewKey; label: string; icon: LucideIcon };
type DialogMode = "registration" | "course" | "assignment" | "quiz" | null;

const navigationGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [{ key: "overview", label: "Overview", icon: LayoutDashboard }],
  },
  {
    label: "Institutions",
    items: [
      { key: "enquiries", label: "Enquiries & proposals", icon: FileText },
      { key: "institutions", label: "Institutions", icon: BriefcaseBusiness },
      { key: "people", label: "People & departments", icon: Users },
    ],
  },
  {
    label: "Learning",
    items: [
      { key: "catalogue", label: "Training catalogue", icon: BookOpen },
      { key: "assignments", label: "Assignments", icon: ClipboardCheck },
      { key: "learner", label: "My learning", icon: GraduationCap },
      { key: "compliance", label: "Compliance", icon: Gauge },
      { key: "certificates", label: "Certificates", icon: FileCheck2 },
      { key: "history", label: "Learning history", icon: History },
    ],
  },
  {
    label: "Content studio",
    items: [
      { key: "content", label: "Content factory", icon: Sparkles },
      { key: "review", label: "Review queue", icon: UserRoundCheck },
      { key: "freshness", label: "Content lifecycle", icon: FileClock },
    ],
  },
  {
    label: "Operations",
    items: [
      { key: "reminders", label: "Reminders", icon: Bell },
      { key: "billing", label: "Billing & contracts", icon: CreditCard },
      { key: "support", label: "Support", icon: LifeBuoy },
      { key: "audit", label: "Audit log", icon: Activity },
    ],
  },
];

const roleViews: Record<PrototypeRole, ViewKey[]> = {
  "SaaS Platform Admin": [
    "overview", "enquiries", "institutions", "catalogue", "assignments", "compliance",
    "content", "review", "freshness", "reminders", "billing", "support", "audit",
  ],
  "Training Content Writer": ["overview", "content", "catalogue", "history"],
  "Training Content Reviewer": ["overview", "review", "catalogue", "freshness", "history"],
  "Institution Domain Admin": [
    "overview", "people", "catalogue", "assignments", "compliance", "reminders", "certificates", "support",
  ],
  "Institution Trainer / Subject Expert": ["overview", "assignments", "learner", "certificates", "history"],
  "Employee / Learner": ["overview", "learner", "certificates", "history"],
};

const viewTitles: Record<ViewKey, string> = {
  overview: "Overview",
  enquiries: "Enquiries & proposals",
  institutions: "Institutions",
  people: "People & departments",
  catalogue: "Training catalogue",
  assignments: "Training assignments",
  compliance: "Compliance overview",
  learner: "My learning",
  certificates: "Certificates",
  history: "Learning history",
  content: "Content factory",
  review: "Review queue",
  freshness: "Content lifecycle",
  reminders: "Reminders & notifications",
  billing: "Billing & contracts",
  support: "Support desk",
  audit: "Audit log",
};

const roleSubtitles: Record<PrototypeRole, string> = {
  "SaaS Platform Admin": "Platform operations",
  "Training Content Writer": "Content authoring",
  "Training Content Reviewer": "Content quality & freshness",
  "Institution Domain Admin": "Greenfield Multispeciality Hospital",
  "Institution Trainer / Subject Expert": "Clinical training team",
  "Employee / Learner": "Greenfield Multispeciality Hospital",
};

const employeeNames = ["Dr. Priya Nair", "Daniel Thomas", "Aisha Rahman", "Martin Joseph", "Nina Kapoor"];

function StatusBadge({ children }: { children: string }) {
  const normalized = children.toLowerCase();
  const colorClass =
    normalized.includes("complete") || normalized.includes("published") || normalized.includes("active") || normalized.includes("valid") || normalized.includes("approved")
      ? "status-good"
      : normalized.includes("overdue") || normalized.includes("expired") || normalized.includes("stale") || normalized.includes("rejected")
        ? "status-danger"
        : normalized.includes("due") || normalized.includes("pending") || normalized.includes("review") || normalized.includes("negotiation") || normalized.includes("draft")
          ? "status-warning"
          : normalized.includes("progress") || normalized.includes("scheduled") || normalized.includes("sent")
            ? "status-info"
            : "status-neutral";
  return (
    <Badge variant="outline" className={`status-badge ${colorClass}`}>
      <span className="status-dot" />
      {children}
    </Badge>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

function Metric({
  label,
  value,
  detail,
  icon: Icon,
  trend,
  tone = "blue",
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  trend?: string | undefined;
  tone?: "blue" | "green" | "amber" | "coral";
}) {
  return (
    <div className="metric-card">
      <div className={`metric-icon metric-icon-${tone}`}><Icon size={18} strokeWidth={1.8} /></div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="mt-1 font-display text-2xl font-semibold tabular-nums text-foreground">{value}</div>
        </div>
        {trend && <div className="flex items-center gap-1 text-xs font-medium text-status-good"><ArrowUpRight size={14} />{trend}</div>}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">{detail}</div>
    </div>
  );
}

function ProgressLine({ value, tone = "blue" }: { value: number; tone?: "blue" | "green" | "amber" }) {
  return (
    <div className="progress-track" aria-label={`${value}% complete`}>
      <div className={`progress-fill progress-fill-${tone}`} style={{ width: `${value}%` }} />
    </div>
  );
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty-state">
      <div className="mb-3 inline-flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground"><FileText size={18} /></div>
      <div className="font-medium text-foreground">{title}</div>
      <div className="mt-1 text-sm text-muted-foreground">{detail}</div>
    </div>
  );
}

export function DomainTrainWorkspace() {
  const [role, setRole] = useState<PrototypeRole>("SaaS Platform Admin");
  const [view, setView] = useState<ViewKey>("overview");
  const [query, setQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogMode>(null);
  const [notice, setNotice] = useState("");
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [domainFilter, setDomainFilter] = useState("all");
  const [contractSigned, setContractSigned] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [accessActive, setAccessActive] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const [assignmentCourse, setAssignmentCourse] = useState(initialCourses[0]?.title ?? "");
  const [selectedLearningId, setSelectedLearningId] = useState<string | null>(null);
  const [learningStage, setLearningStage] = useState<"modules" | "quiz" | "failed" | "passed">("modules");
  const [createdCertificates, setCreatedCertificates] = useState<string[]>([]);
  const [reminderSent, setReminderSent] = useState(false);

  useEffect(() => {
    const newEnquiry = takeRegistrationEnquiry();
    if (!newEnquiry) return;
    setEnquiries((current) => current.some((enquiry) => enquiry.id === newEnquiry.id)
      ? current
      : [newEnquiry, ...current]);
    setView("enquiries");
    setNotice(`Enquiry received for ${newEnquiry.institution}; status is New.`);
  }, []);

  const availableViews = roleViews[role];
  const groupedNav = navigationGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => availableViews.includes(item.key)) }))
    .filter((group) => group.items.length > 0);
  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesQuery = !normalizedQuery || `${course.title} ${course.domain} ${course.category} ${course.audience}`.toLowerCase().includes(normalizedQuery);
      return matchesQuery && (domainFilter === "all" || course.domain === domainFilter);
    });
  }, [courses, domainFilter, query]);
  const filteredAssignments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return assignments.filter((assignment) => `${assignment.employee} ${assignment.course} ${assignment.department}`.toLowerCase().includes(normalizedQuery));
  }, [assignments, query]);
  const selectedLearning = assignments.find((assignment) => assignment.id === selectedLearningId);
  const completionRate = 76;

  function navigateTo(nextView: ViewKey) {
    setView(nextView);
    setMobileNavOpen(false);
    setNotice("");
  }

  function changeRole(nextRole: string) {
    const matchedRole = roleOptions.find((option) => option === nextRole);
    if (!matchedRole) return;
    setRole(matchedRole);
    const firstView = roleViews[matchedRole][0];
    if (firstView) setView(firstView);
    setMobileNavOpen(false);
    setNotice(`Viewing as ${matchedRole}. Prototype role switching is for demonstration only.`);
  }

  function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const institution = String(formData.get("institution") ?? "New institution");
    const email = String(formData.get("email") ?? "");
    const domain = String(formData.get("domain") ?? "Healthcare");
    const employeeCount = Number(formData.get("employees") ?? 0);
    setEnquiries((current) => [
      {
        id: `ENQ-${2410 + current.length}`,
        institution,
        domain,
        contact: String(formData.get("contact") ?? "Institution contact"),
        courses: String(formData.get("requirements") ?? "Training requirements to be discussed"),
        employees: Number.isFinite(employeeCount) && employeeCount > 0 ? employeeCount : 1,
        status: "New",
        updated: "Just now",
      },
      ...current,
    ]);
    setDialog(null);
    setView("enquiries");
    setNotice(`Enquiry received for ${institution}. A confirmation was prepared for ${email || "your contact email"}.`);
  }

  function createCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "New training draft");
    const domain = String(formData.get("domain") ?? "Healthcare") as Course["domain"];
    setCourses((current) => [
      {
        id: `DT-${1080 + current.length}`,
        title,
        domain,
        category: String(formData.get("category") ?? "General training"),
        audience: "All employees",
        duration: "30 min",
        modules: 3,
        passingScore: prototypeRules.quizPassingScore,
        validity: "12 months",
        version: "Draft",
        status: "Draft",
        expires: "—",
        freshness: "Current",
        usedBy: 0,
      },
      ...current,
    ]);
    setDialog(null);
    setView("content");
    setNotice(`${title} was saved as a draft. It is not published.`);
  }

  function createAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const employee = String(formData.get("employee") ?? "New employee");
    const assignedDate = "2027-01-18";
    const customDueDate = String(formData.get("due") ?? "");
    const due = customDueDate || getDefaultDueDate(assignedDate);
    const course = String(formData.get("course") ?? assignmentCourse);
    const initials = employee.split(" ").map((part) => part.charAt(0)).join("").slice(0, 2).toUpperCase();
    setAssignments((current) => [
      {
        id: `AS-${2846 + current.length}`,
        employee,
        initials,
        department: String(formData.get("department") ?? "General").trim() || "General",
        course,
        assigned: "18 Jan 2027",
        due: new Date(`${due}T00:00:00.000Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        progress: 0,
        status: "Not started",
      },
      ...current,
    ]);
    setDialog(null);
    setView("assignments");
    setNotice(`${course} assigned to ${employee}. Default deadline: 1 March 2027.`);
  }

  function updateCourse(courseId: string, updates: Partial<Course>, message: string) {
    setCourses((current) => current.map((course) => course.id === courseId ? { ...course, ...updates } : course));
    setNotice(message);
  }

  function startLearning(assignment: Assignment) {
    setSelectedLearningId(assignment.id);
    setLearningStage("modules");
    setDialog("quiz");
  }

  function submitQuiz() {
    if (!selectedLearning) return;
    if (selectedLearning.status === "Failed assessment") {
      setAssignments((current) => current.map((assignment) => assignment.id === selectedLearning.id
        ? { ...assignment, progress: 100, status: "Completed", score: 88 }
        : assignment));
      setCreatedCertificates((current) => current.includes(selectedLearning.id) ? current : [...current, selectedLearning.id]);
      setLearningStage("passed");
      return;
    }
    setAssignments((current) => current.map((assignment) => assignment.id === selectedLearning.id
      ? { ...assignment, progress: 100, status: "Failed assessment", score: 72 }
      : assignment));
    setLearningStage("failed");
  }

  function sendReminder() {
    setReminderSent(true);
    setNotice("Reminder queued in the prototype. Successful completions stop future reminders.");
  }

  const closeDialog = () => setDialog(null);

  return (
    <div className="app-shell">
      {mobileNavOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><ShieldCheck size={21} strokeWidth={2.2} /></div>
          <div>
            <div className="brand-name">DomainTrain</div>
            <div className="brand-caption">WORKFORCE LEARNING</div>
          </div>
          <Button variant="ghost" size="icon" className="ml-auto md:hidden" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}><X size={18} /></Button>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-avatar"><HeartPulse size={17} /></div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-foreground">{role === "SaaS Platform Admin" ? "DomainTrain Platform" : "Greenfield Hospital"}</div>
            <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{roleSubtitles[role]}</div>
          </div>
          <ChevronDown size={15} className="text-muted-foreground" />
        </div>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {groupedNav.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map(({ key, label, icon: Icon }) => (
                <Button
                  key={key}
                  variant="ghost"
                  className={`nav-item ${view === key ? "nav-item-active" : ""}`}
                  onClick={() => navigateTo(key)}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{label}</span>
                  {key === "review" && <span className="nav-count">3</span>}
                  {key === "assignments" && role === "Institution Domain Admin" && <span className="nav-count nav-count-alert">4</span>}
                </Button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-note">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground"><Sparkles size={14} className="text-primary" /> Demo workspace</div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">Prototype data only. No live accounts or services are connected.</p>
            <Button asChild variant="outline" size="sm" className="mt-3 w-full"><Link to="/register">Public institution registration</Link></Button>
          </div>
          <Button variant="ghost" className="nav-item w-full justify-start"><Settings2 size={17} /><span>Workspace settings</span></Button>
          <div className="sidebar-user">
            <div className="user-avatar">{role === "Employee / Learner" ? "PN" : "MK"}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold">{role === "Employee / Learner" ? "Priya Nair" : "Meera Kapoor"}</div>
              <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{role}</div>
            </div>
            <MoreHorizontal size={17} className="text-muted-foreground" />
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Menu size={19} /></Button>
            <div className="breadcrumb-line"><span className="text-muted-foreground">Workspace</span><ChevronRight size={14} /><span className="truncate font-medium text-foreground">{viewTitles[view]}</span></div>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} className="shrink-0 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people, training…" aria-label="Search people and training" />
              <kbd className="search-shortcut">⌘ K</kbd>
            </label>
            <Button variant="ghost" size="icon" className="top-icon relative" aria-label="Notifications" onClick={() => navigateTo("reminders")}>
              <Bell size={18} />
              <span className="notification-dot" />
            </Button>
            <div className="role-picker" aria-label="Prototype role switcher">
              <span className="role-picker-label">Viewing as</span>
              <Select value={role} onValueChange={changeRole}>
                <SelectTrigger className="role-select"><SelectValue /></SelectTrigger>
                <SelectContent align="end">
                  {roleOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        <main className="workspace-main">
          {notice && (
            <div className="notice-banner" role="status">
              <CheckCircle2 size={16} className="shrink-0 text-status-good" />
              <span>{notice}</span>
              <Button variant="ghost" size="icon" className="ml-auto size-7 shrink-0" aria-label="Dismiss message" onClick={() => setNotice("")}><X size={15} /></Button>
            </div>
          )}
          {view === "overview" && (
            role === "Employee / Learner"
              ? renderLearnerView({ assignments, query, startLearning, openCertificates: () => navigateTo("certificates") })
              : renderOverview({ role, completionRate, assignments, query, navigateTo, openRegistration: () => setDialog("registration") })
          )}
          {view === "catalogue" && renderCatalogue({ courses: filteredCourses, domainFilter, setDomainFilter, role, openCourse: () => setDialog("course"), updateCourse, openAssignment: (courseTitle) => { setAssignmentCourse(courseTitle); setDialog("assignment"); } })}
          {view === "content" && renderContentFactory({ courses, role, openCourse: () => setDialog("course"), updateCourse })}
          {view === "review" && renderReviewQueue({ courses, reviewNote, setReviewNote, updateCourse })}
          {view === "freshness" && renderLifecycle({ courses, updateCourse })}
          {view === "enquiries" && renderEnquiries({ enquiries, openRegistration: () => setDialog("registration"), setEnquiries, setNotice })}
          {view === "institutions" && renderInstitutions({ contractSigned, paymentConfirmed, accessActive, setContractSigned, setPaymentConfirmed, setAccessActive, setNotice })}
          {view === "people" && renderPeople({ openAssignment: () => setDialog("assignment") })}
          {view === "assignments" && renderAssignments({ assignments: filteredAssignments, openAssignment: () => setDialog("assignment"), sendReminder, updateAssignments: setAssignments, startLearning })}
          {view === "compliance" && renderCompliance({ assignments: filteredAssignments, completionRate, sendReminder })}
          {view === "learner" && renderLearnerView({ assignments: filteredAssignments, query, startLearning, openCertificates: () => navigateTo("certificates") })}
          {view === "certificates" && renderCertificates({ assignments, createdCertificates })}
          {view === "history" && renderHistory({ assignments })}
          {view === "reminders" && renderReminders({ reminderSent, sendReminder })}
          {view === "billing" && renderBilling({ contractSigned, paymentConfirmed, accessActive, setContractSigned, setPaymentConfirmed, setAccessActive, setNotice })}
          {view === "support" && renderSupport({ setNotice })}
          {view === "audit" && renderAudit()}
        </main>
      </div>

      <Dialog open={dialog !== null} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {dialog === "registration" && (
            <>
              <DialogHeader>
                <div className="dialog-kicker"><Plus size={14} /> FREE INSTITUTION REGISTRATION</div>
                <DialogTitle>Tell us about your organization</DialogTitle>
                <DialogDescription>Share your training needs. Registration starts an enquiry; access is activated after a signed contract and confirmed payment.</DialogDescription>
              </DialogHeader>
              <form className="dialog-form" onSubmit={submitRegistration}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Institution name"><Input name="institution" required placeholder="e.g. Greenfield Hospital" /></Field>
                  <Field label="Domain">
                    <Select name="domain" defaultValue="Healthcare">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="Healthcare">Healthcare</SelectItem><SelectItem value="Transportation">Transportation</SelectItem><SelectItem value="Enterprise">Enterprise</SelectItem></SelectContent>
                    </Select>
                  </Field>
                  <Field label="Contact person"><Input name="contact" required placeholder="Full name" /></Field>
                  <Field label="Contact email"><Input name="email" type="email" required placeholder="name@organization.com" /></Field>
                  <Field label="Number of employees"><Input name="employees" type="number" min="1" placeholder="e.g. 420" /></Field>
                  <Field label="Topics of interest"><Input name="requirements" placeholder="Infection control, fire safety…" /></Field>
                </div>
                <DialogFooter className="mt-5">
                  <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
                  <Button type="submit"><Send size={15} /> Submit enquiry</Button>
                </DialogFooter>
              </form>
            </>
          )}
          {dialog === "course" && (
            <>
              <DialogHeader>
                <div className="dialog-kicker"><Sparkles size={14} /> CONTENT FACTORY</div>
                <DialogTitle>Create a training draft</DialogTitle>
                <DialogDescription>A mandatory final quiz is included. This prototype saves the training as an unpublished draft.</DialogDescription>
              </DialogHeader>
              <form className="dialog-form" onSubmit={createCourse}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Training title"><Input name="title" required placeholder="e.g. Hospital infection control" /></Field>
                  <Field label="Domain"><Select name="domain" defaultValue="Healthcare"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Healthcare">Healthcare</SelectItem><SelectItem value="Transportation">Transportation</SelectItem><SelectItem value="Enterprise">Enterprise</SelectItem></SelectContent></Select></Field>
                  <Field label="Category"><Input name="category" placeholder="Patient safety" /></Field>
                  <Field label="Quiz passing score"><Input value={`${prototypeRules.quizPassingScore}%`} readOnly aria-label="Quiz passing score" /></Field>
                </div>
                <DialogFooter className="mt-5"><Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button><Button type="submit"><FilePlus2 size={15} /> Save draft</Button></DialogFooter>
              </form>
            </>
          )}
          {dialog === "assignment" && (
            <>
              <DialogHeader><div className="dialog-kicker"><ClipboardCheck size={14} /> ASSIGN TRAINING</div><DialogTitle>Assign a course to an employee</DialogTitle><DialogDescription>The default completion window is 42 days. You can set a different due date for this assignment.</DialogDescription></DialogHeader>
              <form className="dialog-form" onSubmit={createAssignment}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Employee"><Input name="employee" required placeholder="Employee name" /></Field>
                  <Field label="Department"><Input name="department" placeholder="Nursing" /></Field>
                  <Field label="Training course"><Select name="course" value={assignmentCourse} onValueChange={setAssignmentCourse}><SelectTrigger><SelectValue placeholder="Choose a course" /></SelectTrigger><SelectContent>{courses.filter((course) => course.status === "Published").map((course) => <SelectItem key={course.id} value={course.title}>{course.title}</SelectItem>)}</SelectContent></Select></Field>
                  <Field label="Custom due date · optional"><Input name="due" type="date" /></Field>
                </div>
                <div className="inline-note mt-4"><CalendarDays size={16} /> Default due date: 1 March 2027</div>
                <DialogFooter className="mt-5"><Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button><Button type="submit"><Plus size={15} /> Create assignment</Button></DialogFooter>
              </form>
            </>
          )}
          {dialog === "quiz" && (
            <>
              <DialogHeader><div className="dialog-kicker"><GraduationCap size={14} /> LEARNING PLAYER</div><DialogTitle>{selectedLearning?.course ?? "Assigned training"}</DialogTitle><DialogDescription>{selectedLearning?.employee} · mandatory final quiz · pass score {prototypeRules.quizPassingScore}%</DialogDescription></DialogHeader>
              {learningStage === "modules" && (
                <div className="learning-modal-body">
                  <div className="lesson-progress"><span>Module progress</span><strong>4 of 4 complete</strong></div>
                  <ProgressLine value={100} tone="green" />
                  <div className="lesson-list">
                    {["Course overview & learning objectives", "Core safety principles", "Workplace scenarios", "Knowledge check"].map((lesson, index) => <div key={lesson} className="lesson-row"><span className="lesson-check"><Check size={13} /></span><span>{lesson}</span><span className="ml-auto text-xs text-muted-foreground">{index === 0 ? "5 min" : `${8 + index * 2} min`}</span></div>)}
                  </div>
                  <div className="inline-note"><ShieldCheck size={16} /> Complete the mandatory quiz to earn a certificate.</div>
                  <Button className="mt-5 w-full" onClick={() => setLearningStage("quiz")}>Continue to final quiz <ArrowRight size={15} /></Button>
                </div>
              )}
              {learningStage === "quiz" && (
                <div className="learning-modal-body">
                  <div className="quiz-question-count">FINAL ASSESSMENT · 5 QUESTIONS</div>
                  <div className="mt-2 font-semibold text-foreground">When should hand hygiene be performed in a clinical setting?</div>
                  <div className="mt-4 grid gap-2">
                    {["Only at the beginning of a shift", "Before and after patient contact", "Only when hands look dirty", "At the end of the day"].map((answer, index) => <div key={answer} className={`quiz-answer ${index === 1 ? "quiz-answer-selected" : ""}`}><span className="quiz-radio">{index === 1 && <span />}</span>{answer}</div>)}
                  </div>
                  <div className="mt-4 text-xs text-muted-foreground">Prototype quiz flow: first attempt demonstrates feedback and retake; the next attempt passes.</div>
                  <Button className="mt-5 w-full" onClick={submitQuiz}>Submit quiz <ArrowRight size={15} /></Button>
                </div>
              )}
              {learningStage === "failed" && (
                <div className="learning-result learning-result-fail"><div className="result-icon result-icon-fail"><AlertCircle size={23} /></div><div className="mt-3 text-lg font-semibold">Not quite — try again</div><div className="mt-1 text-sm text-muted-foreground">You scored 72%. A score of 80% is needed to pass. Your lessons are saved.</div><Button className="mt-5" onClick={() => setLearningStage("quiz")}>Retake final quiz</Button></div>
              )}
              {learningStage === "passed" && (
                <div className="learning-result"><div className="result-icon result-icon-pass"><CheckCircle2 size={23} /></div><div className="mt-3 text-lg font-semibold">Training complete</div><div className="mt-1 text-sm text-muted-foreground">You scored 88%. Your certificate has been issued and reminders have stopped.</div><Button className="mt-5" onClick={() => { closeDialog(); navigateTo("certificates"); }}>View my certificate</Button></div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field-label"><span>{label}</span>{children}</label>;
}

function renderOverview({
  role,
  completionRate,
  assignments,
  query,
  navigateTo,
  openRegistration,
}: {
  role: PrototypeRole;
  completionRate: number;
  assignments: Assignment[];
  query: string;
  navigateTo: (view: ViewKey) => void;
  openRegistration: () => void;
}) {
  const platformAdmin = role === "SaaS Platform Admin";
  const overdue = assignments.filter((assignment) => assignment.status === "Overdue").length;
  return (
    <>
      <SectionTitle
        eyebrow={platformAdmin ? "PLATFORM OVERVIEW" : roleSubtitles[role].toUpperCase()}
        title={`Good morning, ${platformAdmin ? "Meera" : role === "Training Content Writer" ? "Jordan" : "Priya"}`}
        description={platformAdmin ? "A clear view of training, institutions, and compliance across your workspace." : "Here’s what needs your attention today."}
        action={<div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/medical-scissors-demo"><BookOpen size={15} /> Scissors safety demo</Link></Button>{platformAdmin && <Button variant="outline" onClick={openRegistration}><Plus size={15} /> Register institution</Button>}</div>}
      />
      <div className="metric-grid">
        <Metric label={platformAdmin ? "Active institutions" : "Total employees"} value={platformAdmin ? "28" : "1,248"} detail={platformAdmin ? "+3 this month" : "Across 8 departments"} icon={BriefcaseBusiness} trend={platformAdmin ? "+12.5%" : undefined} />
        <Metric label="Training completion" value={`${completionRate || 76}%`} detail="Across assigned training" icon={GraduationCap} tone="green" trend="+8.2%" />
        <Metric label="Overdue assignments" value="12" detail="Across 4 departments" icon={Clock3} tone="amber" />
        <Metric label="Certificates expiring" value="18" detail="Within the next 30 days" icon={FileCheck2} tone="coral" />
      </div>
      <div className="dashboard-grid mt-6">
        <section className="surface-panel dashboard-main-panel">
          <div className="panel-heading">
            <div><h2 className="panel-title">Training compliance</h2><p className="panel-subtitle">Completion status across your workforce</p></div>
            <Button variant="ghost" size="sm" onClick={() => navigateTo("compliance")}>View report <ArrowRight size={14} /></Button>
          </div>
          <div className="compliance-summary">
            <div className="compliance-score">{completionRate || 76}<span>%</span></div>
            <div className="compliance-summary-copy"><div className="flex items-center gap-2 font-medium"><span className="trend-icon"><ArrowUpRight size={14} /></span> 8.2% from last month</div><div className="mt-1 text-xs text-muted-foreground">On-time completion is trending upward</div></div>
          </div>
          <div className="compliance-bar" aria-label="Training status distribution">
            <div className="bar-complete" style={{ width: `${completionRate || 76}%` }} />
            <div className="bar-progress" style={{ width: `${Math.max(7, 19 - Math.round(overdue / 2))}%` }} />
            <div className="bar-overdue" style={{ width: `${Math.max(4, 100 - (completionRate || 76) - Math.max(7, 19 - Math.round(overdue / 2)))}%` }} />
          </div>
          <div className="status-legend"><span><i className="legend-dot legend-dot-good" />Completed <strong>76%</strong></span><span><i className="legend-dot legend-dot-info" />In progress <strong>18%</strong></span><span><i className="legend-dot legend-dot-danger" />Overdue <strong>6%</strong></span></div>
          <div className="department-list">
            {[
              { department: "Nursing", people: 384, value: 88, tone: "green" as const },
              { department: "Critical Care", people: 162, value: 79, tone: "blue" as const },
              { department: "Biomedical", people: 94, value: 68, tone: "amber" as const },
              { department: "Administration", people: 221, value: 92, tone: "green" as const },
            ].map((item) => <div className="department-row" key={item.department}><span className="department-name">{item.department}<small>{item.people} people</small></span><ProgressLine value={item.value} tone={item.tone} /><strong className="department-rate">{item.value}%</strong></div>)}
          </div>
        </section>
        <section className="surface-panel attention-panel">
          <div className="panel-heading"><div><h2 className="panel-title">Needs attention</h2><p className="panel-subtitle">Items to review this week</p></div><span className="attention-count">4</span></div>
          <div className="attention-list">
            <button className="attention-item" onClick={() => navigateTo("freshness")}><span className="attention-icon attention-icon-amber"><FileClock size={17} /></span><span className="min-w-0 flex-1"><strong>Hospital Fire Safety</strong><small>Content review due in 4 days</small></span><ChevronRight size={15} className="text-muted-foreground" /></button>
            <button className="attention-item" onClick={() => navigateTo("assignments")}><span className="attention-icon attention-icon-red"><Clock3 size={17} /></span><span className="min-w-0 flex-1"><strong>12 overdue assignments</strong><small>Across 4 departments</small></span><ChevronRight size={15} className="text-muted-foreground" /></button>
            <button className="attention-item" onClick={() => navigateTo("review")}><span className="attention-icon attention-icon-blue"><UserRoundCheck size={17} /></span><span className="min-w-0 flex-1"><strong>3 trainings to review</strong><small>Oldest submission · 2 days</small></span><ChevronRight size={15} className="text-muted-foreground" /></button>
            <button className="attention-item" onClick={() => navigateTo("enquiries")}><span className="attention-icon attention-icon-teal"><BriefcaseBusiness size={17} /></span><span className="min-w-0 flex-1"><strong>2 new enquiries</strong><small>One needs a proposal</small></span><ChevronRight size={15} className="text-muted-foreground" /></button>
          </div>
          <Button variant="outline" className="mt-4 w-full" onClick={() => navigateTo("compliance")}>Open action centre</Button>
        </section>
      </div>
      <div className="dashboard-grid mt-5">
        <section className="surface-panel dashboard-main-panel">
          <div className="panel-heading"><div><h2 className="panel-title">Assignment deadlines</h2><p className="panel-subtitle">Upcoming and overdue employee training</p></div><Button variant="ghost" size="sm" onClick={() => navigateTo("assignments")}>All assignments <ArrowRight size={14} /></Button></div>
          <AssignmentTable assignments={assignments.filter((assignment) => assignment.employee.toLowerCase().includes(query.toLowerCase())).slice(0, 4)} compact />
        </section>
        <section className="surface-panel activity-panel">
          <div className="panel-heading"><div><h2 className="panel-title">Recent activity</h2><p className="panel-subtitle">Across your workspace</p></div><Button variant="ghost" size="icon" aria-label="More activity"><MoreHorizontal size={18} /></Button></div>
          <div className="activity-list">
            {activityFeed.map((item) => <div className="activity-item" key={`${item.name}-${item.action}`}><div className={`activity-avatar activity-${item.tone}`}>{item.initials}</div><div className="min-w-0 flex-1"><div className="text-xs leading-relaxed"><strong>{item.name}</strong> {item.action}</div><div className="mt-1 text-[11px] text-muted-foreground">{item.time}</div></div></div>)}
          </div>
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => navigateTo("audit")}>View audit log <ArrowRight size={14} /></Button>
        </section>
      </div>
    </>
  );
}

function AssignmentTable({ assignments, compact = false }: { assignments: Assignment[]; compact?: boolean }) {
  if (assignments.length === 0) return <EmptyState title="No matching assignments" detail="Try another search or add an assignment." />;
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr><th>EMPLOYEE</th><th>TRAINING</th><th>DUE DATE</th><th>PROGRESS</th><th>STATUS</th>{!compact && <th>DEPARTMENT</th>}</tr></thead>
        <tbody>
          {assignments.map((assignment) => <tr key={assignment.id}>
            <td><div className="employee-cell"><span className="employee-initials">{assignment.initials}</span><span><strong>{assignment.employee}</strong><small>{assignment.id}</small></span></div></td>
            <td className="cell-course">{assignment.course}</td>
            <td className="cell-date">{assignment.due}</td>
            <td><div className="table-progress"><ProgressLine value={assignment.progress} tone={assignment.progress === 100 ? "green" : assignment.status === "Overdue" ? "amber" : "blue"} /><small>{assignment.progress}%</small></div></td>
            <td><StatusBadge>{assignment.status}</StatusBadge></td>
            {!compact && <td className="cell-muted">{assignment.department}</td>}
          </tr>)}
        </tbody>
      </table>
    </div>
  );
}

function renderCatalogue({
  courses,
  domainFilter,
  setDomainFilter,
  role,
  openCourse,
  updateCourse,
  openAssignment,
}: {
  courses: Course[];
  domainFilter: string;
  setDomainFilter: (domain: string) => void;
  role: PrototypeRole;
  openCourse: () => void;
  updateCourse: (id: string, updates: Partial<Course>, message: string) => void;
  openAssignment: (title: string) => void;
}) {
  return (
    <>
      <SectionTitle eyebrow="SHARED LEARNING LIBRARY" title="Training catalogue" description="Published training is versioned and reusable across institutions. Local SOPs stay separate from the shared master." action={<>{role === "SaaS Platform Admin" && <Button onClick={openCourse}><Plus size={15} /> Create training</Button>}</>} />
      <div className="catalogue-summary-row"><span><strong>{courses.filter((course) => course.status === "Published").length}</strong> published courses</span><span><strong>3</strong> domains</span><span><strong>80%</strong> default quiz pass score</span><div className="ml-auto w-full sm:max-w-52"><Select value={domainFilter} onValueChange={setDomainFilter}><SelectTrigger><SelectValue placeholder="Filter domain" /></SelectTrigger><SelectContent><SelectItem value="all">All domains</SelectItem><SelectItem value="Healthcare">Healthcare</SelectItem><SelectItem value="Transportation">Transportation</SelectItem><SelectItem value="Enterprise">Enterprise</SelectItem></SelectContent></Select></div></div>
      <section className="surface-panel mt-4 overflow-hidden"><div className="panel-heading border-b border-border"><div><h2 className="panel-title">All training</h2><p className="panel-subtitle">{courses.length} courses · reviewed content only is published</p></div><Button variant="outline" size="sm"><Download size={14} /> Export</Button></div>
        <div className="table-scroll"><table className="data-table catalogue-table"><thead><tr><th>TRAINING</th><th>DOMAIN</th><th>AUDIENCE</th><th>DURATION</th><th>VERSION</th><th>FRESHNESS</th><th>STATUS</th><th /></tr></thead><tbody>
          {courses.map((course) => <tr key={course.id}><td><div className="course-title-cell"><span className="course-icon"><BookOpen size={16} /></span><span><strong>{course.title}</strong><small>{course.category} · {course.modules} modules · quiz {course.passingScore}%</small></span></div></td><td><span className="domain-pill">{course.domain}</span></td><td className="cell-muted">{course.audience}</td><td className="cell-muted">{course.duration}</td><td className="cell-version">{course.version}</td><td><StatusBadge>{course.freshness}</StatusBadge></td><td><StatusBadge>{course.status}</StatusBadge></td><td><div className="flex gap-1">{role === "Institution Domain Admin" && course.status === "Published" && <Button variant="outline" size="sm" onClick={() => openAssignment(course.title)}>Request</Button>}{role === "SaaS Platform Admin" && course.status === "Approved" && <Button size="sm" onClick={() => updateCourse(course.id, { status: "Published", version: "v1.0" }, `${course.title} published as v1.0.`)}>Publish</Button>}{role === "SaaS Platform Admin" && course.status === "Published" && <Button variant="ghost" size="icon" aria-label={`Mark ${course.title} stale`} onClick={() => updateCourse(course.id, { freshness: "Stale" }, `${course.title} marked stale. Affected institutions remain visible.`)}><MoreHorizontal size={17} /></Button>}</div></td></tr>)}
        </tbody></table>{courses.length === 0 && <EmptyState title="No courses found" detail="Change the domain filter or search terms." />}</div>
      </section>
    </>
  );
}

function renderContentFactory({
  courses,
  role,
  openCourse,
  updateCourse,
}: {
  courses: Course[];
  role: PrototypeRole;
  openCourse: () => void;
  updateCourse: (id: string, updates: Partial<Course>, message: string) => void;
}) {
  const counts = [
    { label: "Drafts", value: courses.filter((course) => course.status === "Draft").length, icon: FileText, color: "blue" },
    { label: "In review", value: courses.filter((course) => course.status === "In review").length, icon: UserRoundCheck, color: "amber" },
    { label: "Approved", value: courses.filter((course) => course.status === "Approved").length, icon: CheckCircle2, color: "green" },
    { label: "Published", value: courses.filter((course) => course.status === "Published").length, icon: BookOpen, color: "teal" },
  ];
  return (
    <>
      <SectionTitle eyebrow="TRAINING CONTENT FACTORY" title="Create once. Keep current." description="Build reusable training, route it through review, then publish a controlled version to the central catalogue." action={<Button onClick={openCourse}><Sparkles size={15} /> New training</Button>} />
      <div className="workflow-strip"><div className="workflow-step workflow-step-active"><span>01</span><strong>Draft</strong></div><ArrowRight size={15} /><div className="workflow-step"><span>02</span><strong>Review</strong></div><ArrowRight size={15} /><div className="workflow-step"><span>03</span><strong>Approval</strong></div><ArrowRight size={15} /><div className="workflow-step"><span>04</span><strong>Publish</strong></div><span className="ml-auto text-xs text-muted-foreground">Approval does not publish automatically</span></div>
      <div className="pipeline-metrics">{counts.map(({ label, value, icon: Icon, color }) => <div className="pipeline-metric" key={label}><div className={`metric-icon metric-icon-${color}`}><Icon size={17} /></div><div><div className="font-display text-xl font-semibold">{value}</div><div className="text-xs text-muted-foreground">{label}</div></div></div>)}</div>
      <section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Content pipeline</h2><p className="panel-subtitle">Drafts stay private until approved and separately published.</p></div><Button variant="outline" size="sm" onClick={openCourse}><Plus size={14} /> Create draft</Button></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>TRAINING</th><th>OWNER</th><th>UPDATED</th><th>VERSION</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
          {courses.filter((course) => course.status !== "Published").map((course) => <tr key={course.id}><td><div className="course-title-cell"><span className="course-icon"><BookOpen size={16} /></span><span><strong>{course.title}</strong><small>{course.domain} · {course.category}</small></span></div></td><td className="cell-muted">{course.status === "In review" ? "Jordan Lee" : "You"}</td><td className="cell-muted">Today</td><td className="cell-version">{course.version}</td><td><StatusBadge>{course.status}</StatusBadge></td><td>{role === "Training Content Writer" && course.status === "Draft" && <Button size="sm" variant="outline" onClick={() => updateCourse(course.id, { status: "In review" }, `${course.title} submitted to the review queue.`)}>Submit for review</Button>}{role === "Training Content Reviewer" && course.status === "In review" && <Button size="sm" onClick={() => updateCourse(course.id, { status: "Approved" }, `${course.title} approved. A platform admin must publish it.`)}>Approve</Button>}{role === "SaaS Platform Admin" && course.status === "Approved" && <Button size="sm" onClick={() => updateCourse(course.id, { status: "Published", version: "v1.0" }, `${course.title} published to the catalogue.`)}>Publish</Button>}{role === "Training Content Writer" && course.status === "Requires update" && <Button size="sm" variant="outline" onClick={() => updateCourse(course.id, { status: "In review" }, `${course.title} resubmitted for review.`)}>Resubmit</Button>}</td></tr>)}
        </tbody></table></div>
      </section>
      <section className="factory-note mt-5"><div className="factory-note-icon"><Sparkles size={17} /></div><div><strong>AI generation is simulated</strong><p>Choose a domain and topic in a new draft. The prototype keeps generated content in draft until it passes review and an authorized admin publishes it.</p></div><Button variant="outline" size="sm" onClick={openCourse}>Start a draft <ArrowRight size={14} /></Button></section>
    </>
  );
}

function renderReviewQueue({
  courses,
  reviewNote,
  setReviewNote,
  updateCourse,
}: {
  courses: Course[];
  reviewNote: string;
  setReviewNote: (value: string) => void;
  updateCourse: (id: string, updates: Partial<Course>, message: string) => void;
}) {
  const reviewCourses = courses.filter((course) => course.status === "In review" || course.status === "Requires update");
  return (
    <>
      <SectionTitle eyebrow="CONTENT QUALITY" title="Review queue" description="Check lessons, quiz answer keys, source references, and freshness before approval." action={<Button variant="outline"><FileClock size={15} /> Review guidance</Button>} />
      <div className="review-summary"><div><div className="text-2xl font-semibold">{reviewCourses.length}</div><div className="text-xs text-muted-foreground">Awaiting review</div></div><div className="review-summary-divider" /><div><div className="text-2xl font-semibold">2 days</div><div className="text-xs text-muted-foreground">Oldest submission</div></div><div className="review-summary-divider" /><div><div className="text-2xl font-semibold">80%</div><div className="text-xs text-muted-foreground">Required quiz pass score</div></div></div>
      <div className="review-card-list">{reviewCourses.map((course) => <article className="surface-panel review-card" key={course.id}><div className="review-card-top"><div className="course-icon course-icon-large"><BookOpen size={19} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="panel-title">{course.title}</h2><StatusBadge>{course.status}</StatusBadge></div><div className="mt-1 text-xs text-muted-foreground">{course.domain} · {course.category} · {course.duration} · {course.modules} modules</div></div><Button variant="ghost" size="icon" aria-label="More review options"><MoreHorizontal size={18} /></Button></div>
        <div className="review-checks"><span><CheckCircle2 size={15} /> Learning objectives</span><span><CheckCircle2 size={15} /> 5 quiz questions</span><span><AlertCircle size={15} /> Source references</span><span><CheckCircle2 size={15} /> Validity defined</span></div>
        <Field label="Reviewer note"><Input value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} placeholder="Add an internal review comment…" /></Field>
        <div className="review-card-footer"><div className="text-xs text-muted-foreground">Submitted by Jordan Lee · 12 Jan 2027</div><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => updateCourse(course.id, { status: "Requires update" }, `${course.title} returned to the writer for rework${reviewNote ? `: ${reviewNote}` : "."}`)}>Request rework</Button><Button size="sm" onClick={() => updateCourse(course.id, { status: "Approved" }, `${course.title} approved. Publication remains a separate admin action.`)}><Check size={14} /> Approve</Button></div></div>
      </article>)}{reviewCourses.length === 0 && <div className="surface-panel"><EmptyState title="Queue is clear" detail="New writer submissions will appear here." /></div>}</div>
    </>
  );
}

function renderLifecycle({ courses, updateCourse }: { courses: Course[]; updateCourse: (id: string, updates: Partial<Course>, message: string) => void }) {
  const published = courses.filter((course) => course.status === "Published");
  const due = published.filter((course) => course.freshness === "Due soon").length;
  const stale = published.filter((course) => course.freshness === "Stale").length;
  return (
    <>
      <SectionTitle eyebrow="CONTENT LIFECYCLE" title="Keep training current" description="Track version ownership, review dates, expiry, and institutions using each published course." action={<Button variant="outline"><History size={15} /> Lifecycle history</Button>} />
      <div className="metric-grid lifecycle-metrics"><Metric label="Published trainings" value={String(published.length)} detail="Across all active domains" icon={BookOpen} /><Metric label="Expiring soon" value={String(due)} detail="Within 30 days" icon={CalendarDays} tone="amber" /><Metric label="Stale content" value={String(stale)} detail="Needs owner review" icon={AlertCircle} tone="coral" /><Metric label="Under review" value={String(courses.filter((course) => course.status === "In review").length)} detail="Freshness checks open" icon={FileClock} tone="green" /></div>
      <section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Published content status</h2><p className="panel-subtitle">Historical certificates stay linked to their original course version.</p></div><Button variant="outline" size="sm"><Download size={14} /> Export lifecycle</Button></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>TRAINING</th><th>VERSION</th><th>CONTENT OWNER</th><th>EXPIRES</th><th>INSTITUTIONS</th><th>FRESHNESS</th><th /></tr></thead><tbody>{published.map((course) => <tr key={course.id}><td><div className="course-title-cell"><span className="course-icon"><BookOpen size={16} /></span><span><strong>{course.title}</strong><small>{course.domain} · reviewed 12 Jan 2027</small></span></div></td><td className="cell-version">{course.version}</td><td className="cell-muted">Jordan Lee</td><td className="cell-date">{course.expires}</td><td className="cell-muted">{course.usedBy}</td><td><StatusBadge>{course.freshness}</StatusBadge></td><td><Button variant="outline" size="sm" onClick={() => updateCourse(course.id, { freshness: course.freshness === "Stale" ? "Current" : "Stale" }, `${course.title} freshness updated. Affected institutions and learners remain visible.`)}>{course.freshness === "Stale" ? "Mark current" : "Mark stale"}</Button></td></tr>)}</tbody></table></div>
      </section>
      <div className="inline-note mt-4"><ShieldCheck size={16} /> Lifecycle changes are recorded; a published edit creates a new version instead of replacing history.</div>
    </>
  );
}

function renderEnquiries({
  enquiries,
  openRegistration,
  setEnquiries,
  setNotice,
}: {
  enquiries: typeof initialEnquiries;
  openRegistration: () => void;
  setEnquiries: React.Dispatch<React.SetStateAction<typeof initialEnquiries>>;
  setNotice: (notice: string) => void;
}) {
  return (
    <>
      <SectionTitle eyebrow="INSTITUTION ONBOARDING" title="Enquiries & proposals" description="Free registration starts a conversation; review requirements, prepare a proposal, then track signing and payment." action={<Button onClick={openRegistration}><Plus size={15} /> New enquiry</Button>} />
      <div className="enquiry-pipeline"><div><span>New</span><strong>{enquiries.filter((item) => item.status === "New").length + 2}</strong></div><ArrowRight size={14} /><div><span>Under review</span><strong>3</strong></div><ArrowRight size={14} /><div><span>Proposal</span><strong>2</strong></div><ArrowRight size={14} /><div><span>Negotiation</span><strong>1</strong></div><ArrowRight size={14} /><div><span>Activated</span><strong>14</strong></div></div>
      <section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Institution enquiries</h2><p className="panel-subtitle">Internal notes are separate from institution-visible updates.</p></div><Button variant="outline" size="sm"><Download size={14} /> Export</Button></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>INSTITUTION</th><th>CONTACT</th><th>TRAINING NEEDS</th><th>EMPLOYEES</th><th>STATUS</th><th>UPDATED</th><th>ACTION</th></tr></thead><tbody>{enquiries.map((item) => <tr key={item.id}><td><div className="institution-cell"><span className="institution-mark"><HeartPulse size={15} /></span><span><strong>{item.institution}</strong><small>{item.id} · {item.domain}</small></span></div></td><td className="cell-muted">{item.contact}</td><td className="cell-course">{item.courses}</td><td className="cell-muted">{item.employees.toLocaleString()}</td><td><StatusBadge>{item.status}</StatusBadge></td><td className="cell-muted">{item.updated}</td><td><Button variant="outline" size="sm" onClick={() => { setEnquiries((current) => current.map((enquiry) => enquiry.id === item.id ? { ...enquiry, status: "Proposal preparation", updated: "Just now" } : enquiry)); setNotice(`Requirements reviewed for ${item.institution}. Add proposal details in the commercial workflow.`); }}>Review</Button></td></tr>)}</tbody></table></div>
      </section>
      <div className="inline-note mt-4"><FileText size={16} /> Proposal pricing stays configurable. Training access activates only after both contract signing and payment confirmation.</div>
    </>
  );
}

function renderInstitutions({
  contractSigned,
  paymentConfirmed,
  accessActive,
  setContractSigned,
  setPaymentConfirmed,
  setAccessActive,
  setNotice,
}: {
  contractSigned: boolean;
  paymentConfirmed: boolean;
  accessActive: boolean;
  setContractSigned: (value: boolean) => void;
  setPaymentConfirmed: (value: boolean) => void;
  setAccessActive: (value: boolean) => void;
  setNotice: (notice: string) => void;
}) {
  const canActivate = canActivateTrainingAccess(contractSigned, paymentConfirmed);
  return (
    <>
      <SectionTitle eyebrow="TENANT MANAGEMENT" title="Institutions" description="Manage organizations, contract status, employee capacity, and course access." action={<Button variant="outline"><Download size={14} /> Export institutions</Button>} />
      <div className="institution-highlight"><div className="institution-highlight-mark"><HeartPulse size={24} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-base font-semibold">Greenfield Multispeciality Hospital</h2><StatusBadge>{accessActive ? "Access activated" : "Awaiting activation"}</StatusBadge></div><p className="mt-1 text-sm text-muted-foreground">Healthcare · Bengaluru, India · 4 sites · 420 employee capacity</p></div><Button variant="outline" size="sm">View institution</Button></div>
      <div className="institution-tabs"><button className="institution-tab institution-tab-active">Overview</button><button className="institution-tab">Training access</button><button className="institution-tab">Contracts</button><button className="institution-tab">Activity</button></div>
      <div className="institution-detail-grid"><section className="surface-panel"><div className="panel-heading"><div><h2 className="panel-title">Access activation</h2><p className="panel-subtitle">Training access requires both completed gates.</p></div><StatusBadge>{accessActive ? "Active" : "Pending"}</StatusBadge></div><div className="activation-steps"><div className={`activation-step ${contractSigned ? "activation-step-done" : ""}`}><span className="activation-check">{contractSigned ? <Check size={14} /> : "1"}</span><div><strong>Contract signed</strong><small>Both parties have signed the agreement.</small></div><Button size="sm" variant={contractSigned ? "outline" : "secondary"} onClick={() => { setContractSigned(true); setNotice("Contract signed in the prototype."); }}>{contractSigned ? "Signed" : "Mark signed"}</Button></div><div className={`activation-step ${paymentConfirmed ? "activation-step-done" : ""}`}><span className="activation-check">{paymentConfirmed ? <Check size={14} /> : "2"}</span><div><strong>Payment confirmed</strong><small>Payment confirmation is recorded against the contract.</small></div><Button size="sm" variant={paymentConfirmed ? "outline" : "secondary"} disabled={!contractSigned} onClick={() => { setPaymentConfirmed(true); setNotice("Payment confirmed in the prototype."); }}>{paymentConfirmed ? "Confirmed" : "Confirm payment"}</Button></div><div className={`activation-step ${accessActive ? "activation-step-done" : ""}`}><span className="activation-check">{accessActive ? <Check size={14} /> : "3"}</span><div><strong>Training access</strong><small>Courses become available after both gates pass.</small></div><Button size="sm" disabled={!canActivate || accessActive} onClick={() => { if (canActivate) { setAccessActive(true); setNotice("Greenfield Hospital training access is now active in the prototype."); } }}>Activate access</Button></div></div></section>
        <section className="surface-panel"><div className="panel-heading"><div><h2 className="panel-title">Institution summary</h2><p className="panel-subtitle">Contract and usage snapshot</p></div><Button variant="ghost" size="icon" aria-label="More institution actions"><MoreHorizontal size={18} /></Button></div><div className="detail-list"><div><span>Employee capacity</span><strong>420</strong></div><div><span>Sites</span><strong>4</strong></div><div><span>Courses requested</span><strong>8</strong></div><div><span>Contract duration</span><strong>12 months</strong></div><div><span>Pricing model</span><strong>Configurable proposal</strong></div><div><span>Subscription status</span><StatusBadge>{accessActive ? "Active" : "Pending"}</StatusBadge></div></div></section></div>
      <section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Institutions using DomainTrain</h2><p className="panel-subtitle">Sample organizations across domains</p></div><Button variant="outline" size="sm"><Plus size={14} /> Add institution</Button></div><div className="institution-list">{institutionNames.map((name, index) => <div className="institution-list-row" key={name}><span className="institution-mark"><HeartPulse size={15} /></span><strong>{name}</strong><span className="domain-pill">{index === 4 ? "Transportation" : index === 3 ? "Transportation" : "Healthcare"}</span><span className="ml-auto text-xs text-muted-foreground">{[420, 86, 210, 124, 315][index] ?? 0} employees</span><StatusBadge>{index === 0 && accessActive ? "Active" : index === 0 ? "Pending" : "Active"}</StatusBadge></div>)}</div></section>
    </>
  );
}

function renderPeople({ openAssignment }: { openAssignment: () => void }) {
  const people: [string, string, string, string, string, string][] = [
    ["PN", "Dr. Priya Nair", "Critical Care", "Senior Nurse", "5 of 6", "Active"],
    ["DT", "Daniel Thomas", "Nursing", "Staff Nurse", "3 of 5", "Active"],
    ["AR", "Aisha Rahman", "Nursing", "Nurse Educator", "6 of 6", "Active"],
    ["MJ", "Martin Joseph", "Biomedical", "Biomedical Engineer", "2 of 4", "Active"],
    ["NK", "Nina Kapoor", "Administration", "Operations Lead", "4 of 5", "Active"],
  ];
  return <><SectionTitle eyebrow="GREENFIELD MULTISPECIALITY HOSPITAL" title="People & departments" description="Manage employees, roles, and department-level training assignments." action={<><Button variant="outline"><Users size={15} /> Bulk upload</Button><Button onClick={openAssignment}><Plus size={15} /> Invite employee</Button></>} /><div className="metric-grid"><Metric label="Total employees" value="1,248" detail="Across 8 departments" icon={Users} /><Metric label="Active employees" value="1,211" detail="97% of workforce" icon={UserRoundCheck} tone="green" /><Metric label="Departments" value="8" detail="3 sites with learners" icon={BriefcaseBusiness} tone="amber" /><Metric label="Training assigned" value="3,482" detail="Across active employees" icon={ClipboardCheck} tone="coral" /></div><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Employee directory</h2><p className="panel-subtitle">Search is available in the workspace toolbar.</p></div><Button variant="outline" size="sm"><Download size={14} /> Export list</Button></div><div className="table-scroll"><table className="data-table"><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>JOB ROLE</th><th>TRAINING</th><th>STATUS</th><th /></tr></thead><tbody>{people.map(([initials, name, department, job, training, status]) => <tr key={name}><td><div className="employee-cell"><span className="employee-initials">{initials}</span><span><strong>{name}</strong><small>{name.split(" ").join(".").toLowerCase()}@greenfield.health</small></span></div></td><td className="cell-muted">{department}</td><td className="cell-muted">{job}</td><td className="cell-muted">{training} complete</td><td><StatusBadge>{status}</StatusBadge></td><td><Button variant="ghost" size="icon" aria-label={`More actions for ${name}`}><MoreHorizontal size={17} /></Button></td></tr>)}</tbody></table></div></section></>;
}

function renderAssignments({
  assignments,
  openAssignment,
  sendReminder,
  updateAssignments,
  startLearning,
}: {
  assignments: Assignment[];
  openAssignment: () => void;
  sendReminder: () => void;
  updateAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  startLearning: (assignment: Assignment) => void;
}) {
  return <><SectionTitle eyebrow="DEADLINES & COMPLETION" title="Training assignments" description="Each assignment has its own due date, progress, quiz attempts, and reminder history." action={<><Button variant="outline" onClick={sendReminder}><Send size={14} /> Send reminder</Button><Button onClick={openAssignment}><Plus size={15} /> Assign training</Button></>} /><div className="assignment-summary"><span><strong>{assignments.length}</strong> assignments</span><span><strong>{assignments.filter((a) => a.status === "In progress").length}</strong> in progress</span><span><strong>{assignments.filter((a) => a.status === "Not started").length}</strong> not started</span><span className="text-status-danger"><strong>{assignments.filter((a) => a.status === "Overdue").length}</strong> overdue</span><span><CalendarDays size={15} /> Default window: 42 days</span></div><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Employee assignments</h2><p className="panel-subtitle">Deadline changes should include a reason and are added to the audit trail.</p></div><Button variant="outline" size="sm"><Download size={14} /> Export deadlines</Button></div><AssignmentTable assignments={assignments} /></section><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Quick actions</h2><p className="panel-subtitle">Extend a deadline or open the learner’s training.</p></div></div><div className="quick-action-list">{assignments.slice(0, 3).map((assignment) => <div className="quick-action-row" key={assignment.id}><div className="min-w-0 flex-1"><strong>{assignment.employee}</strong><small>{assignment.course} · due {assignment.due}</small></div><Button variant="outline" size="sm" onClick={() => { updateAssignments((current) => current.map((item) => item.id === assignment.id ? { ...item, due: "08 Mar 2027" } : item)); }}>Extend deadline</Button><Button variant="ghost" size="sm" onClick={() => startLearning(assignment)}>Open</Button></div>)}</div></section></>;
}

function renderCompliance({ assignments, completionRate, sendReminder }: { assignments: Assignment[]; completionRate: number; sendReminder: () => void }) {
  const overdueAssignments = assignments.filter((assignment) => assignment.status === "Overdue");
  return <><SectionTitle eyebrow="COMPLETION & COMPLIANCE" title="A clear view of workforce readiness" description="Monitor department progress, identify high-risk overdue training, and follow up before certificates expire." action={<Button variant="outline"><Download size={14} /> Download report</Button>} /><div className="metric-grid"><Metric label="Overall completion" value={`${completionRate || 76}%`} detail="+8.2% over prior period" icon={Gauge} tone="green" trend="8.2%" /><Metric label="On-time completion" value="91%" detail="Across completed assignments" icon={CheckCircle2} trend="3.4%" /><Metric label="Overdue training" value={String(overdueAssignments.length || 12)} detail="12 assignments past deadline" icon={Clock3} tone="coral" /><Metric label="Due in 7 days" value="24" detail="Across 5 departments" icon={CalendarDays} tone="amber" /></div><div className="dashboard-grid mt-5"><section className="surface-panel dashboard-main-panel"><div className="panel-heading"><div><h2 className="panel-title">Department compliance</h2><p className="panel-subtitle">Completion rate across active employees</p></div><Select defaultValue="all"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All departments</SelectItem><SelectItem value="nursing">Nursing</SelectItem><SelectItem value="critical">Critical Care</SelectItem></SelectContent></Select></div><div className="compliance-departments">{[{name:"Nursing",num:384,value:88},{name:"Administration",num:221,value:92},{name:"Critical Care",num:162,value:79},{name:"Biomedical",num:94,value:68},{name:"Emergency",num:138,value:84}].map((department)=> <div className="compliance-department" key={department.name}><div className="flex items-center justify-between"><span className="font-medium">{department.name}</span><span className="text-xs text-muted-foreground">{department.num} employees · {department.value}%</span></div><ProgressLine value={department.value} tone={department.value >= 85 ? "green" : department.value < 75 ? "amber" : "blue"} /></div>)}</div></section><section className="surface-panel"><div className="panel-heading"><div><h2 className="panel-title">Overdue follow-up</h2><p className="panel-subtitle">Employee and department view</p></div><span className="attention-count">{overdueAssignments.length || 12}</span></div><div className="attention-list">{(overdueAssignments.length ? overdueAssignments : assignments.slice(0, 3)).map((item)=> <div className="overdue-person" key={item.id}><span className="employee-initials">{item.initials}</span><span className="min-w-0 flex-1"><strong>{item.employee}</strong><small>{item.department} · {item.course}</small></span><StatusBadge>{item.status === "Overdue" ? "Overdue" : "Follow up"}</StatusBadge></div>)}</div><Button className="mt-4 w-full" variant="outline" onClick={sendReminder}><Send size={14} /> Send reminder</Button></section></div></>;
}

function renderLearnerView({
  assignments,
  query,
  startLearning,
  openCertificates,
}: {
  assignments: Assignment[];
  query: string;
  startLearning: (assignment: Assignment) => void;
  openCertificates: () => void;
}) {
  const activeAssignments = assignments.filter((assignment) => assignment.status !== "Completed" && `${assignment.course} ${assignment.employee}`.toLowerCase().includes(query.toLowerCase()));
  const completed = assignments.filter((assignment) => assignment.status === "Completed");
  const userName = "Priya";
  return <><SectionTitle eyebrow="MY LEARNING" title={`Welcome back, ${userName}`} description="Keep your essential training current and stay on track with upcoming deadlines." action={<Button variant="outline" onClick={openCertificates}><FileCheck2 size={15} /> My certificates</Button>} /><div className="learner-welcome"><div className="learner-welcome-copy"><div className="learner-overline">YOUR LEARNING PLAN</div><h2>Small steps. Safer care.</h2><p>Two assigned trainings are coming up. Your next due date is 21 February.</p><Button variant="secondary" onClick={() => activeAssignments[0] && startLearning(activeAssignments[0])}>Continue learning <ArrowRight size={15} /></Button></div><div className="learner-welcome-stat"><div className="learner-ring"><span>68<small>%</small></span></div><span>Monthly progress</span></div></div><div className="learner-stat-row"><div><span>Assigned</span><strong>{activeAssignments.length}</strong></div><div><span>Due soon</span><strong>2</strong></div><div><span>Overdue</span><strong className="text-status-danger">{assignments.filter((item)=>item.status === "Overdue").length}</strong></div><div><span>Completed</span><strong>{completed.length}</strong></div></div><div className="learner-section-heading"><div><h2 className="panel-title">Your assigned training</h2><p className="panel-subtitle">Mandatory courses and their deadlines</p></div><Button variant="ghost" size="sm" onClick={openCertificates}>Certificate history <ArrowRight size={14} /></Button></div><div className="learner-course-list">{activeAssignments.map((assignment, index) => <article className="learner-course" key={assignment.id}><div className={`learner-course-symbol learner-symbol-${index % 3}`}><BookOpen size={20} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3>{assignment.course}</h3><StatusBadge>{assignment.status}</StatusBadge></div><p>{index === 0 ? "Essential practices to protect patients, visitors, and healthcare teams." : "Core safety protocols and real-world workplace scenarios."}</p><div className="learner-course-meta"><span><Clock3 size={13} /> {index === 0 ? "45 min" : "30 min"}</span><span><CalendarDays size={13} /> Due {assignment.due}</span><span>{assignment.progress}% complete</span></div><div className="mt-3 max-w-md"><ProgressLine value={assignment.progress} tone={assignment.progress > 0 ? "blue" : "amber"} /></div></div><Button variant={assignment.progress > 0 ? "default" : "outline"} className="self-center" onClick={() => startLearning(assignment)}>{assignment.progress > 0 ? "Continue" : "Start training"}<ArrowRight size={14} /></Button></article>)}</div>{activeAssignments.length === 0 && <div className="surface-panel"><EmptyState title="All caught up" detail="No assigned training matches this search." /></div>}{completed.length > 0 && <section className="completed-strip"><div className="completed-strip-icon"><CheckCircle2 size={18} /></div><div className="min-w-0 flex-1"><strong>{completed.length} training completed</strong><p>Your learning history and certificates are up to date.</p></div><Button variant="ghost" size="sm" onClick={openCertificates}>View certificates <ArrowRight size={14} /></Button></section>}</>;
}

function renderCertificates({ assignments, createdCertificates }: { assignments: Assignment[]; createdCertificates: string[] }) {
  const completed = assignments.filter((assignment) => assignment.status === "Completed" || createdCertificates.includes(assignment.id));
  return <><SectionTitle eyebrow="CREDENTIALS" title="Certificates" description="Each certificate stays linked to the employee, course version, score, and validity period." action={<Button variant="outline"><Download size={14} /> Download all</Button>} /><div className="certificate-summary"><div><span className="certificate-summary-icon"><FileCheck2 size={18} /></span><div><strong>{completed.length + 18}</strong><small>Valid certificates</small></div></div><div><span className="certificate-summary-icon certificate-summary-warning"><Clock3 size={18} /></span><div><strong>18</strong><small>Expiring in 30 days</small></div></div><div><span className="certificate-summary-icon"><History size={18} /></span><div><strong>124</strong><small>Historical records</small></div></div></div><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Recent certificates</h2><p className="panel-subtitle">Version-specific credentials and renewal status</p></div><Button variant="outline" size="sm"><Download size={14} /> Export</Button></div><div className="table-scroll"><table className="data-table"><thead><tr><th>EMPLOYEE</th><th>COURSE</th><th>VERSION</th><th>COMPLETED</th><th>SCORE</th><th>CERTIFICATE</th><th>STATUS</th><th /></tr></thead><tbody>{completed.map((assignment,index)=> <tr key={assignment.id}><td><div className="employee-cell"><span className="employee-initials">{assignment.initials}</span><span><strong>{assignment.employee}</strong><small>Greenfield Multispeciality Hospital</small></span></div></td><td className="cell-course">{assignment.course}</td><td className="cell-version">{index === 0 ? "v2.4" : "v3.1"}</td><td className="cell-muted">{assignment.status === "Completed" ? "12 Jan 2027" : "Today"}</td><td className="cell-muted">{assignment.score ?? 88}%</td><td className="cell-version">DT-CERT-2027-{2840 + index}</td><td><StatusBadge>Valid</StatusBadge></td><td><Button variant="ghost" size="icon" aria-label="Download certificate"><Download size={16} /></Button></td></tr>)}</tbody></table></div></section><div className="inline-note mt-4"><ShieldCheck size={16} /> QR verification is represented in the certificate preview. Certificate validity is separate from the assignment deadline.</div></>;
}

function renderHistory({ assignments }: { assignments: Assignment[] }) {
  return <><SectionTitle eyebrow="LEARNER RECORD" title="Learning history" description="Review completed training, assessment attempts, and the course version held on record." action={<Button variant="outline"><Download size={14} /> Download history</Button>} /><section className="surface-panel"><div className="panel-heading"><div><h2 className="panel-title">Training activity</h2><p className="panel-subtitle">Your completion and assessment record</p></div><Select defaultValue="all"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All activity</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="assigned">Assigned</SelectItem></SelectContent></Select></div><div className="history-list">{assignments.map((assignment,index)=><div className="history-row" key={assignment.id}><span className={`history-timeline ${assignment.status === "Completed" ? "history-timeline-done" : ""}`}>{assignment.status === "Completed" ? <Check size={14} /> : <Clock3 size={14} />}</span><div className="min-w-0 flex-1"><strong>{assignment.course}</strong><p>{assignment.status === "Completed" ? `Completed ${assignment.due} · Score ${assignment.score ?? 92}%` : `Assigned ${assignment.assigned} · Due ${assignment.due}`}</p></div><span className="history-version">{index === 0 ? "v2.4" : "v1.8"}</span><StatusBadge>{assignment.status}</StatusBadge></div>)}</div></section></>;
}

function renderReminders({ reminderSent, sendReminder }: { reminderSent: boolean; sendReminder: () => void }) {
  return <><SectionTitle eyebrow="NOTIFICATIONS" title="Reminders & notifications" description="Preview scheduled nudges and keep the reminder policy configurable for administrators." action={<Button onClick={sendReminder}><Send size={14} /> Send manual reminder</Button>} /><div className="reminder-policy"><div className="reminder-policy-heading"><div className="reminder-policy-icon"><Bell size={19} /></div><div><h2 className="panel-title">Default reminder schedule</h2><p className="panel-subtitle">Only incomplete assignments are reminded. Duplicates are skipped.</p></div><Button variant="outline" size="sm"><Settings2 size={14} /> Configure</Button></div><div className="reminder-timeline">{["Assignment created", "14 days before", "7 days before", "3 days before", "1 day before", "Due date", "3 days overdue", "7 days overdue", "14 days overdue"].map((step,index)=><div className="reminder-step" key={step}><span className={`reminder-step-dot ${index >= 6 ? "reminder-step-overdue" : ""}`} /><span>{step}</span></div>)}</div><div className="reminder-channels"><span>Channels</span><Badge variant="outline">Email</Badge><Badge variant="outline">In-app notification</Badge><span className="ml-auto text-xs text-muted-foreground">Stops immediately after passing quiz</span></div></div><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Recent reminder activity</h2><p className="panel-subtitle">Email and in-app delivery status · mock records</p></div><Button variant="outline" size="sm"><Download size={14} /> Export history</Button></div><div className="table-scroll"><table className="data-table"><thead><tr><th>RECIPIENT</th><th>TRAINING</th><th>REMINDER</th><th>SCHEDULED</th><th>CHANNEL</th><th>STATUS</th><th /></tr></thead><tbody>{[{name:"Daniel Thomas",course:"Hospital Fire Safety",event:"Due in 7 days",date:"14 Jan 2027",channel:"Email",status:"Delivered"},{name:"Martin Joseph",course:"Medical Equipment Safety",event:"3 days overdue",date:"13 Jan 2027",channel:"In-app",status:"Delivered"},{name:"Priya Nair",course:"Infection Prevention & Control",event:"Due in 3 days",date:"18 Jan 2027",channel:"Email",status:reminderSent?"Queued":"Scheduled"}].map((item)=><tr key={item.name}><td className="cell-strong">{item.name}</td><td className="cell-course">{item.course}</td><td className="cell-muted">{item.event}</td><td className="cell-date">{item.date}</td><td className="cell-muted">{item.channel}</td><td><StatusBadge>{item.status}</StatusBadge></td><td><Button variant="ghost" size="icon" aria-label={`Preview reminder for ${item.name}`}><FileText size={16} /></Button></td></tr>)}</tbody></table></div></section><div className="email-preview"><div className="email-preview-head"><div><span className="text-xs font-semibold uppercase text-muted-foreground">EMAIL PREVIEW</span><h2 className="mt-1 font-semibold">Training Due in 7 Days</h2></div><Button variant="ghost" size="sm"><ChevronDown size={15} /> Preview template</Button></div><div className="email-preview-body"><p>Hello Daniel,</p><p>You have an assigned training that must be completed within the next 7 days.</p><p><strong>Training:</strong> Hospital Fire Safety<br /><strong>Assigned:</strong> 4 January 2027<br /><strong>Due:</strong> 15 February 2027<br /><strong>Status:</strong> In progress</p><p>Please complete the training and mandatory assessment before the due date.</p><p>Regards,<br />Greenfield Multispeciality Hospital Training Team</p></div></div></>;
}

function renderBilling({
  contractSigned,
  paymentConfirmed,
  accessActive,
  setContractSigned,
  setPaymentConfirmed,
  setAccessActive,
  setNotice,
}: {
  contractSigned: boolean;
  paymentConfirmed: boolean;
  accessActive: boolean;
  setContractSigned: (value: boolean) => void;
  setPaymentConfirmed: (value: boolean) => void;
  setAccessActive: (value: boolean) => void;
  setNotice: (notice: string) => void;
}) {
  const canActivate = canActivateTrainingAccess(contractSigned, paymentConfirmed);
  return <><SectionTitle eyebrow="COMMERCIAL OPERATIONS" title="Billing & contracts" description="Review configurable proposals, contract approvals, payment state, and subscription access." action={<Button variant="outline"><Download size={14} /> Export billing</Button>} /><div className="metric-grid"><Metric label="Monthly revenue" value="$42,850" detail="Across active subscriptions" icon={CreditCard} trend="6.4%" /><Metric label="Outstanding" value="$8,400" detail="3 invoices awaiting payment" icon={Clock3} tone="amber" /><Metric label="Active contracts" value="24" detail="4 renewals in next 60 days" icon={FileCheck2} tone="green" /><Metric label="On hold" value="2" detail="Awaiting approval" icon={AlertCircle} tone="coral" /></div><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Contract activation workflow</h2><p className="panel-subtitle">Greenfield Multispeciality Hospital · proposal DT-P-2027-018</p></div><StatusBadge>{accessActive ? "Access active" : "Payment pending"}</StatusBadge></div><div className="contract-summary-grid"><div><span>Selected courses</span><strong>8 courses</strong></div><div><span>Employee capacity</span><strong>420 employees</strong></div><div><span>Sites</span><strong>4 locations</strong></div><div><span>Contract term</span><strong>12 months</strong></div><div><span>Pricing</span><strong>Configurable proposal</strong></div><div><span>Payment schedule</span><strong>Annual · Net 30</strong></div></div><div className="contract-actions"><div className="contract-step"><span className={`contract-step-icon ${contractSigned ? "contract-step-complete" : ""}`}>{contractSigned ? <Check size={15} /> : "1"}</span><span><strong>Agreement</strong><small>{contractSigned ? "Both parties signed" : "Awaiting both-party signatures"}</small></span><Button variant={contractSigned ? "outline" : "secondary"} size="sm" onClick={() => { setContractSigned(true); setNotice("Mock digital signatures recorded for both parties."); }}>{contractSigned ? "Signed" : "Mock sign"}</Button></div><ChevronRight size={16} className="text-muted-foreground" /><div className="contract-step"><span className={`contract-step-icon ${paymentConfirmed ? "contract-step-complete" : ""}`}>{paymentConfirmed ? <Check size={15} /> : "2"}</span><span><strong>Payment</strong><small>{paymentConfirmed ? "Payment confirmed" : "Awaiting confirmation"}</small></span><Button variant="outline" size="sm" disabled={!contractSigned} onClick={() => { setPaymentConfirmed(true); setNotice("Mock payment recorded against the contract."); }}>{paymentConfirmed ? "Confirmed" : "Confirm"}</Button></div><ChevronRight size={16} className="text-muted-foreground" /><div className="contract-step"><span className={`contract-step-icon ${accessActive ? "contract-step-complete" : ""}`}>{accessActive ? <Check size={15} /> : "3"}</span><span><strong>Access</strong><small>{accessActive ? "Subscription active" : "Locked until signed + paid"}</small></span><Button size="sm" disabled={!canActivate || accessActive} onClick={() => { if (canActivate) { setAccessActive(true); setNotice("Greenfield Hospital training access is active in the prototype."); } }}>Activate</Button></div></div></section><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Recent invoices</h2><p className="panel-subtitle">Sample billing records</p></div><Button variant="outline" size="sm"><Plus size={14} /> Create invoice</Button></div><div className="table-scroll"><table className="data-table"><thead><tr><th>INVOICE</th><th>INSTITUTION</th><th>ISSUED</th><th>DUE DATE</th><th>AMOUNT</th><th>STATUS</th><th /></tr></thead><tbody>{[{id:"INV-2027-041",org:"Greenfield Multispeciality Hospital",issued:"10 Jan 2027",due:"09 Feb 2027",amount:"$4,800",status:"Pending"},{id:"INV-2027-039",org:"Sunrise Nursing Home",issued:"08 Jan 2027",due:"07 Feb 2027",amount:"$1,240",status:"Paid"},{id:"INV-2027-036",org:"City Ambulance Services",issued:"05 Jan 2027",due:"04 Feb 2027",amount:"$2,100",status:"Paid"}].map((row)=><tr key={row.id}><td className="cell-version">{row.id}</td><td className="cell-course">{row.org}</td><td className="cell-muted">{row.issued}</td><td className="cell-date">{row.due}</td><td className="cell-strong">{row.amount}</td><td><StatusBadge>{row.status}</StatusBadge></td><td><Button variant="ghost" size="icon" aria-label={`Download invoice ${row.id}`}><Download size={15} /></Button></td></tr>)}</tbody></table></div></section></>;
}

function renderSupport({ setNotice }: { setNotice: (notice: string) => void }) {
  return <><SectionTitle eyebrow="HELP & RESOLUTION" title="Support desk" description="Track institution requests, assign an owner, and keep resolution notes visible to the right people." action={<Button onClick={() => setNotice("Support ticket DT-SUP-208 was created in the prototype.")}><Plus size={15} /> New support ticket</Button>} /><div className="metric-grid"><Metric label="Open tickets" value="8" detail="2 high priority" icon={LifeBuoy} /><Metric label="Awaiting response" value="3" detail="Oldest · 5 hours" icon={Clock3} tone="amber" /><Metric label="Resolved this week" value="24" detail="Average 4.2 hours" icon={CheckCircle2} tone="green" /><Metric label="Institutions supported" value="28" detail="Across 3 domains" icon={BriefcaseBusiness} tone="coral" /></div><section className="surface-panel mt-5"><div className="panel-heading"><div><h2 className="panel-title">Recent support requests</h2><p className="panel-subtitle">Prioritized by impact and response time</p></div><Select defaultValue="open"><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="open">Open tickets</SelectItem><SelectItem value="all">All tickets</SelectItem><SelectItem value="resolved">Resolved</SelectItem></SelectContent></Select></div><div className="table-scroll"><table className="data-table"><thead><tr><th>TICKET</th><th>INSTITUTION</th><th>ISSUE</th><th>PRIORITY</th><th>ASSIGNED</th><th>CREATED</th><th>STATUS</th><th /></tr></thead><tbody>{[{id:"DT-SUP-207",org:"Greenfield Multispeciality Hospital",issue:"Bulk employee upload help",priority:"High",owner:"Meera K.",date:"Today, 9:14 AM",status:"In progress"},{id:"DT-SUP-204",org:"Sunrise Nursing Home",issue:"Certificate renewal question",priority:"Normal",owner:"Jordan L.",date:"Yesterday",status:"Open"},{id:"DT-SUP-198",org:"City Ambulance Services",issue:"Driver course access",priority:"Normal",owner:"Meera K.",date:"12 Jan 2027",status:"Resolved"}].map((row)=><tr key={row.id}><td className="cell-version">{row.id}</td><td className="cell-course">{row.org}</td><td className="cell-muted">{row.issue}</td><td><StatusBadge>{row.priority}</StatusBadge></td><td className="cell-muted">{row.owner}</td><td className="cell-muted">{row.date}</td><td><StatusBadge>{row.status}</StatusBadge></td><td><Button variant="ghost" size="icon" aria-label={`Open ${row.id}`}><ArrowRight size={15} /></Button></td></tr>)}</tbody></table></div></section><div className="inline-note mt-4"><CircleHelp size={16} /> Internal notes and institution-visible responses are tracked separately.</div></>;
}

function renderAudit() {
  const events = [
    ["MK", "Meera Kapoor", "SaaS Platform Admin", "Published course version 2.4", "Infection Prevention & Control", "Today, 10:28 AM", "Approved", "Published"],
    ["JS", "J. Shah", "Training Content Reviewer", "Approved training content", "Hospital Fire Safety", "Today, 9:46 AM", "In review", "Approved"],
    ["MK", "Meera Kapoor", "SaaS Platform Admin", "Extended assignment deadline", "AS-2819 · Martin Joseph", "Yesterday, 4:18 PM", "30 Dec 2026", "08 Mar 2027"],
    ["PN", "Priya Nair", "Institution Domain Admin", "Assigned mandatory training", "Infection Prevention & Control", "Yesterday, 2:05 PM", "—", "Assigned"],
    ["MK", "Meera Kapoor", "SaaS Platform Admin", "Reviewed institution requirements", "Greenfield Multispeciality Hospital", "12 Jan 2027", "Under review", "Proposal preparation"],
    ["JL", "Jordan Lee", "Training Content Writer", "Submitted content for review", "Medical Equipment Safety", "12 Jan 2027", "Draft", "In review"],
  ];
  return <><SectionTitle eyebrow="ACCOUNTABILITY" title="Audit log" description="A reviewable history of important course, deadline, contract, and learner actions." action={<Button variant="outline"><Download size={14} /> Export audit</Button>} /><div className="audit-filter-row"><Select defaultValue="all"><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All actions</SelectItem><SelectItem value="course">Course actions</SelectItem><SelectItem value="access">Access changes</SelectItem></SelectContent></Select><Select defaultValue="all-actors"><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all-actors">All roles</SelectItem><SelectItem value="admin">Platform Admin</SelectItem><SelectItem value="writer">Content Writer</SelectItem></SelectContent></Select><Input type="date" className="w-44" aria-label="Filter by date" /></div><section className="surface-panel mt-4"><div className="table-scroll"><table className="data-table audit-table"><thead><tr><th>ACTOR</th><th>ACTION</th><th>ENTITY</th><th>TIMESTAMP</th><th>PREVIOUS VALUE</th><th>NEW VALUE</th></tr></thead><tbody>{events.map(([initials,name,role,action,entity,time,previous,next])=><tr key={`${name}-${action}`}><td><div className="employee-cell"><span className="employee-initials">{initials}</span><span><strong>{name}</strong><small>{role}</small></span></div></td><td className="cell-course">{action}</td><td className="cell-muted">{entity}</td><td className="cell-date">{time}</td><td className="cell-muted">{previous}</td><td className="cell-strong">{next}</td></tr>)}</tbody></table></div></section></>;
}