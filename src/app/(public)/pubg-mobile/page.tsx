import type { Metadata } from "next";
import { GameHub } from "@/components/game-hub";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "PUBG Mobile",
  description: "PUBG Mobile updates, guides, events and verified redeem-code information.",
  alternates: { canonical: "/pubg-mobile" },
};

export default function PubgMobilePage() {
  return <GameHub gameSlug="pubg-mobile" gameName="PUBG Mobile" eyebrow="Game hub · PUBG Mobile" titleLines={["PUBG Mobile,", "clearly explained."]} intro="Updates, events, and guides for PUBG Mobile players. Every code and announcement is shown with its source, region and status." />;
}
