import { PreviewBanner } from "./PreviewBanner";
import { SignupForm } from "./SignupForm";
import { VisitTracker } from "./VisitTracker";
import type { LandingPageContent } from "@/lib/types";

export function LandingPage({ page }: { page: LandingPageContent }) {
  return (
    <>
      <PreviewBanner />
      <VisitTracker pageSlug={page.slug} />
      <div className="page">
        <div className="brand">{page.brand}</div>
        <main className="landing">
          {page.badge ? <p className="badge">{page.badge}</p> : null}
          {page.draftNotice ? <p className="draft-notice">{page.draftNotice}</p> : null}
          <h1>
            {page.headline}
            {page.headlineAccent ? (
              <>
                {" "}
                <span>{page.headlineAccent}</span>
              </>
            ) : null}
            {page.headlineAfter ? ` ${page.headlineAfter}` : null}
          </h1>
          <p className="intro">{page.intro}</p>
          {page.benefits.length > 0 ? (
            <ul className="benefits">
              {page.benefits.map((benefit) => (
                <li key={benefit.text}>
                  <span className="check" aria-hidden="true">
                    ✓
                  </span>
                  <span>{benefit.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <SignupForm page={page} />
          {page.availability ? (
            <p className="availability">
              {page.availability}{" "}
              {page.availabilityStrong ? <strong>{page.availabilityStrong}</strong> : null}
            </p>
          ) : null}
          <p className="page-footer">
            <a href="/privacy">Privacy policy</a>
            {" · "}
            <a href="/admin">Admin</a>
          </p>
        </main>
      </div>
    </>
  );
}
