import { PreviewBanner } from "@/components/PreviewBanner";

export default function PrivacyPage() {
  return (
    <>
      <PreviewBanner />
      <header className="masthead">
        <div className="simple-page" style={{ paddingTop: "1rem", paddingBottom: "1rem" }}>
          <a href="/">Take Two Brothers</a>
        </div>
      </header>
      <main className="simple-page">
        <h1>Privacy notice</h1>
        <p>
          This notice covers the independent landing page system used to collect demo and future
          waiting-list sign-ups. It is separate from the current public website.
        </p>
        <h2>Who we are</h2>
        <p>
          TAKETWOBROTHERS LTD, trading as Take Two Brothers, is the controller. Company number
          10460499. For privacy questions, email{" "}
          <a href="mailto:benmiller@taketwobrothers.co.uk?subject=Privacy%20request">
            benmiller@taketwobrothers.co.uk
          </a>
          .
        </p>
        <h2>What we collect</h2>
        <ul>
          <li>Form details you submit, such as name, company, work email and qualifying answers.</li>
          <li>Short campaign labels from the link you used, such as source, campaign and post.</li>
          <li>Basic visit counts, a random visitor id stored in your browser, and a hashed technical identifier used to limit spam.</li>
        </ul>
        <h2>Why we use it</h2>
        <p>
          We use this information to save sign-ups, review eligibility, reply to requests, measure
          which campaign link was used, and protect the form from abuse.
        </p>
        <h2>Who can see it</h2>
        <p>
          Submissions are private. They are not shown on public pages. Only the signed-in owner can
          open the admin view and export the records.
        </p>
        <h2>Optional Google Sheets</h2>
        <p>
          Google Sheets sync is off unless it is switched on later. The system works without it.
        </p>
        <h2>Your rights</h2>
        <p>
          You can ask to access, correct or delete your information by emailing the address above.
          You can also complain to the Information Commissioner’s Office.
        </p>
      </main>
    </>
  );
}
