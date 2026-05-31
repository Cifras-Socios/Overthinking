import { Injectable } from '@nestjs/common';
import { EntityType, VersionReason, VersionSource } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VersioningService {
  constructor(private readonly prisma: PrismaService) {}

  async createVersion(
    userId: string,
    entityType: EntityType,
    entityId: string,
    version: number,
    data: object,
    source: VersionSource,
    reason: VersionReason,
  ) {
    return this.prisma.entityVersion.create({
      data: {
        userId,
        entityType,
        entityId,
        version,
        data,
        source,
        reason,
      },
    });
  }

  async getVersions(userId: string, entityType: EntityType, entityId: string) {
    return this.prisma.entityVersion.findMany({
      where: { userId, entityType, entityId },
      orderBy: { version: 'desc' },
    });
  }
}
