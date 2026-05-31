import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AudioService {
  constructor(private readonly prisma: PrismaService) {}

  async uploadAudio(userId: string, noteId: string, audioPath: string) {
    const note = await this.prisma.note.findFirst({ where: { id: noteId, userId } });
    if (!note) {
      throw new NotFoundException(`Note ${noteId} not found`);
    }

    return this.prisma.note.update({
      where: { id: noteId },
      data: {
        audioUrl: audioPath,
        audioStatus: 'uploaded',
        version: { increment: 1 },
      },
    });
  }

  async transcribeAudio(userId: string, noteId: string) {
    const note = await this.prisma.note.findFirst({ where: { id: noteId, userId } });
    if (!note) {
      throw new NotFoundException(`Note ${noteId} not found`);
    }

    // Stub: update status to pending; BullMQ processing is Phase 10
    return this.prisma.note.update({
      where: { id: noteId },
      data: {
        transcriptionStatus: 'pending',
        version: { increment: 1 },
      },
    });
  }
}
