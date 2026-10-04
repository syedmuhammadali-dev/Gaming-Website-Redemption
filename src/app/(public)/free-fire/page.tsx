import type { Metadata } from "next";
import { GameHub } from "@/components/game-hub";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Free Fire",
  description: "Free Fire updates, guides, events and verified redeem-code information.",
  alternates: { canonical: "/free-fire" },
};

export default function FreeFirePage() {
  return <GameHub gameSlug="free-fire" gameName="Free Fire" eyebrow="Game hub · Free Fire" titleLines={["Free Fire, without", "the noise."]} intro="Updates, guides, events, and verified information for the Free Fire community. We publish sources and status clearly, and never promise rewards we cannot verify." />;
}
