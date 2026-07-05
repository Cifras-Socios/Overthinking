import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VersioningService } from '../versioning/versioning.service';
import type { CreateNoteDto, UpdateNoteDto, ConvertNoteToTaskDto } from '@overthinking/schemas';

@Injectable()
export class NotesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly versioning: VersioningService,
  ) {}

  async findAll(
    userId: string, 
    filters?: { status?: string; projectId?: string },
    pagination?: { page?: number; limit?: number }
  ) {
    const where: Record<string, unknown> = { userId };

    if (filters?.status) {
      where['status'] = filters.status;
    }

    if (filters?.projectId) {
      where['noteProjects'] = { some: { projectId: filters.projectId } };
    }

    const page = pagination?.page || 1;
    const limit = pagination?.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.note.findMany({
        where,
        include: {
          noteProjects: {
            include: { project: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        skip,
      }),
      this.prisma.note.count({ where }),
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
    const note = await this.prisma.note.findFirst({
      where: { id, userId },
      include: {
        noteProjects: {
          include: { project: true },
        },
      },
    });

    if (!note) {
      throw new NotFoundException(`Note ${id} not found`);
    }

    return note;
  }

  async create(userId: string, dto: CreateNoteDto) {
    const { projectIds, ...noteData } = dto;

    const note = await this.prisma.note.create({
      data: {
        userId,
        title: noteData.title,
        content: noteData.content,
        source: noteData.source,
        type: noteData.type,
        tags: noteData.tags,
        reminderAt: noteData.reminderAt,
        ...(projectIds && projectIds.length > 0 && {
          noteProjects: {
            create: projectIds.map((projectId) => ({ projectId })),
          },
        }),
      },
      include: {
        noteProjects: {
          include: { project: true },
        },
      },
    });

    await this.versioning.createVersion(
      userId,
      'note',
      note.id,
      note.version,
      note as object,
      'server',
      'created',
    );

    return note;
  }

  async update(userId: string, id: string, dto: UpdateNoteDto) {
    const existing = await this.prisma.note.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Note ${id} not found`);
    }

    const { projectIds, ...updateData } = dto;

    const updated = await this.prisma.note.update({
      where: { id },
      data: {
        ...(updateData.title !== undefined && { title: updateData.title }),
        ...(updateData.content !== undefined && { content: updateData.content }),
        ...(updateData.source !== undefined && { source: updateData.source }),
        ...(updateData.type !== undefined && { type: updateData.type }),
        ...(updateData.status !== undefined && { status: updateData.status }),
        ...(updateData.tags !== undefined && { tags: updateData.tags }),
        ...(updateData.reminderAt !== undefined && { reminderAt: updateData.reminderAt }),
        ...(updateData.transcriptionText !== undefined && { transcriptionText: updateData.transcriptionText }),
        ...(updateData.keepOriginalAudio !== undefined && { keepOriginalAudio: updateData.keepOriginalAudio }),
        version: { increment: 1 },
        ...(projectIds !== undefined && {
          noteProjects: {
            deleteMany: {},
            create: projectIds.map((projectId) => ({ projectId })),
          },
        }),
      },
      include: {
        noteProjects: {
          include: { project: true },
        },
      },
    });

    await this.versioning.createVersion(
      userId,
      'note',
      updated.id,
      updated.version,
      updated as object,
      'server',
      'updated',
    );

    return updated;
  }

  async delete(userId: string, id: string): Promise<void> {
    const existing = await this.prisma.note.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException(`Note ${id} not found`);
    }

    await this.prisma.note.delete({ where: { id } });
  }

  async convertToTask(userId: string, dto: ConvertNoteToTaskDto) {
    const note = await this.prisma.note.findFirst({
      where: { id: dto.noteId, userId },
      include: {
        noteProjects: true,
      },
    });

    if (!note) {
      throw new NotFoundException(`Note ${dto.noteId} not found`);
    }

    const projectIds = dto.projectIds ?? note.noteProjects.map((np) => np.projectId);

    const task = await this.prisma.task.create({
      data: {
        userId,
        title: dto.taskTitle,
        priority: dto.priority,
        sourceNoteId: note.id,
        ...(projectIds.length > 0 && {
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

    if (dto.markNoteAsResolved) {
      const updatedNote = await this.prisma.note.update({
        where: { id: note.id },
        data: {
          status: 'resolved',
          version: { increment: 1 },
        },
      });

      await this.versioning.createVersion(
        userId,
        'note',
        updatedNote.id,
        updatedNote.version,
        updatedNote as object,
        'server',
        'updated',
      );
    }

    return { task, note: dto.markNoteAsResolved ? await this.findById(userId, note.id) : note };
  }
}
