import { requirePagePermission } from "@/server/authz";
import { AdminSection } from "@/components/admin-section";
export const metadata = { title: "Settings | Admin" };
export default async function SettingsAdminPage() { await requirePagePermission("settings:manage"); return <AdminSection eyebrow="Configuration" title="Site settings" action="Save settings" description="Site, SEO, analytics, and advertising settings will be managed through audited server actions." />; }
