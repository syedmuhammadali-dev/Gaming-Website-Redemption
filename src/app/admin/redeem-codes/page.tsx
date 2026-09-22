import { AdminSection } from "@/components/admin-section";
export const metadata = { title: "Redeem codes | Admin" };
export default function CodesAdminPage() { return <AdminSection eyebrow="Verified information" title="Redeem codes" action="Add code" description="Codes will require game, region, source, verification status, and expiry before publication." />; }
