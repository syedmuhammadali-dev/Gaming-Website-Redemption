"use client";

import { useActionState } from "react";
import { subscribeToNewsletter, type NewsletterState } from "@/app/(public)/newsletter/actions";

const initialState: NewsletterState = { ok: false, message: "" };

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState(subscribeToNewsletter, initialState);
  return (
    <div className="newsletter-box">
      <div><span className="card-eyebrow">Stay in the loop</span><h2>Useful drops,<br /><em>no spam.</em></h2><p>Get verified code updates, practical guides, and gaming event notes.</p></div>
      <form action={formAction} className="newsletter-form">
        <label className="sr-only" htmlFor="newsletter-email">Email address</label>
        <input id="newsletter-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required maxLength={254} />
        <input name="website" tabIndex={-1} autoComplete="off" className="hp-field" aria-hidden="true" />
        <input type="hidden" name="source" value="footer" />
        <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Joining…" : "Join updates"} <span>↗</span></button>
        {state.message ? <p className={state.ok ? "newsletter-success" : "form-error"} aria-live="polite">{state.message}</p> : null}
      </form>
    </div>
  );
}
