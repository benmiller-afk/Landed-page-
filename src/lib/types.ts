export type Currency = "GBP" | "USD";
export type FormType = "waitlist" | "lead-magnet";
export type PageStatus = "preview" | "draft";
export type Qualification = "qualified" | "below_minimum" | "lead_magnet";

export type Benefit = {
  text: string;
  strong?: string[];
};

export type LandingPageContent = {
  slug: string;
  path: string;
  template: FormType;
  status: PageStatus;
  currency: Currency;
  title: string;
  description: string;
  brand: string;
  badge?: string;
  headline: string;
  headlineAccent?: string;
  headlineAfter?: string;
  intro: string;
  benefits: Benefit[];
  cta: string;
  availability?: string;
  availabilityStrong?: string;
  formTitle: string;
  formIntro: string;
  submitLabel: string;
  thankYouTitle: string;
  thankYouMessage: string;
  thankYouBelowMinimum?: string;
  privacyNote: string;
  showTrialHeader: boolean;
  deadlineLabel?: string;
  deadlineIso?: string;
  deadlineDetail?: string;
  placesLabel?: string;
  placesStrong?: string;
  billingMinimum?: string;
  draftNotice?: string;
};

export type Attribution = {
  channel: string;
  campaign: string;
  post: string;
};

export type SubmissionRow = {
  id: string;
  created_at: string | Date;
  page_slug: string;
  form_type: string;
  full_name: string;
  company: string;
  email: string;
  business_owner: string;
  consultants: string;
  revenue_band: string;
  currency: string;
  qualification: string;
  channel: string;
  campaign: string;
  post: string;
  visitor_id: string | null;
  sheets_status: string;
};
