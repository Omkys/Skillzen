import { useState, type FormEvent, type ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, HeartPulse, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { storeRegistrationEnquiry } from "@/lib/domaintrain-registration";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register your institution | DomainTrain" },
      { name: "description", content: "Share your workforce training requirements with DomainTrain and start an institution enquiry." },
      { property: "og:title", content: "Register your institution | DomainTrain" },
      { property: "og:description", content: "Share your workforce training requirements with DomainTrain and start an institution enquiry." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InstitutionRegistration,
});

function InstitutionRegistration() {
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");

  function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const referenceId = `DT-ENQ-${Math.floor(2400 + Math.random() * 600)}`;
    const employeeCount = Number(formData.get("employees") ?? 1);
    setReference(referenceId);
    storeRegistrationEnquiry({
      id: referenceId,
      institution: String(formData.get("institution") ?? "New institution"),
      domain: String(formData.get("domain") ?? "Healthcare"),
      contact: String(formData.get("contact") ?? "Institution contact"),
      courses: String(formData.get("topics") ?? formData.get("categories") ?? "Training requirements to be discussed"),
      employees: Number.isFinite(employeeCount) && employeeCount > 0 ? employeeCount : 1,
      status: "New",
      updated: "Just now",
    });
    setSubmitted(true);
  }

  return (
    <main className="registration-page">
      <header className="registration-header">
        <Link to="/" className="brand-lockup registration-brand"><span className="brand-mark"><ShieldCheck size={20} /></span><span className="brand-name">DomainTrain</span></Link>
        <Link to="/" className="registration-back"><ArrowLeft size={15} /> Return to demo workspace</Link>
      </header>
      <div className="registration-layout">
        <section className="registration-aside">
          <div className="registration-aside-kicker"><span className="registration-kicker-dot" /> INSTITUTION ENQUIRY</div>
          <h1>Train your workforce.<br />Track compliance.<br /><span>Certify competency.</span></h1>
          <p>Tell us what your teams need. We’ll review your requirements and prepare a training proposal suited to your organization.</p>
          <div className="registration-proof"><div className="registration-proof-icon"><HeartPulse size={19} /></div><div><strong>Built for real-world teams</strong><span>Healthcare first. Ready for every domain.</span></div></div>
          <div className="registration-steps"><div><span className="registration-step-check"><Check size={14} /></span><span>Free institution registration</span></div><div><span className="registration-step-check"><Check size={14} /></span><span>Requirements review & proposal</span></div><div><span className="registration-step-check"><Check size={14} /></span><span>Training access after agreement</span></div></div>
          <div className="registration-legal">Prototype registration only · no payment or training access is activated automatically.</div>
        </section>
        <section className="registration-form-panel">
          {submitted ? (
            <div className="registration-success">
              <div className="registration-success-icon"><CheckCircle2 size={26} /></div>
              <div className="registration-kicker">ENQUIRY RECEIVED</div>
              <h2>Thank you for reaching out.</h2>
              <p>Your institution enquiry has been created. A DomainTrain account manager will review the training requirements.</p>
              <div className="reference-box"><span>ENQUIRY REFERENCE</span><strong>{reference}</strong><small>Status · New</small></div>
              <Button asChild className="mt-5"><Link to="/">Back to workspace demo <ArrowRight size={15} /></Link></Button>
            </div>
          ) : (
            <>
              <div className="registration-form-header"><div className="registration-kicker">GET STARTED</div><h2>Institution details</h2><p>No commitment today. Your information begins a training enquiry.</p></div>
              <form className="registration-form" onSubmit={submitRegistration}>
                <div className="registration-form-grid">
                  <RegistrationField label="Institution name"><Input name="institution" required placeholder="Organization name" /></RegistrationField>
                  <RegistrationField label="Institution type"><Select name="institutionType" defaultValue="Hospital"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Hospital">Hospital</SelectItem><SelectItem value="Nursing home">Nursing home</SelectItem><SelectItem value="Medical centre">Medical centre</SelectItem><SelectItem value="Fleet operator">Fleet operator</SelectItem><SelectItem value="Enterprise">Enterprise</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select></RegistrationField>
                  <RegistrationField label="Domain"><Select name="domain" defaultValue="Healthcare"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Healthcare">Healthcare</SelectItem><SelectItem value="Transportation">Transportation</SelectItem><SelectItem value="Enterprise">Enterprise</SelectItem></SelectContent></Select></RegistrationField>
                  <RegistrationField label="Employees"><Input name="employees" type="number" min="1" placeholder="Approx. workforce" required /></RegistrationField>
                  <RegistrationField label="Number of sites"><Input name="sites" type="number" min="1" placeholder="1" /></RegistrationField>
                  <RegistrationField label="Country"><Input name="country" placeholder="Country" required /></RegistrationField>
                  <RegistrationField label="Address"><Input name="address" placeholder="City or full address" /></RegistrationField>
                  <RegistrationField label="Contact person"><Input name="contact" placeholder="Full name" required /></RegistrationField>
                  <RegistrationField label="Contact email"><Input name="email" type="email" placeholder="name@organization.com" required /></RegistrationField>
                  <RegistrationField label="Contact phone"><Input name="phone" type="tel" placeholder="Phone number" /></RegistrationField>
                  <RegistrationField label="Topics of interest"><Input name="topics" placeholder="Infection control, safety…" /></RegistrationField>
                  <RegistrationField label="Required training categories"><Input name="categories" placeholder="Patient safety, compliance…" /></RegistrationField>
                  <RegistrationField label="Preferred contract duration"><Select name="duration" defaultValue="12 months"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="6 months">6 months</SelectItem><SelectItem value="12 months">12 months</SelectItem><SelectItem value="24 months">24 months</SelectItem><SelectItem value="To be discussed">To be discussed</SelectItem></SelectContent></Select></RegistrationField>
                  <RegistrationField label="Special requirements"><Input name="special" placeholder="Optional requirements" /></RegistrationField>
                </div>
                <div className="registration-form-footer"><p>Submitting creates an enquiry, not an active subscription.</p><Button type="submit">Submit registration <ArrowRight size={15} /></Button></div>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function RegistrationField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field-label"><span>{label}</span>{children}</label>;
}