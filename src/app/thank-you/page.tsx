import { PreviewBanner } from "@/components/PreviewBanner";
import { confirmationForSubmission } from "@/lib/confirmations";

export const dynamic = "force-dynamic";

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const confirmation = await confirmationForSubmission(id);

  return (
    <>
      <PreviewBanner />
      <div className="thanks-page">
        <main className="thanks-content">
          <p className="form-brand">Take Two Brothers</p>
          {confirmation.confirmed ? (
            <div className="thanks-symbol" aria-hidden="true">
              ✓
            </div>
          ) : null}
          <h1>{confirmation.title}</h1>
          <p className="thanks-message">{confirmation.message}</p>
          <a className="back-link" href={confirmation.backHref}>
            Back to the page
          </a>
        </main>
      </div>
    </>
  );
}
