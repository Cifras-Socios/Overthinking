import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VersioningService } from '../versioning/versioning.service';
import type { CreateSyncOperationDto, ResolveConflictDto } from '@overthinking/schemas';

export interface ConflictSummary {
  operationId: string;
  entityType: string;
  entityId: string;
  localVersion: number;
  serverVersion: number;
}

export interface SyncResult {
  synced: string[];
  conflicts: ConflictSummary[];
  failed: string[];
}

@Injectable()
export class SyncService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly versioning: VersioningService,
  ) {}

  async processBatch(userId: string, batch: CreateSyncOperationDto[]): Promise<SyncResult> {
    const synced: string[] = [];
    const conflicts: ConflictSummary[] = [];
    const failed: string[] = [];

    for (const dto of batch) {
      let syncOpId: string | null = null;

      try {
        const syncOp = await this.prisma.syncOperation.create({
          data: {
            userId,
            entityType: dto.entityType,
            entityId: dto.entityId,
            operation: dto.operation,
            payload: dto.payload as object,
            status: 'processing',
          },
        });
        syncOpId = syncOp.id;

        const payloadVersion = (dto.payload as Record<string, unknown>)['version'];
        const serverVersion = await this.getEntityVersion(dto.entityType, dto.entityId, userId);

        // Conflict: server was independently modified (server version >= client's new version)
        // Normal sequential update: server at N, client sends N+1 → no conflict
        if (
          serverVersion !== null &&
          typeof payloadVersion === 'number' &&
          serverVersion >= payloadVersion
        ) {
          await this.prisma.syncOperation.update({
            where: { id: syncOp.id },
            data: { status: 'conflict' },
          });

          conflicts.push({
            operationId: syncOp.id,
            entityType: dto.entityType,
            entityId: dto.entityId,
            localVersion: payloadVersion,
            serverVersion,
          });
          continue;
        }

        await this.applyOperation(userId, dto);

        await this.prisma.syncOperation.update({
          where: { id: syncOp.id },
          data: { status: 'synced', syncedAt: new Date() },
        });

        synced.push(syncOp.id);
      } catch {
        if (syncOpId) {
          await this.prisma.syncOperation.update({
            where: { id: syncOpId },
            data: { status: 'failed' },
          }).catch(() => undefined);
        }
        failed.push(dto.entityId);
      }
    }

    return { synced, conflicts, failed };
  }

  private async getEntityVersion(
    entityType: string,
    entityId: string,
    userId: string,
  ): Promise<number | null> {
    switch (entityType) {
      case 'note': {
        const note = await this.prisma.note.findFirst({ where: { id: entityId, userId } });
        return note?.version ?? null;
      }
      case 'task': {
        const task = await this.prisma.task.findFirst({ where: { id: entityId, userId } });
        return task?.version ?? null;
      }
      case 'project': {
        const project = await this.prisma.project.findFirst({ where: { id: entityId, userId } });
        return project?.version ?? null;
      }
      case 'canvas_session': {
        const canvas = await this.prisma.canvasSession.findFirst({ where: { id: entityId, userId } });
        return canvas?.version ?? null;
      }
      default:
        return null;
    }
  }

  private async applyOperation(userId: string, dto: CreateSyncOperationDto): Promise<void> {
    const payload = dto.payload as Record<string, unknown>;

    switch (dto.operation) {
      case 'create':
        await this.applyCreate(userId, dto.entityType, dto.entityId, payload);
        break;
      case 'update':
        await this.applyUpdate(userId, dto.entityType, dto.entityId, payload);
        break;
      case 'delete':
        await this.applyDelete(userId, dto.entityType, dto.entityId);
        break;
    }
  }

  private async applyCreate(
    userId: string,
    entityType: string,
    entityId: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    switch (entityType) {
      case 'note': {
        const existing = await this.prisma.note.findFirst({ where: { id: entityId } });
        if (!existing) {
          const note = await this.prisma.note.create({
            data: {
              id: entityId,
              userId,
              content: (payload['content'] as string) ?? '',
              title: payload['title'] as string | undefined,
              source: (payload['source'] as any) ?? 'text',
              type: (payload['type'] as any) ?? 'note',
              status: (payload['status'] as any) ?? 'loose',
              tags: (payload['tags'] as string[]) ?? [],
              audioUrl: payload['audioUrl'] as string | undefined,
              localAudioPath: payload['localAudioPath'] as string | undefined,
              transcriptionText: payload['transcriptionText'] as string | undefined,
              transcriptionStatus: payload['transcriptionStatus'] as any | undefined,
              audioStatus: payload['audioStatus'] as any | undefined,
              reminderAt: payload['reminderAt'] ? new Date(payload['reminderAt'] as string) : undefined,
              syncStatus: 'synced',
            },
          });
          await this.versioning.createVersion(userId, 'note', note.id, note.version, note as object, 'local', 'created');
        }
        break;
      }
      case 'task': {
        const existing = await this.prisma.task.findFirst({ where: { id: entityId } });
        if (!existing) {
          const task = await this.prisma.task.create({
            data: {
              id: entityId,
              userId,
              title: (payload['title'] as string) ?? '',
              syncStatus: 'synced',
            },
          });
          await this.versioning.createVersion(userId, 'task', task.id, task.version, task as object, 'local', 'created');
        }
        break;
      }
      case 'project': {
        const existing = await this.prisma.project.findFirst({ where: { id: entityId } });
        if (!existing) {
          const project = await this.prisma.project.create({
            data: {
              id: entityId,
              userId,
              name: (payload['name'] as string) ?? '',
              syncStatus: 'synced',
            },
          });
          await this.versioning.createVersion(userId, 'project', project.id, project.version, project as object, 'local', 'created');
        }
        break;
      }
      case 'canvas_session': {
        const existing = await this.prisma.canvasSession.findFirst({ where: { id: entityId } });
        if (!existing) {
          const session = await this.prisma.canvasSession.create({
            data: {
              id: entityId,
              userId,
              name: (payload['name'] as string) ?? '',
              data: (payload['data'] as object) ?? {},
              syncStatus: 'synced',
            },
          });
          await this.versioning.createVersion(userId, 'canvas_session', session.id, session.version, session as object, 'local', 'created');
        }
        break;
      }
    }
  }

  private async applyUpdate(
    userId: string,
    entityType: string,
    entityId: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    switch (entityType) {
      case 'note': {
        const projectIds = payload['projectIds'] as string[] | undefined;
        const note = await this.prisma.note.update({
          where: { id: entityId },
          data: {
            ...(payload['content'] !== undefined && { content: payload['content'] as string }),
            ...(payload['title'] !== undefined && { title: payload['title'] as string }),
            ...(payload['tags'] !== undefined && { tags: payload['tags'] as string[] }),
            ...(payload['status'] !== undefined && { status: payload['status'] as any }),
            ...(payload['audioUrl'] !== undefined && { audioUrl: payload['audioUrl'] as string }),
            ...(payload['localAudioPath'] !== undefined && { localAudioPath: payload['localAudioPath'] as string }),
            ...(payload['transcriptionText'] !== undefined && { transcriptionText: payload['transcriptionText'] as string }),
            ...(payload['transcriptionStatus'] !== undefined && { transcriptionStatus: payload['transcriptionStatus'] as any }),
            ...(payload['audioStatus'] !== undefined && { audioStatus: payload['audioStatus'] as any }),
            ...(payload['reminderAt'] !== undefined && { reminderAt: payload['reminderAt'] ? new Date(payload['reminderAt'] as string) : null }),
            ...(projectIds !== undefined && {
              noteProjects: {
                deleteMany: {},
                create: projectIds.map((pid) => ({ projectId: pid })),
              },
            }),
            version: { increment: 1 },
            syncStatus: 'synced',
          },
        });
        await this.versioning.createVersion(userId, 'note', note.id, note.version, note as object, 'local', 'updated');
        break;
      }
      case 'task': {
        const task = await this.prisma.task.update({
          where: { id: entityId },
          data: {
            ...(payload['title'] !== undefined && { title: payload['title'] as string }),
            ...(payload['description'] !== undefined && { description: payload['description'] as string }),
            ...(payload['status'] !== undefined && { status: payload['status'] as any }),
            ...(payload['priority'] !== undefined && { priority: payload['priority'] as any }),
            version: { increment: 1 },
            syncStatus: 'synced',
          },
        });
        await this.versioning.createVersion(userId, 'task', task.id, task.version, task as object, 'local', 'updated');
        break;
      }
      case 'project': {
        const project = await this.prisma.project.update({
          where: { id: entityId },
          data: {
            ...(payload['name'] !== undefined && { name: payload['name'] as string }),
            ...(payload['description'] !== undefined && { description: payload['description'] as string }),
            ...(payload['status'] !== undefined && { status: payload['status'] as any }),
            version: { increment: 1 },
            syncStatus: 'synced',
          },
        });
        await this.versioning.createVersion(userId, 'project', project.id, project.version, project as object, 'local', 'updated');
        break;
      }
      case 'canvas_session': {
        const session = await this.prisma.canvasSession.update({
          where: { id: entityId },
          data: {
            ...(payload['name'] !== undefined && { name: payload['name'] as string }),
            ...(payload['data'] !== undefined && { data: payload['data'] as object }),
            version: { increment: 1 },
            syncStatus: 'synced',
          },
        });
        await this.versioning.createVersion(userId, 'canvas_session', session.id, session.version, session as object, 'local', 'updated');
        break;
      }
    }
  }

  private async applyDelete(userId: string, entityType: string, entityId: string): Promise<void> {
    switch (entityType) {
      case 'note':
        await this.prisma.note.deleteMany({ where: { id: entityId, userId } });
        break;
      case 'task':
        await this.prisma.task.deleteMany({ where: { id: entityId, userId } });
        break;
      case 'project':
        await this.prisma.project.deleteMany({ where: { id: entityId, userId } });
        break;
      case 'canvas_session':
        await this.prisma.canvasSession.deleteMany({ where: { id: entityId, userId } });
        break;
    }
  }

  async resolveConflict(userId: string, dto: ResolveConflictDto): Promise<{ resolved: boolean }> {
    const conflictOps = await this.prisma.syncOperation.findMany({
      where: {
        userId,
        entityId: dto.entityId,
        entityType: dto.entityType,
        status: 'conflict',
      },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });

    if (conflictOps.length === 0) {
      return { resolved: false };
    }

    const conflictOp = conflictOps[0];

    switch (dto.resolution) {
      case 'keep_server':
        // No changes to the entity — mark conflict as resolved
        await this.prisma.syncOperation.update({
          where: { id: conflictOp.id },
          data: { status: 'synced', syncedAt: new Date() },
        });
        break;

      case 'keep_local': {
        // Apply local payload to entity
        const payload = conflictOp.payload as Record<string, unknown>;
        await this.applyUpdate(userId, dto.entityType, dto.entityId, payload);
        await this.prisma.syncOperation.update({
          where: { id: conflictOp.id },
          data: { status: 'synced', syncedAt: new Date() },
        });
        break;
      }

      case 'keep_both': {
        // Duplicate entity if possible (note only), mark conflict resolved
        if (dto.entityType === 'note') {
          const original = await this.prisma.note.findFirst({ where: { id: dto.entityId, userId } });
          if (original) {
            const { id: _id, createdAt: _c, updatedAt: _u, version: _v, lastSyncedVersion: _l, ...noteData } = original;
            const duplicate = await this.prisma.note.create({
              data: {
                ...noteData,
                title: original.title ? `${original.title} (conflict copy)` : 'Conflict copy',
                syncStatus: 'pending',
              },
            });
            await this.versioning.createVersion(
              userId,
              'note',
              duplicate.id,
              duplicate.version,
              duplicate as object,
              'server',
              'conflict',
            );
          }
        }
        await this.prisma.syncOperation.update({
          where: { id: conflictOp.id },
          data: { status: 'synced', syncedAt: new Date() },
        });
        break;
      }
    }

    return { resolved: true };
  }

  async getPendingConflicts(userId: string) {
    return this.prisma.syncOperation.findMany({
      where: { userId, status: 'conflict' },
      orderBy: { createdAt: 'desc' },
    });
  }
}
