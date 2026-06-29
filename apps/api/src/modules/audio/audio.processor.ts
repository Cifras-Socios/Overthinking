import { Processor, Process, OnQueueActive, OnQueueFailed, OnQueueCompleted } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PrismaService } from '../prisma/prisma.service';

const GROQ_MODEL = 'whisper-large-v3-turbo';

interface TranscriptionJobData {
  noteId: string;
  audioBase64: string;
  mimeType: string;
  durationSeconds: number;
}

@Processor('audio-transcription')
export class AudioProcessor {
  private readonly logger = new Logger(AudioProcessor.name);

  constructor(private readonly prisma: PrismaService) {}

  @Process()
  async transcribe(job: Job<TranscriptionJobData>) {
    this.logger.log(`Starting transcription for noteId=${job.data.noteId}, attempt=${job.attemptsMade + 1}`);

    try {
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) throw new Error('GROQ_API_KEY not configured');

      const audioBuffer = Buffer.from(job.data.audioBase64, 'base64');
      const ext = job.data.mimeType.split('/')[1]?.split(';')[0] ?? 'webm';

      const formData = new FormData();
      formData.append('file', new Blob([audioBuffer], { type: job.data.mimeType }), `audio.${ext}`);
      formData.append('model', GROQ_MODEL);
      formData.append('language', 'pt');

      const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: formData,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Groq API error ${response.status}: ${errText}`);
      }

      const result = await response.json() as { text: string };
      const transcript = result.text?.trim() ?? '';

      await this.prisma.note.update({
        where: { id: job.data.noteId },
        data: {
          transcriptionText: transcript,
          transcriptionStatus: 'completed',
          content: transcript,
          audioDurationSeconds: job.data.durationSeconds,
          version: { increment: 1 },
        },
      });

      return { success: true, noteId: job.data.noteId };
    } catch (err) {
      this.logger.error(`Transcription failed for note ${job.data.noteId}`, err);
      throw err;
    }
  }

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.log(`Processing job ${job.id} of type ${job.name} with data ${JSON.stringify(job.data)}.`);
  }

  @OnQueueFailed()
  async onFailed(job: Job, err: Error) {
    this.logger.error(`Job ${job.id} of type ${job.name} failed with reason: ${err.message}`, err.stack);

    if (job.attemptsMade >= (job.opts.attempts ?? 3)) {
      await this.prisma.note.update({
        where: { id: job.data.noteId },
        data: {
          transcriptionStatus: 'failed',
          version: { increment: 1 },
        },
      });
    }
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} of type ${job.name} has been completed!`);
  }
}
