import type { DemoEnquiry } from "@/lib/domaintrain-data";

const registrationEnquiryKey = "domaintrain-registration-enquiry";

export function storeRegistrationEnquiry(enquiry: DemoEnquiry): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(registrationEnquiryKey, JSON.stringify(enquiry));
}

export function takeRegistrationEnquiry(): DemoEnquiry | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.sessionStorage.getItem(registrationEnquiryKey);
    if (!stored) return null;
    window.sessionStorage.removeItem(registrationEnquiryKey);

    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return null;
    const enquiry = parsed as Record<string, unknown>;
    const id = enquiry["id"];
    const institution = enquiry["institution"];
    const domain = enquiry["domain"];
    const contact = enquiry["contact"];
    const courses = enquiry["courses"];
    const employees = enquiry["employees"];
    const status = enquiry["status"];
    const updated = enquiry["updated"];
    if (
      typeof id !== "string" ||
      typeof institution !== "string" ||
      typeof domain !== "string" ||
      typeof contact !== "string" ||
      typeof courses !== "string" ||
      typeof employees !== "number" ||
      typeof status !== "string" ||
      typeof updated !== "string"
    ) return null;

    return {
      id,
      institution,
      domain,
      contact,
      courses,
      employees,
      status,
      updated,
    };
  } catch {
    return null;
  }
}