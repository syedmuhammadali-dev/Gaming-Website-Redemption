import Link from "next/link";
import { register } from "@/app/login/actions";

export const metadata = { title: "Create account", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ error?: string }> };

const messages: Record<string, string> = {
  rate: "Too many sign-up attempts. Please try again later.",
  invalid: "Please check your details. Passwords need at least 10 characters.",
};

export default async function RegisterPage({ searchParams }: Props) {
  const { error } = await searchParams;
  return (
    <main className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Optional account</p>
        <h1>Create account</h1>
        <p className="auth-copy">An account lets you keep a virtual points balance, spin history and giveaway entries. Points have no cash value.</p>
        {error ? <p className="form-error" role="alert">{messages[error] ?? messages.invalid}</p> : null}
        <form action={register} className="auth-form">
          <label>Display name<input name="name" autoComplete="nickname" required minLength={2} maxLength={80} /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={128} /></label>
          <input className="hp-field" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="button button-primary" type="submit">Create account <span>↗</span></button>
        </form>
        <p className="auth-note">By creating an account you agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>. Already registered? <Link href="/login">Sign in</Link>.</p>
      </div>
    </main>
  );
}
