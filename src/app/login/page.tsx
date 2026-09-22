import { authenticate } from "./actions";

export const metadata = { title: "Admin sign in" };

export default function LoginPage() { return <main className="auth-page"><div className="auth-card"><p className="eyebrow">Private workspace</p><h1>Admin sign in</h1><p className="auth-copy">Authorized team members only. Your session is short-lived and protected by server-side role checks.</p><form action={authenticate} className="auth-form"><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" minLength={8} required /></label><button className="button button-primary" type="submit">Sign in <span>↗</span></button></form><p className="auth-note">Credentials are never exposed to the browser beyond the secure session flow.</p></div></main>; }
