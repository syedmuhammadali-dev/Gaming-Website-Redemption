import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gaming Rewards Hub",
    short_name: "Gaming Hub",
    description: "Verified gaming updates, guides, events, and redeem-code information.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0d1017",
    theme_color: "#0d1017",
    categories: ["games", "entertainment", "news"],
    icons: [{ src: "/favicon.ico", sizes: "256x256", type: "image/x-icon" }],
  };
}
