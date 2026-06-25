"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    await prisma.taskProject.deleteMany();
    await prisma.noteProject.deleteMany();
    await prisma.canvasProject.deleteMany();
    await prisma.task.deleteMany();
    await prisma.note.deleteMany();
    await prisma.project.deleteMany();
    await prisma.user.deleteMany({ where: { email: 'test@overthinking.app' } });
    const passwordHash = await bcryptjs.hash('password123', 10);
    const user = await prisma.user.create({
        data: {
            name: 'Test User',
            email: 'test@overthinking.app',
            passwordHash,
        },
    });
    console.log(`Created user: ${user.email}`);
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
//# sourceMappingURL=seed.js.map