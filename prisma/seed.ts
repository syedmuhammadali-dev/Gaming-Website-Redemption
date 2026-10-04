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
