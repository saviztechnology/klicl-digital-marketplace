import "dotenv/config";
import { prisma } from "./src/lib/prisma";

async function main() {
  const shops = [
    {
      code: "KLICL-HQ",
      name: "KLICL HQ",
      city: "Moshi",
      region: "Kilimanjaro",
      isActive: true,
    },
    {
      code: "KLICL-BBT",
      name: "KLICL Babati",
      city: "Babati",
      region: "Manyara",
      isActive: true,
    },
    {
      code: "KLICL-DDM",
      name: "KLICL Dodoma",
      city: "Dodoma",
      region: "Dodoma",
      isActive: true,
    },
    {
      code: "KLICL-DSM",
      name: "KLICL Dar es salaam",
      city: "Dar es salaam",
      region: "Dar es salaam",
      isActive: true,
    },
    {
      code: "KLICL-MBY",
      name: "KLICL Mbeya",
      city: "Mbeya",
      region: "Mbeya",
      isActive: true,
    },
    {
      code: "KLICL-MOR",
      name: "KLICL Morogoro",
      city: "Morogoro",
      region: "Morogoro",
      isActive: true,
    },
    {
      code: "KLICL-MWZ",
      name: "KLICL Mwanza",
      city: "Mwanza",
      region: "Mwanza",
      isActive: true,
    },
  ];

  for (const shop of shops) {
    await prisma.shop.upsert({
      where: { code: shop.code },
      update: shop,
      create: shop,
    });
  }

  const allShops = await prisma.shop.findMany({
    orderBy: { id: "asc" },
  });

  console.table(
    allShops.map((shop) => ({
      id: shop.id,
      code: shop.code,
      name: shop.name,
      city: shop.city,
      region: shop.region,
      isActive: shop.isActive,
    }))
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });