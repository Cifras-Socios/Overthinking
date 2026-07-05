import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VersioningService } from '../versioning/versioning.service';
import type { CreateTaskDto, UpdateTaskDto, MoveTaskDto } from '@overthinking/schemas';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly versioning: VersioningService,
  ) {}

  async findAll(
    userId: string, 
    filters?: { status?: string; projectId?: string; priority?: string },
    pagination?: { page?: number; limit?: number }
  ) {
    const where: Record<string, unknown> = { userId };

    if (filters?.status) {
      where['status'] = filters.status;
    }

    if (filters?.priority) {
      where['priority'] = filters.priority;
    }

    if (filters?.projectId) {
      where['taskProjects'] = { some: { projectId: filters.projectId } };
    }

    const page = pagination?.page || 1;
    const limit = pagination?.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          taskProjects: {
            include: { project: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        skip,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(userId: string, id: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
      include: {
        taskProjects: {
          include: { project: true },
        },
      },
    });

    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    return task;
  }

  async create(userId: string, userPlan: string, dto: CreateTaskDto) {
    if (userPlan === 'free') {
      const count = await this.prisma.task.count({
        where: { userId, status: { not: 'done' } },
      });
      if (count >= 25) {
        throw new ForbiddenException({ code: 'PLAN_LIMIT', resource: 'tasks', limit: 25 });
      }
    }

    const { projectIds, ...taskData } = dto;

    const task = await this.prisma.task.create({
      data: {
        userId,
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        status: taskData.status,
        dueDate: taskData.dueDate,
        reminderAt: taskData.reminderAt,
        sourceNoteId: taskData.sourceNoteId,
        ...(projectIds && projectIds.length > 0 && {
          taskProjects: {
            create: projectIds.map((projectId) => ({ projectId })),
          },
        }),
      },
      include: {
        taskProjects: {
          include: { project: true },
        },
      },
    });

    await this.versioning.createVersion(
      userId,
      'task',
      task.id,
      task.version,
      task as object,
      'server',
      'created',
    );

    return task;
  }

  async update(userId: string, id: string, dto: UpdateTaskDto) {
    const existing = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    const { projectIds, ...updateData } = dto;

    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        ...(updateData.title !== undefined && { title: updateData.title }),
        ...(updateData.description !== undefined && { description: updateData.description }),
        ...(updateData.priority !== undefined && { priority: updateData.priority }),
        ...(updateData.status !== undefined && { status: updateData.status }),
        ...(updateData.dueDate !== undefined && { dueDate: updateData.dueDate }),
        ...(updateData.reminderAt !== undefined && { reminderAt: updateData.reminderAt }),
        ...(updateData.sourceNoteId !== undefined && { sourceNoteId: updateData.sourceNoteId }),
        version: { increment: 1 },
        ...(projectIds !== undefined && {
          taskProjects: {
            deleteMany: {},
            create: projectIds.map((projectId) => ({ projectId })),
          },
        }),
      },
      include: {
        taskProjects: {
          include: { project: true },
        },
      },
    });

    await this.versioning.createVersion(
      userId,
      'task',
      updated.id,
      updated.version,
      updated as object,
      'server',
      'updated',
    );

    return updated;
  }

  async move(userId: string, id: string, dto: MoveTaskDto) {
    const existing = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        status: dto.status,
        version: { increment: 1 },
      },
    });

    await this.versioning.createVersion(
      userId,
      'task',
      updated.id,
      updated.version,
      updated as object,
      'server',
      'updated',
    );

    return updated;
  }

  async delete(userId: string, id: string): Promise<void> {
    const existing = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    await this.prisma.task.delete({ where: { id } });
  }
}
