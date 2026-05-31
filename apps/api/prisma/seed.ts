import { PrismaClient } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean up existing seed data
  await prisma.taskProject.deleteMany();
  await prisma.noteProject.deleteMany();
  await prisma.canvasProject.deleteMany();
  await prisma.task.deleteMany();
  await prisma.note.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany({ where: { email: 'test@overthinking.app' } });

  // Create test user
  const passwordHash = await bcryptjs.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      name: 'Test User',
      email: 'test@overthinking.app',
      passwordHash,
    },
  });
  console.log(`Created user: ${user.email}`);

  // Create 2 sample projects
  const project1 = await prisma.project.create({
    data: {
      userId: user.id,
      name: 'My First Project',
      description: 'A sample project to get started',
      status: 'active',
    },
  });

  const project2 = await prisma.project.create({
    data: {
      userId: user.id,
      name: 'Ideas',
      description: 'Capture all your ideas here',
      status: 'active',
    },
  });
  console.log(`Created projects: "${project1.name}", "${project2.name}"`);

  // Create 3 loose notes (no project)
  const note1 = await prisma.note.create({
    data: {
      userId: user.id,
      title: 'Welcome to Overthinking',
      content: 'This is your first note. Start capturing your thoughts here!',
      source: 'text',
      type: 'note',
      status: 'loose',
    },
  });

  const note2 = await prisma.note.create({
    data: {
      userId: user.id,
      title: 'Idea: Build something great',
      content: 'What if we could organize all our thoughts in one place?',
      source: 'text',
      type: 'idea',
      status: 'loose',
    },
  });

  const note3 = await prisma.note.create({
    data: {
      userId: user.id,
      title: 'Remember to do this',
      content: 'Set up your workspace and customize the app to your liking.',
      source: 'text',
      type: 'reminder',
      status: 'loose',
    },
  });
  console.log(`Created ${3} loose notes`);

  // Create 2 sample tasks
  const task1 = await prisma.task.create({
    data: {
      userId: user.id,
      title: 'Explore the app',
      description: 'Take a tour of all the features available in Overthinking.',
      status: 'todo',
      priority: 'high',
    },
  });

  const task2 = await prisma.task.create({
    data: {
      userId: user.id,
      title: 'Create your first project',
      description: 'Set up a project and start organizing your work.',
      status: 'backlog',
      priority: 'medium',
    },
  });
  console.log(`Created ${2} sample tasks`);

  console.log('Seeding complete!');
  console.log(`User ID: ${user.id}`);
  console.log(`Note IDs: ${note1.id}, ${note2.id}, ${note3.id}`);
  console.log(`Task IDs: ${task1.id}, ${task2.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
