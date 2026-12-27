/*
 *   Lists items that have their own price AND options. An option's price is
 *   now the full price, so each of these needs its option prices checked in
 *   the dashboard. Extras like "Add cheese" should become add-ons.
 *
 *   Only reads; it never changes anything. Run from packages/database:
 *       npx tsx scripts/list-items-with-both-prices.ts
 **/
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

async function main() {
  const items = await prisma.item.findMany({
    where: { price: { gt: 0 }, options: { some: {} } },
    orderBy: [{ locationId: "asc" }, { name: "asc" }],
    select: {
      name: true,
      price: true,
      category: { select: { name: true } },
      location: {
        select: { address: true, business: { select: { name: true } } },
      },
      options: {
        orderBy: { order: "asc" },
        select: { name: true, price: true },
      },
    },
  });

  for (const item of items) {
    console.log(
      `\n${item.location.business.name}, ${item.location.address}\n` +
        `  ${item.category.name} > ${item.name}: $${item.price.toFixed(2)}`,
    );

    for (const option of item.options) {
      console.log(`    - ${option.name}: $${option.price.toFixed(2)}`);
    }
  }

  console.log(`\n${items.length} item(s) to check.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
