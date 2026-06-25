import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const GROQ_MODEL = 'whisper-large-v3-turbo';
const MAX_TRANSCRIPTION_SECONDS = 3600; // 1 hour

@Injectable()
export class AudioService {
  private readonly logger = new Logger(AudioService.name);

  constructor(private readonly prisma: PrismaService) {}

  async uploadAudio(userId: string, noteId: string, audioPath: string) {
    const note = await this.prisma.note.findFirst({ where: { id: noteId, userId } });
    if (!note) throw new NotFoundException(`Note ${noteId} not found`);

    return this.prisma.note.update({
      where: { id: noteId },
      data: { audioUrl: audioPath, audioStatus: 'uploaded', version: { increment: 1 } },
    });
  }

  async getTranscriptionUsage(userId: string): Promise<{ usedSeconds: number; remainingSeconds: number; limitSeconds: number }> {
    const result = await this.prisma.note.aggregate({
      where: { userId, transcriptionStatus: 'completed' },
      _sum: { audioDurationSeconds: true },
    });
    const usedSeconds = result._sum.audioDurationSeconds ?? 0;
    return {
      usedSeconds,
      remainingSeconds: Math.max(0, MAX_TRANSCRIPTION_SECONDS - usedSeconds),
      limitSeconds: MAX_TRANSCRIPTION_SECONDS,
    };
  }

  async transcribeAudio(
    userId: string,
    noteId: string,
    audioBase64: string,
    mimeType: string = 'audio/webm',
    durationSeconds: number = 0,
  ) {
    const note = await this.prisma.note.findFirst({ where: { id: noteId, userId } });
    if (!note) throw new NotFoundException(`Note ${noteId} not found`);

    // Check usage limit
    const usage = await this.getTranscriptionUsage(userId);
    if (usage.usedSeconds + durationSeconds > MAX_TRANSCRIPTION_SECONDS) {
      const usedMin = Math.floor(usage.usedSeconds / 60);
      throw new BadRequestException(
        `Transcription limit reached: ${usedMin}/60 minutes used. Upgrade plan to transcribe more audio.`,
      );
    }

    await this.prisma.note.update({
      where: { id: noteId },
      data: { transcriptionStatus: 'pending', version: { increment: 1 } },
    });

    try {
      const transcript = await this.callGroq(audioBase64, mimeType);

      return this.prisma.note.update({
        where: { id: noteId },
        data: {
          transcriptionText: transcript,
          transcriptionStatus: 'completed',
          content: transcript,
          audioDurationSeconds: durationSeconds,
          version: { increment: 1 },
        },
      });
    } catch (err) {
      this.logger.error('Groq transcription failed', err);

      await this.prisma.note.update({
        where: { id: noteId },
        data: { transcriptionStatus: 'failed', version: { increment: 1 } },
      });

      throw err;
    }
  }

  private async callGroq(audioBase64: string, mimeType: string): Promise<string> {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error('GROQ_API_KEY not configured');

    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const ext = mimeType.split('/')[1]?.split(';')[0] ?? 'webm';

    const formData = new FormData();
    formData.append('file', new Blob([audioBuffer], { type: mimeType }), `audio.${ext}`);
    formData.append('model', GROQ_MODEL);
    formData.append('language', 'pt');

    const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Groq API error ${response.status}: ${err}`);
    }

    const data = await response.json() as { text: string };
    if (!data.text) throw new Error('Groq returned empty transcription');

    return data.text.trim();
  }
}
