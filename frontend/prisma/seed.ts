import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { categories } from '../src/features/marketplace/data/categories';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not configured');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  for (const category of categories) {
    const data = {
      name: category.name,
      slug: category.slug,
      description: category.description,
      icon: category.icon,
      attributeKeys: [...category.attributeKeys],
      isActive: true,
    };

    await prisma.category.upsert({
      where: {
        id: category.id,
      },
      update: data,
      create: {
        id: category.id,
        ...data,
      },
    });

    console.log(`Category saved: ${category.name}`);
  }

  console.log('Categories successfully loaded.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
