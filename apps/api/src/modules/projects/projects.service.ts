import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VersioningService } from '../versioning/versioning.service';
import type { CreateProjectDto, UpdateProjectDto } from '@overthinking/schemas';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly versioning: VersioningService,
  ) {}

  async findAll(userId: string) {
    const projects = await this.prisma.project.findMany({
      where: { userId },
      include: {
        _count: {
          select: {
            noteProjects: true,
            taskProjects: true,
            canvasProjects: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return projects.map((p) => ({
      ...p,
      notesCount: p._count.noteProjects,
      tasksCount: p._count.taskProjects,
      canvasSessionsCount: p._count.canvasProjects,
      _count: undefined,
    }));
  }

  async findById(userId: string, id: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, userId },
      include: {
        _count: {
          select: {
            noteProjects: true,
            taskProjects: true,
            canvasProjects: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }

    return {
      ...project,
      notesCount: project._count.noteProjects,
      tasksCount: project._count.taskProjects,
      canvasSessionsCount: project._count.canvasProjects,
      _count: undefined,
    };
  }

  async create(userId: string, userPlan: string, dto: CreateProjectDto) {
    if (userPlan === 'free') {
      const count = await this.prisma.project.count({ where: { userId } });
      if (count >= 1) {
        throw new ForbiddenException({ code: 'PLAN_LIMIT', resource: 'projects', limit: 1 });
      }
    }

    const project = await this.prisma.project.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
        color: dto.color,
        icon: dto.icon,
      },
    });

    await this.versioning.createVersion(
      userId,
      'project',
      project.id,
      project.version,
      project as object,
      'server',
      'created',
    );

    return project;
  }

  async update(userId: string, id: string, dto: UpdateProjectDto) {
    const existing = await this.prisma.project.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Project ${id} not found`);
    }

    const updated = await this.prisma.project.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.color !== undefined && { color: dto.color }),
        ...(dto.icon !== undefined && { icon: dto.icon }),
        ...(dto.status !== undefined && { status: dto.status }),
        version: { increment: 1 },
      },
    });

    await this.versioning.createVersion(
      userId,
      'project',
      updated.id,
      updated.version,
      updated as object,
      'server',
      'updated',
    );

    return updated;
  }

  async delete(userId: string, id: string): Promise<void> {
    const existing = await this.prisma.project.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Project ${id} not found`);
    }

    await this.prisma.project.delete({ where: { id } });
  }
}
