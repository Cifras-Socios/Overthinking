import { Injectable, Logger, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { fileTypeFromBuffer } from 'file-type';

const GROQ_MODEL = 'whisper-large-v3-turbo';
const MAX_AUDIO_SIZE_MB = 20; // 20MB max size
const MAX_AUDIO_DURATION_SECONDS = 60 * 60; // 1 hour max
const ALLOWED_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/wav',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/flac',
]);

function planTranscriptionLimit(plan: string): number {
  switch (plan) {
    case 'premium':
      return 3600; // 60 horas para premium
    case 'free':
    default:
      return 60; // 60 minutos para free
  }
}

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

  async getTranscriptionUsage(userId: string, userPlan = 'free'): Promise<{ usedSeconds: number; remainingSeconds: number; limitSeconds: number }> {
    const limitSeconds = planTranscriptionLimit(userPlan);
    const result = await this.prisma.note.aggregate({
      where: { userId, transcriptionStatus: 'completed' },
      _sum: { audioDurationSeconds: true },
    });
    const usedSeconds = result._sum.audioDurationSeconds ?? 0;
    return {
      usedSeconds,
      remainingSeconds: Math.max(0, limitSeconds - usedSeconds),
      limitSeconds,
    };
  }

  async transcribeAudio(
    userId: string,
    noteId: string,
    audioBase64: string,
    mimeType: string = 'audio/webm',
    durationSeconds: number = 0,
    userPlan = 'free',
  ) {
    const note = await this.prisma.note.findFirst({ where: { id: noteId, userId } });
    if (!note) throw new NotFoundException(`Note ${noteId} not found`);

    const limitSeconds = planTranscriptionLimit(userPlan);

    if (limitSeconds === 0) {
      throw new ForbiddenException({ code: 'PLAN_LIMIT', resource: 'audio' });
    }

    // Validate audio data
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    
    // 1. Check file size
    const sizeMB = audioBuffer.length / (1024 * 1024);
    if (sizeMB > MAX_AUDIO_SIZE_MB) {
      throw new BadRequestException(`Audio file too large: ${sizeMB.toFixed(2)}MB. Max size is ${MAX_AUDIO_SIZE_MB}MB.`);
    }

    // 2. Check duration
    if (durationSeconds <= 0 || durationSeconds > MAX_AUDIO_DURATION_SECONDS) {
      throw new BadRequestException(`Invalid audio duration: ${durationSeconds}s. Must be between 1s and ${MAX_AUDIO_DURATION_SECONDS / 60}min.`);
    }

    // 3. Check file type with file-type library
    const fileType = await fileTypeFromBuffer(audioBuffer);
    if (!fileType) {
      throw new BadRequestException('Could not detect valid audio file type.');
    }

    // 4. Check if MIME type is allowed (merge header MIME and detected MIME)
    const detectedMime = fileType.mime;
    if (!ALLOWED_MIME_TYPES.has(detectedMime) && !ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new BadRequestException(`Invalid audio format: ${detectedMime || mimeType}. Allowed formats: ${Array.from(ALLOWED_MIME_TYPES).join(', ')}.`);
    }

    // Use detected MIME type if available for better accuracy
    const finalMimeType = detectedMime || mimeType;

    // Check usage limit
    const usage = await this.getTranscriptionUsage(userId, userPlan);
    if (usage.usedSeconds + durationSeconds > limitSeconds) {
      const usedMin = Math.floor(usage.usedSeconds / 60);
      const limitMin = limitSeconds / 60;
      throw new BadRequestException(
        `Transcription limit reached: ${usedMin}/${limitMin} minutes used. Upgrade plan to transcribe more audio.`,
      );
    }

    await this.prisma.note.update({
      where: { id: noteId },
      data: { transcriptionStatus: 'pending', version: { increment: 1 } },
    });

    try {
      const transcript = await this.callGroq(audioBase64, finalMimeType);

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
