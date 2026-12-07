import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client';

type SeedItem = {
  name: string;
  description?: string;
  priceMinor: number;
  menu: string;
};

type SeedOrg = {
  name: string;
  email: string;
  menus: string[];
  items: SeedItem[];
};

const orgs: SeedOrg[] = [
  {
    name: 'Lagoon Bistro',
    email: 'owner@lagoon.test',
    menus: ['Lunch', 'Drinks'],
    items: [
      {
        name: 'Grilled Sea Bass',
        description: 'Lemon butter, charred fennel, new potatoes',
        priceMinor: 2250,
        menu: 'Lunch',
      },
      {
        name: 'Crab Linguine',
        description: 'Chilli, garlic, parsley, white wine',
        priceMinor: 1895,
        menu: 'Lunch',
      },
      {
        name: 'Heirloom Tomato Salad',
        description: 'Burrata, basil oil, sourdough crumb',
        priceMinor: 1250,
        menu: 'Lunch',
      },
      {
        name: 'Elderflower Spritz',
        priceMinor: 850,
        menu: 'Drinks',
      },
      {
        name: 'Sparkling Water',
        description: '750ml bottle',
        priceMinor: 400,
        menu: 'Drinks',
      },
    ],
  },
  {
    name: 'Hilltop Grill',
    email: 'owner@hilltop.test',
    menus: ['Lunch', 'Drinks'],
    items: [
      {
        name: 'Smoked Brisket Sandwich',
        description: 'Pickled onions, house slaw, brioche bun',
        priceMinor: 1495,
        menu: 'Lunch',
      },
      {
        name: 'Ribeye Steak 300g',
        description: 'Peppercorn sauce, triple-cooked chips',
        priceMinor: 2995,
        menu: 'Lunch',
      },
      {
        name: 'Charred Corn Ribs',
        description: 'Chipotle mayo, lime, cotija',
        priceMinor: 795,
        menu: 'Lunch',
      },
      {
        name: 'Hilltop Pale Ale',
        description: 'Pint',
        priceMinor: 650,
        menu: 'Drinks',
      },
      {
        name: 'Fresh Lemonade',
        priceMinor: 450,
        menu: 'Drinks',
      },
    ],
  },
];

export async function seed(prisma: PrismaClient) {
  await prisma.item.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.user.deleteMany();
  await prisma.org.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  for (const data of orgs) {
    const org = await prisma.org.create({ data: { name: data.name } });

    await prisma.user.create({
      data: { email: data.email, passwordHash, orgId: org.id },
    });

    const menuIds: Record<string, string> = {};
    for (const menuName of data.menus) {
      const menu = await prisma.menu.create({
        data: { name: menuName, orgId: org.id },
      });
      menuIds[menuName] = menu.id;
    }

    for (const item of data.items) {
      await prisma.item.create({
        data: {
          name: item.name,
          description: item.description,
          priceMinor: item.priceMinor,
          orgId: org.id,
          menuId: menuIds[item.menu],
        },
      });
    }
  }
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  try {
    await seed(prisma);
    console.log('Seed complete');
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
