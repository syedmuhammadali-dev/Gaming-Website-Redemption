import { PrismaClient } from "@prisma/client";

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

  for (const [name, slug] of [["Gaming Guides", "gaming-guides"], ["Gaming News", "gaming-news"], ["Redeem Codes", "redeem-codes"]]) {
    await prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug } });
  }

  await prisma.spinConfig.upsert({ where: { id: "default-spin-config" }, update: {}, create: { id: "default-spin-config" } });
  await prisma.siteSetting.upsert({ where: { key: "adsense_enabled" }, update: {}, create: { key: "adsense_enabled", value: "false" } });
  console.log(`Seeded ${freeFire.name} and ${pubg.name}.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
