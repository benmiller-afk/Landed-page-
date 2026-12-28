"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { currentAttribution, getVisitorId, saveConfirmation } from "@/lib/client-store";
import { CONSULTANT_OPTIONS, revenueBands } from "@/lib/revenue";
import type { LandingPageContent } from "@/lib/types";

export function SignupForm({ page }: { page: LandingPageContent }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [owner, setOwner] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const bands = useMemo(() => revenueBands(page.currency), [page.currency]);
  const waitlist = page.template === "waitlist";

  function open() {
    setError("");
    setStartedAt(Date.now());
    dialogRef.current?.showModal();
  }

  function close() {
    if (!busy) dialogRef.current?.close();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (busy || !form.reportValidity()) return;
    if (waitlist && owner !== "yes") return;
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(form).entries());
    const submissionId = crypto.randomUUID();
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...values,
          pageSlug: page.slug,
          submissionId,
          formStartedAt: startedAt || Date.now() - 2000,
          visitorId: getVisitorId(),
          attribution: currentAttribution(),
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        status?: string;
        error?: string;
        submissionId?: string;
        thankYouTitle?: string;
        thankYouMessage?: string;
      };
      if (!response.ok || result.status !== "saved") {
        throw new Error(result.error || "We couldn’t confirm your signup. Please try again.");
      }
      saveConfirmation({
        title: result.thankYouTitle || page.thankYouTitle,
        message: result.thankYouMessage || page.thankYouMessage,
        backHref: page.path,
        at: Date.now(),
      });
      const next = result.submissionId ? `/thank-you?id=${encodeURIComponent(result.submissionId)}` : "/thank-you";
      window.location.assign(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn’t confirm your signup. Please try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <button className="cta" type="button" onClick={open} aria-haspopup="dialog">
        {page.cta} <span className="arrow" aria-hidden="true">↗</span>
      </button>
      <dialog ref={dialogRef} aria-labelledby="form-title" aria-describedby="form-intro">
        <button type="button" className="dialog-close" aria-label="Close signup form" onClick={close}>
          ×
        </button>
        <p className="form-brand">{page.brand}</p>
        <h2 id="form-title">{page.formTitle}</h2>
        <p className="form-intro" id="form-intro">{page.formIntro}</p>
        {page.status === "draft" ? (
          <p className="review-note">Draft page — use test details only while you review it.</p>
        ) : null}
        <form onSubmit={onSubmit}>
          {waitlist ? (
            <>
              <fieldset className="revenue-field">
                <legend>Are you a business owner?</legend>
                <p className="field-hint" id="owner-hint">(If you’re not a business owner, please do not proceed.)</p>
                <div className="revenue-options" aria-describedby="owner-hint">
                  <label>
                    <input
                      type="radio"
                      name="businessOwner"
                      value="yes"
                      required
                      checked={owner === "yes"}
                      onChange={() => setOwner("yes")}
                    />
                    <span>Yes</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="businessOwner"
                      value="no"
                      checked={owner === "no"}
                      onChange={() => setOwner("no")}
                    />
                    <span>No</span>
                  </label>
                </div>
              </fieldset>
              {owner === "no" ? (
                <p className="form-error" role="alert">This waiting list is for business owners only. You cannot continue.</p>
              ) : null}
            </>
          ) : null}

          {!waitlist || owner === "yes" ? (
            <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
              <div className="field-row">
                <div className="field">
                  <label htmlFor={`${page.slug}-full-name`}>Full name</label>
                  <input id={`${page.slug}-full-name`} name="fullName" autoComplete="name" maxLength={120} required />
                </div>
                <div className="field">
                  <label htmlFor={`${page.slug}-company`}>Company name{waitlist ? "" : " (optional)"}</label>
                  <input
                    id={`${page.slug}-company`}
                    name="company"
                    autoComplete="organization"
                    maxLength={160}
                    required={waitlist}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor={`${page.slug}-email`}>Work email</label>
                <input
                  id={`${page.slug}-email`}
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  required
                />
              </div>
              {waitlist ? (
                <>
                  <div className="field">
                    <label htmlFor={`${page.slug}-consultants`}>How many billing consultants are in your business?</label>
                    <span className="field-hint" id="consultants-hint">Include yourself if you bill.</span>
                    <select id={`${page.slug}-consultants`} name="consultants" aria-describedby="consultants-hint" required defaultValue="">
                      <option value="" disabled>Select a number</option>
                      {CONSULTANT_OPTIONS.map((value) => (
                        <option key={value} value={value}>{value === "1" ? "1 — just me" : value}</option>
                      ))}
                    </select>
                  </div>
                  <fieldset className="revenue-field">
                    <legend>What is your annual company revenue?</legend>
                    <p className="field-hint" id="revenue-hint">
                      {page.currency === "USD"
                        ? "Total revenue over the last 12 months, in US dollars (USD)."
                        : "Total revenue over the last 12 months, in GBP."}
                    </p>
                    <div className="revenue-options" aria-describedby="revenue-hint">
                      {Object.entries(bands).map(([value, label]) => (
                        <label key={value}>
                          <input type="radio" name="revenue" value={value} required />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </>
              ) : null}
              <div className="website-field" aria-hidden="true">
                <label htmlFor={`${page.slug}-website`}>Leave this field empty</label>
                <input id={`${page.slug}-website`} name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <p className="privacy-note">{page.privacyNote}</p>
              {error ? <p className="form-error" role="alert">{error}</p> : null}
              <button type="submit" className="cta" disabled={busy}>
                {busy ? "Sending…" : page.submitLabel} <span aria-hidden="true">↗</span>
              </button>
              <p className="privacy-note"><a href="/privacy">Privacy policy</a></p>
            </fieldset>
          ) : null}
        </form>
      </dialog>
    </>
  );
}
