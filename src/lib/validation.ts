import { pageBySlug } from "./pages";
import { CONSULTANT_OPTIONS, isValidRevenueBand, qualificationForRevenue } from "./revenue";
import { attributionFromUnknown } from "./attribution";
import type { Attribution, Qualification } from "./types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type ValidSubmission = {
  id: string;
  pageSlug: string;
  formType: "waitlist" | "lead-magnet";
  fullName: string;
  company: string;
  email: string;
  businessOwner: string;
  consultants: string;
  revenueBand: string;
  currency: string;
  qualification: Qualification;
  attribution: Attribution;
  visitorId: string | null;
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function parseSubmission(body: unknown): { ok: true; value: ValidSubmission } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Please check the form and try again." };
  }
  const data = body as Record<string, unknown>;
  const page = pageBySlug(text(data.pageSlug, 80));
  if (!page) {
    return { ok: false, error: "This page is not available." };
  }

  const honeypot = text(data.website, 200);
  if (honeypot !== "") {
    return { ok: false, error: "spam" };
  }

  const startedAt = typeof data.formStartedAt === "number" ? data.formStartedAt : Number(data.formStartedAt);
  if (!Number.isFinite(startedAt)) {
    return { ok: false, error: "Please reopen the form and try again." };
  }
  const elapsed = Date.now() - startedAt;
  if (elapsed < 1500) {
    return { ok: false, error: "Please wait a moment and try again." };
  }
  if (elapsed > 1000 * 60 * 60 * 6) {
    return { ok: false, error: "This form has expired. Please reopen it and try again." };
  }

  const id = text(data.submissionId, 36);
  if (!UUID.test(id)) {
    return { ok: false, error: "Please try again." };
  }

  const fullName = text(data.fullName, 120);
  const email = text(data.email, 254).toLowerCase();
  const company = text(data.company, 160);
  if (fullName.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!EMAIL.test(email)) {
    return { ok: false, error: "Please enter a valid work email." };
  }

  const visitorRaw = text(data.visitorId, 80);
  const visitorId = visitorRaw && /^[a-zA-Z0-9._-]{8,80}$/.test(visitorRaw) ? visitorRaw : null;
  const attribution = attributionFromUnknown(data.attribution);

  if (page.template === "lead-magnet") {
    return {
      ok: true,
      value: {
        id,
        pageSlug: page.slug,
        formType: "lead-magnet",
        fullName,
        company,
        email,
        businessOwner: "",
        consultants: "",
        revenueBand: "",
        currency: page.currency,
        qualification: "lead_magnet",
        attribution,
        visitorId,
      },
    };
  }

  if (text(data.businessOwner, 8) !== "yes") {
    return { ok: false, error: "This waiting list is for business owners only." };
  }
  if (company.length < 2) {
    return { ok: false, error: "Please enter your company name." };
  }
  const consultants = text(data.consultants, 8);
  if (!CONSULTANT_OPTIONS.includes(consultants as (typeof CONSULTANT_OPTIONS)[number])) {
    return { ok: false, error: "Please choose how many billing consultants are in your business." };
  }
  const revenueBand = text(data.revenue, 32);
  if (!isValidRevenueBand(page.currency, revenueBand)) {
    return { ok: false, error: "Please choose your annual company revenue." };
  }

  return {
    ok: true,
    value: {
      id,
      pageSlug: page.slug,
      formType: "waitlist",
      fullName,
      company,
      email,
      businessOwner: "yes",
      consultants,
      revenueBand,
      currency: page.currency,
      qualification: qualificationForRevenue(revenueBand),
      attribution,
      visitorId,
    },
  };
}

export function parseVisit(body: unknown):
  | { ok: true; value: { pageSlug: string; path: string; visitorId: string | null; attribution: Attribution } }
  | { ok: false } {
  if (!body || typeof body !== "object") return { ok: false };
  const data = body as Record<string, unknown>;
  const page = pageBySlug(text(data.pageSlug, 80));
  if (!page) return { ok: false };
  const path = text(data.path, 200) || page.path;
  if (!path.startsWith("/")) return { ok: false };
  const visitorRaw = text(data.visitorId, 80);
  const visitorId = visitorRaw && /^[a-zA-Z0-9._-]{8,80}$/.test(visitorRaw) ? visitorRaw : null;
  return {
    ok: true,
    value: {
      pageSlug: page.slug,
      path,
      visitorId,
      attribution: attributionFromUnknown(data.attribution),
    },
  };
}
