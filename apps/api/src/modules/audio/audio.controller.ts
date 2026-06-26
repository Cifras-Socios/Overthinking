import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AudioService } from './audio.service';

@ApiTags('audio')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audio')
export class AudioController {
  constructor(private readonly audioService: AudioService) {}

  @Get('usage')
  getUsage(@CurrentUser() user: User) {
    return this.audioService.getTranscriptionUsage(user.id, user.plan);
  }

  @Post(':noteId/upload')
  uploadAudio(
    @CurrentUser() user: User,
    @Param('noteId') noteId: string,
    @Body() body: { audioPath: string },
  ) {
    return this.audioService.uploadAudio(user.id, noteId, body.audioPath ?? '');
  }

  @Post(':noteId/transcribe')
  transcribeAudio(
    @CurrentUser() user: User,
    @Param('noteId') noteId: string,
    @Body() body: { audioBase64: string; mimeType?: string; durationSeconds?: number },
  ) {
    return this.audioService.transcribeAudio(
      user.id,
      noteId,
      body.audioBase64,
      body.mimeType ?? 'audio/webm',
      body.durationSeconds ?? 0,
      user.plan,
    );
  }
}
