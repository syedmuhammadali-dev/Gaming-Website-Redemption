import { PrismaClient, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const freeFire = await prisma.game.upsert({
    where: { slug: "free-fire" },
    update: {},
    create: { name: "Free Fire", slug: "free-fire", description: "News, guides, and verified information for Free Fire players." },
  });
  const pubg = await prisma.game.upsert({
    where: { slug: "pubg-mobile" },
    update: {},
    create: { name: "PUBG Mobile", slug: "pubg-mobile", description: "Updates, events, and guides for PUBG Mobile players." },
  });

  for (const [name, slug] of [["Free Fire", "free-fire"], ["PUBG Mobile", "pubg-mobile"], ["Gaming News", "gaming-news"], ["Gaming Guides", "gaming-guides"], ["Redeem Codes", "redeem-codes"], ["Events", "events"], ["Updates", "updates"]]) {
    await prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug } });
  }

  const guidesCategory = await prisma.category.findUniqueOrThrow({ where: { slug: "gaming-guides" } });
  const redeemCategory = await prisma.category.findUniqueOrThrow({ where: { slug: "redeem-codes" } });
  const starterArticles = [
    {
      title: "How to Check a Free Fire Redeem Code Before You Use It",
      slug: "how-to-check-free-fire-redeem-code",
      excerpt: "A practical checklist for checking source, region, expiry, and redemption safety before using any Free Fire code.",
      content: "Redeem codes should be treated as time-sensitive information, not guaranteed rewards. Before trying a code, check that it came from an official announcement or a clearly identified source.\n\nConfirm the region and platform requirements, read the published expiry information, and avoid pages that ask for your game password, payment details, or an ad click. A legitimate redemption flow should use the publisher's official process.\n\nGaming Rewards Hub labels codes as verified only when the source and status have been reviewed. If a code is expired or reported as unavailable, we keep that status visible instead of promising a reward.",
      categoryId: redeemCategory.id,
      gameId: freeFire.id,
      seoTitle: "How to Check Free Fire Redeem Codes Safely",
      metaDescription: "Learn how to verify Free Fire redeem codes by source, region, expiry, and safe redemption steps.",
      featured: true,
    },
    {
      title: "Free Fire Settings Checklist for a Smoother Match",
      slug: "free-fire-settings-checklist-smoother-match",
      excerpt: "A device-neutral checklist for improving consistency in Free Fire without promising impossible performance gains.",
      content: "Start with the settings your device can sustain consistently. Close unnecessary background apps, keep enough storage free for updates, and test one graphics change at a time so you know what helped.\n\nUse a stable connection where possible and avoid unofficial tools that claim to unlock rewards, remove bans, or improve aim automatically. Those tools can compromise an account and may violate the game's rules.\n\nThe best setup is the one that keeps touch response, visibility, and frame pacing predictable. Record your preferred settings before an update so you can restore them quickly if the game changes its defaults.",
      categoryId: guidesCategory.id,
      gameId: freeFire.id,
      seoTitle: "Free Fire Settings Checklist for Smoother Matches",
      metaDescription: "A safe, practical Free Fire settings checklist for consistent performance, connection, and account security.",
      featured: true,
    },
    {
      title: "PUBG Mobile Sensitivity: A Safe Way to Find Your Setup",
      slug: "pubg-mobile-sensitivity-setup-guide",
      excerpt: "How to test PUBG Mobile sensitivity methodically instead of copying settings that may not fit your device or play style.",
      content: "Sensitivity is personal because screen size, touch response, frame rate, and play style all change how a setting feels. Start from the game's default values and adjust one category at a time in a practice environment.\n\nTest camera movement, aiming down sights, and gyroscope controls separately. Make small changes, play several short sessions, and keep notes about what feels stable at close, medium, and long range. Large changes can feel impressive for a few minutes but become difficult to control under pressure.\n\nDo not install third-party configuration tools or share account credentials to import settings. A repeatable practice routine is safer and more useful than a copied number that was made for another device.",
      categoryId: guidesCategory.id,
      gameId: pubg.id,
      seoTitle: "PUBG Mobile Sensitivity Setup Guide",
      metaDescription: "Find a reliable PUBG Mobile sensitivity setup with a safe, device-aware testing routine.",
      featured: true,
    },
    {
      title: "How to Follow Gaming Events Without Missing the Rules",
      slug: "how-to-follow-gaming-events-and-rules",
      excerpt: "A simple way to track event dates, eligibility, official instructions, and changes before you participate.",
      content: "Event pages often contain more than a date. Check the start and end time, eligible regions or modes, entry limits, reward conditions, and the official source before participating.\n\nSave the event page and check it again before the deadline because schedules and eligibility can change. Treat shortened links, urgent payment requests, and password forms as warning signs.\n\nOur event listings are informational. When a publisher's official page is available, use it as the final source for participation instructions and account eligibility.",
      categoryId: guidesCategory.id,
      gameId: null,
      seoTitle: "How to Follow Gaming Events and Rules",
      metaDescription: "Track gaming event dates, eligibility, official sources, and safety checks before participating.",
      featured: false,
    },
  ] as const;
  for (const article of starterArticles) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: {},
      create: { ...article, status: "PUBLISHED", publishedAt: new Date() },
    });
  }

  await prisma.spinConfig.upsert({ where: { id: "default-spin-config" }, update: {}, create: { id: "default-spin-config" } });
  const defaultOutcomes = [["10 points", 10, 40], ["25 points", 25, 25], ["50 points", 50, 15], ["100 points", 100, 5], ["Try again", 0, 15]] as const;
  if ((await prisma.spinOutcome.count()) === 0) {
    await prisma.spinOutcome.createMany({ data: defaultOutcomes.map(([label, points, weight], sortOrder) => ({ label, points, weight, sortOrder })) });
  }
  await prisma.siteSetting.upsert({ where: { key: "adsense_enabled" }, update: {}, create: { key: "adsense_enabled", value: "false" } });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail || adminPassword) {
    if (!adminEmail || !adminPassword) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be provided together.");
    if (adminPassword.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { name: "Site Administrator", passwordHash: await hash(adminPassword, 12), role: UserRole.SUPER_ADMIN, emailVerifiedAt: new Date() },
      create: { email: adminEmail, name: "Site Administrator", passwordHash: await hash(adminPassword, 12), role: UserRole.SUPER_ADMIN, emailVerifiedAt: new Date() },
    });
    console.log(`Seeded super admin ${adminEmail}.`);
  }
  console.log(`Seeded ${freeFire.name} and ${pubg.name}.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
