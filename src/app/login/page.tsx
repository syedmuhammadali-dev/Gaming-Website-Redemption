import Link from "next/link";
import { authenticate } from "./actions";

export const metadata = { title: "Sign in", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ error?: string; registered?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  return (
    <main className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Account</p>
        <h1>Sign in</h1>
        <p className="auth-copy">Sign in to view your points, spin history and giveaway entries. Team members are taken to the admin workspace.</p>
        {params.registered ? <p className="success-note" role="status">Account request received. You can sign in now.</p> : null}
        {params.error ? <p className="form-error" role="alert">Email or password is incorrect, or too many attempts were made. Please try again later.</p> : null}
        <form action={authenticate} className="auth-form">
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" minLength={8} required /></label>
          <button className="button button-primary" type="submit">Sign in <span>↗</span></button>
        </form>
        <p className="auth-note">New here? <Link href="/register">Create a free account</Link>. Accounts are optional; the public site works without one.</p>
      </div>
    </main>
  );
}
