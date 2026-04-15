import { PrismaClient, Role, SubscriptionPlan } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

type SeedUser = {
  email: string;
  password: string;
  name: string;
  role: Role;
  plan: SubscriptionPlan;
};

type SeedChapter = {
  title: string;
  content: string;
  orderIndex: number;
};

type SeedManga = {
  title: string;
  author: string;
  description: string;
  coverImage: string;
  chapters: SeedChapter[];
};

const seedUsers: SeedUser[] = [
  {
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'ADMIN',
    plan: 'PREMIUM',
  },
  {
    email: 'demoadmin@example.com',
    password: 'demoadmin123',
    name: 'Demo Admin',
    role: 'ADMIN',
    plan: 'PREMIUM',
  },
  {
    email: 'demo@example.com',
    password: 'demo123',
    name: 'Demo User',
    role: 'USER',
    plan: 'FREE',
  },
  {
    email: 'premium@example.com',
    password: 'premium123',
    name: 'Premium Demo',
    role: 'USER',
    plan: 'PREMIUM',
  },
  {
    email: 'user@example.com',
    password: 'user123',
    name: 'Test User',
    role: 'USER',
    plan: 'FREE',
  },
];

const seedMangas: SeedManga[] = [
  {
    title: 'Attack on Titan',
    author: 'Hajime Isayama',
    description: 'Humans survive behind giant walls while Titans threaten everything outside.',
    coverImage:
      'https://images.unsplash.com/photo-1606856110002-d0991ce78250?w=400&h=600',
    chapters: [
      {
        title: 'Chapter 1: The Fall of Wall Maria',
        content: 'The story begins with the sudden appearance of a massive Titan.',
        orderIndex: 1,
      },
      {
        title: 'Chapter 2: That Day',
        content: 'Eren witnesses the devastating power of the Titans.',
        orderIndex: 2,
      },
      {
        title: 'Chapter 3: The Assault',
        content: 'The soldiers prepare to fight back against the Titans.',
        orderIndex: 3,
      },
    ],
  },
  {
    title: 'Death Note',
    author: 'Tsugumi Ohba',
    description: 'A brilliant student discovers a notebook with deadly supernatural power.',
    coverImage:
      'https://images.unsplash.com/photo-1595522091290-1ac0a07ca5a6?w=400&h=600',
    chapters: [
      {
        title: 'Chapter 1: Spotlight',
        content: 'Light Yagami finds a mysterious Death Note.',
        orderIndex: 1,
      },
      {
        title: 'Chapter 2: Dealing',
        content: 'Light learns the rules of the Death Note.',
        orderIndex: 2,
      },
      {
        title: 'Chapter 3: Family',
        content: 'Suspicion grows as Light begins shaping his new world.',
        orderIndex: 3,
      },
    ],
  },
  {
    title: 'Solo Leveling',
    author: 'Chugong',
    description: 'The weakest hunter receives a mysterious system and begins leveling up.',
    coverImage:
      'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&h=600',
    chapters: [
      {
        title: 'Chapter 1: The Weakest Hunter',
        content: 'Jin-Woo enters a dungeon with a reputation for barely surviving.',
        orderIndex: 1,
      },
      {
        title: 'Chapter 2: Double Dungeon',
        content: 'A hidden chamber changes Jin-Woo life forever.',
        orderIndex: 2,
      },
      {
        title: 'Chapter 3: Daily Quest',
        content: 'The system gives Jin-Woo his first impossible routine.',
        orderIndex: 3,
      },
    ],
  },
  {
    title: 'Jujutsu Kaisen',
    author: 'Gege Akutami',
    description: 'Yuji Itadori is pulled into a dangerous world of curses and sorcerers.',
    coverImage:
      'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=600',
    chapters: [
      {
        title: 'Chapter 1: Ryomen Sukuna',
        content: 'Yuji swallows a cursed object to save his friends.',
        orderIndex: 1,
      },
      {
        title: 'Chapter 2: Secret Execution',
        content: 'Yuji enters Jujutsu High under a terrifying sentence.',
        orderIndex: 2,
      },
      {
        title: 'Chapter 3: Girl of Steel',
        content: 'Nobara joins the mission with fearless confidence.',
        orderIndex: 3,
      },
    ],
  },
];

async function upsertUserWithSubscription(seedUser: SeedUser) {
  const hashedPassword = await bcrypt.hash(seedUser.password, 10);

  const user = await prisma.user.upsert({
    where: { email: seedUser.email },
    update: {
      name: seedUser.name,
      password: hashedPassword,
      role: seedUser.role,
      deletedAt: null,
    },
    create: {
      email: seedUser.email,
      password: hashedPassword,
      name: seedUser.name,
      role: seedUser.role,
    },
  });

  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: {
      plan: seedUser.plan,
      deletedAt: null,
    },
    create: {
      userId: user.id,
      plan: seedUser.plan,
    },
  });

  return user;
}

async function upsertMangaWithChapters(seedManga: SeedManga) {
  const existingManga = await prisma.manga.findFirst({
    where: { title: seedManga.title },
    select: { id: true },
  });

  const manga = existingManga
    ? await prisma.manga.update({
        where: { id: existingManga.id },
        data: {
          title: seedManga.title,
          description: seedManga.description,
          author: seedManga.author,
          coverImage: seedManga.coverImage,
          deletedAt: null,
        },
      })
    : await prisma.manga.create({
        data: {
          title: seedManga.title,
          description: seedManga.description,
          author: seedManga.author,
          coverImage: seedManga.coverImage,
        },
      });

  for (const chapter of seedManga.chapters) {
    await prisma.chapter.upsert({
      where: {
        mangaId_orderIndex: {
          mangaId: manga.id,
          orderIndex: chapter.orderIndex,
        },
      },
      update: {
        title: chapter.title,
        content: chapter.content,
        deletedAt: null,
      },
      create: {
        mangaId: manga.id,
        title: chapter.title,
        content: chapter.content,
        orderIndex: chapter.orderIndex,
      },
    });
  }

  return prisma.manga.findUnique({
    where: { id: manga.id },
    include: {
      chapters: {
        where: { deletedAt: null },
        orderBy: { orderIndex: 'asc' },
      },
    },
  });
}

async function main() {
  try {
    console.log('Seeding database...');

    for (const seedUser of seedUsers) {
      const user = await upsertUserWithSubscription(seedUser);
      console.log(`User ready: ${user.email} (${seedUser.role}/${seedUser.plan})`);
    }

    for (const seedManga of seedMangas) {
      const manga = await upsertMangaWithChapters(seedManga);
      console.log(
        `Manga ready: ${manga?.title} (${manga?.chapters.length ?? 0} chapters)`
      );
    }

    console.log('Seed completed successfully.');
  } catch (error) {
    console.error('Seed error:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
