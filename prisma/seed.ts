import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

/**
 * Demo/sample products and orders are OFF by default.
 * If `npx prisma db seed` recreated deleted catalog items, it was because this file
 * used `product.upsert` on every run. Set `SEED_DEMO_DATA=true` only when you explicitly
 * want to seed sample products (and optionally one demo order) — e.g. local dev.
 */
const seedDemoData = process.env.SEED_DEMO_DATA === "true";

async function main() {
  const passwordHash = await bcrypt.hash("admin12345", 12);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { username: "admin", role: "ADMIN" },
    create: {
      email: "admin@example.com",
      username: "admin",
      name: "Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  if (seedDemoData) {
    const admin = await prisma.user.findUniqueOrThrow({
      where: { email: "admin@example.com" },
      select: { id: true },
    });

    const products = [
      {
        title: "Premium Spoofer License",
        description: "Low-latency, stable, and frequently updated.",
        priceCents: 2999,
        currency: "USD",
        rating: 4.9,
        stockQty: 12,
        imageUrl:
          "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80",
      },
      {
        title: "Aimbot Toolkit",
        description: "Configurable profiles, smooth aim assist, safe defaults.",
        priceCents: 4999,
        currency: "USD",
        rating: 4.7,
        stockQty: 5,
        imageUrl:
          "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80",
      },
      {
        title: "Unlock Pack",
        description: "Cosmetic unlocks bundle for supported titles.",
        priceCents: 1999,
        currency: "USD",
        rating: 4.6,
        stockQty: 0,
        imageUrl:
          "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=1400&q=80",
      },
      {
        title: "Priority Support",
        description: "Get help faster with 24/7 priority responses.",
        priceCents: 999,
        currency: "USD",
        rating: 4.8,
        stockQty: 20,
        imageUrl:
          "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1400&q=80",
      },
    ];

    for (const p of products) {
      const stockStatus = p.stockQty > 0 ? "IN_STOCK" : "OUT_OF_STOCK";
      await prisma.product.upsert({
        where: { title: p.title },
        update: { ...p, stockStatus },
        create: { ...p, stockStatus },
      });
    }

    const existingOrders = await prisma.order.count({ where: { userId: admin.id } });
    if (existingOrders === 0) {
      await prisma.order.create({
        data: {
          userId: admin.id,
          status: "PAID",
          items: {
            create: [
              {
                productId: (await prisma.product.findFirstOrThrow({ where: { title: products[0].title } })).id,
                quantity: 1,
                unitCents: products[0].priceCents,
              },
              {
                productId: (await prisma.product.findFirstOrThrow({ where: { title: products[3].title } })).id,
                quantity: 1,
                unitCents: products[3].priceCents,
              },
            ],
          },
        },
      });
    }
  }

  // Download Center defaults (create-only; never overwrite admin edits).
  // If sortOrder in the DB is wrong for these keys (e.g. after adding an item), run:
  //   npx tsx scripts/fix-download-sort-orders.ts
  const defaults = [
    {
      key: "drivers-requirements",
      title: "Drivers Requirements File",
      description: "Required drivers and runtime dependencies for Prime Storm.",
      type: "EXTERNAL_LINK" as const,
      sortOrder: 1,
    },
    {
      key: "free-fire-normal-ob53",
      title: "Free Fire Normal (OB53)",
      description: "Official Free Fire normal package (OB53).",
      type: "EXTERNAL_LINK" as const,
      sortOrder: 2,
    },
    {
      key: "free-fire-india",
      title: "Free Fire India",
      description: "Free Fire India variant package.",
      type: "EXTERNAL_LINK" as const,
      sortOrder: 3,
    },
    {
      key: "free-fire-beta-tela",
      title: "Free Fire (Beta/Tela)",
      description: "Free Fire Beta / Tela variant package.",
      type: "EXTERNAL_LINK" as const,
      sortOrder: 4,
    },
    {
      key: "bluestacks-522",
      title: "BlueStacks 5.22",
      description: "Recommended emulator version for best compatibility.",
      type: "EXTERNAL_LINK" as const,
      sortOrder: 5,
    },
    {
      key: "prime-storm-panel",
      title: "Prime Storm Panel",
      description: "The official Prime Storm panel installer/package.",
      type: "INTERNAL_FILE" as const,
      sortOrder: 6,
      version: "v1.0",
    },
    {
      key: "prime-storm-bypass-uid",
      title: "Prime Storm Bypass UID",
      description: "The official Prime Storm Bypass UID package.",
      type: "INTERNAL_FILE" as const,
      sortOrder: 7,
      version: "v1.0",
    },
  ];

  for (const item of defaults) {
    await prisma.downloadItem.upsert({
      where: { key: item.key },
      update: {},
      create: {
        key: item.key,
        title: item.title,
        description: item.description,
        type: item.type,
        sortOrder: item.sortOrder,
        isActive: true,
        ...("version" in item && item.version ? { version: item.version } : {}),
      },
    });
  }

  // Ensure Prime Storm Bypass UID exists as uploadable internal file (safe if seed ran before this item existed).
  await prisma.downloadItem.upsert({
    where: { key: "prime-storm-bypass-uid" },
    update: { type: "INTERNAL_FILE", isActive: true },
    create: {
      key: "prime-storm-bypass-uid",
      title: "Prime Storm Bypass UID",
      description: "The official Prime Storm Bypass UID package.",
      type: "INTERNAL_FILE",
      sortOrder: 7,
      isActive: true,
      version: "v1.0",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
