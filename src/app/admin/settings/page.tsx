import { requirePagePermission } from "@/server/authz";
import { getSiteSettings } from "@/server/settings";
import { saveSettings } from "./actions";

export const metadata = { title: "Settings | Admin" };
type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

export default async function SettingsAdminPage({ searchParams }: Props) {
  await requirePagePermission("settings:manage");
  const query = await searchParams;
  const settings = await getSiteSettings();
  const adsConfigured = Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Configuration</p><h1>Site &amp; SEO settings</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Settings saved. Changes can take up to five minutes to reach cached pages.</p> : null}
      {query.error ? <p className="form-error" role="alert">Please check the “{query.error}” field.</p> : null}
      <section className="admin-form-panel">
        <form action={saveSettings} className="admin-form">
          <fieldset className="admin-fieldset">
            <legend>General</legend>
            <label>Public contact email<input name="contact_email" type="email" maxLength={254} defaultValue={settings.contact_email} /></label>
            <label>Tagline<input name="site_tagline" maxLength={160} defaultValue={settings.site_tagline} /></label>
          </fieldset>
          <fieldset className="admin-fieldset">
            <legend>SEO defaults</legend>
            <label>Default title<input name="seo_default_title" maxLength={70} defaultValue={settings.seo_default_title} /></label>
            <label>Default meta description<textarea name="seo_default_description" rows={2} maxLength={170} defaultValue={settings.seo_default_description} /></label>
            <label>Default social image URL<input name="seo_default_og_image" type="url" maxLength={500} defaultValue={settings.seo_default_og_image} placeholder="https://…" /></label>
          </fieldset>
          <fieldset className="admin-fieldset">
            <legend>Advertising</legend>
            <label className="check-label"><input name="adsense_enabled" type="checkbox" defaultChecked={settings.adsense_enabled === "true"} /> Show AdSense ads (after approval)</label>
            <p className="table-note">Client id: {adsConfigured ? "configured via environment variable" : "not configured (NEXT_PUBLIC_ADSENSE_CLIENT_ID is empty)"}. Ads need both this switch and the client id, load only after visitor consent, and are never linked to points, spins or giveaways.</p>
          </fieldset>
          <div className="admin-form-actions"><button className="button button-primary" type="submit">Save settings</button></div>
        </form>
      </section>
    </div>
  );
}
