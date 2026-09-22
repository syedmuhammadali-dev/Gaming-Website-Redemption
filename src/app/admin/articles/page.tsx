import { AdminSection } from "@/components/admin-section";
export const metadata = { title: "Articles | Admin" };
export default function ArticlesAdminPage() { return <AdminSection eyebrow="Content operations" title="Articles" action="New article" description="Article creation, drafts, publishing, scheduling, SEO fields, and featured media will be connected here." />; }
