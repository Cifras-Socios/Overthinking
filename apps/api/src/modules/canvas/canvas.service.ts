import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VersioningService } from '../versioning/versioning.service';
import type { CreateCanvasSessionDto, UpdateCanvasSessionDto } from '@overthinking/schemas';

@Injectable()
export class CanvasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly versioning: VersioningService,
  ) {}

  async findAll(userId: string) {
    const sessions = await this.prisma.canvasSession.findMany({
      where: { userId },
      select: {
        id: true,
        userId: true,
        name: true,
        description: true,
        thumbnailUrl: true,
        version: true,
        lastSyncedVersion: true,
        syncStatus: true,
        createdAt: true,
        updatedAt: true,
        canvasProjects: {
          include: { project: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return sessions;
  }

  async findById(userId: string, id: string) {
    const session = await this.prisma.canvasSession.findFirst({
      where: { id, userId },
      include: {
        canvasProjects: {
          include: { project: true },
        },
      },
    });

    if (!session) {
      throw new NotFoundException(`Canvas session ${id} not found`);
    }

    return session;
  }

  async create(userId: string, userPlan: string, dto: CreateCanvasSessionDto) {
    if (userPlan === 'free') {
      const count = await this.prisma.canvasSession.count({ where: { userId } });
      if (count >= 1) {
        throw new ForbiddenException({ code: 'PLAN_LIMIT', resource: 'canvas', limit: 1 });
      }
    }

    const { projectIds, ...sessionData } = dto;

    const session = await this.prisma.canvasSession.create({
      data: {
        userId,
        name: sessionData.name,
        description: sessionData.description,
        data: sessionData.data as object,
        ...(projectIds && projectIds.length > 0 && {
          canvasProjects: {
            create: projectIds.map((projectId) => ({ projectId })),
          },
        }),
      },
      include: {
        canvasProjects: {
          include: { project: true },
        },
      },
    });

    await this.versioning.createVersion(
      userId,
      'canvas_session',
      session.id,
      session.version,
      { ...session, data: session.data } as object,
      'server',
      'created',
    );

    return session;
  }

  async update(userId: string, id: string, dto: UpdateCanvasSessionDto) {
    const existing = await this.prisma.canvasSession.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Canvas session ${id} not found`);
    }

    const { projectIds, ...updateData } = dto;

    const updated = await this.prisma.canvasSession.update({
      where: { id },
      data: {
        ...(updateData.name !== undefined && { name: updateData.name }),
        ...(updateData.description !== undefined && { description: updateData.description }),
        ...(updateData.data !== undefined && { data: updateData.data as object }),
        version: { increment: 1 },
        ...(projectIds !== undefined && {
          canvasProjects: {
            deleteMany: {},
            create: projectIds.map((projectId) => ({ projectId })),
          },
        }),
      },
      include: {
        canvasProjects: {
          include: { project: true },
        },
      },
    });

    await this.versioning.createVersion(
      userId,
      'canvas_session',
      updated.id,
      updated.version,
      { ...updated, data: updated.data } as object,
      'server',
      'updated',
    );

    return updated;
  }

  async delete(userId: string, id: string): Promise<void> {
    const existing = await this.prisma.canvasSession.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Canvas session ${id} not found`);
    }

    await this.prisma.canvasSession.delete({ where: { id } });
  }
}
