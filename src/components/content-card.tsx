import Link from "next/link";

export function ContentCard({ eyebrow, title, description, href }: { eyebrow: string; title: string; description: string; href: string }) {
  return <Link href={href} className="content-card"><span className="card-eyebrow">{eyebrow}</span><h3>{title}</h3><p>{description}</p><span className="card-arrow">Read more ↗</span></Link>;
}
