import { AdminSection } from "@/components/admin-section";
export const metadata = { title: "Events | Admin" };
export default function EventsAdminPage() { return <AdminSection eyebrow="Calendar" title="Events" action="New event" description="Event records will include dates, game, description, status, and source-backed details." />; }
