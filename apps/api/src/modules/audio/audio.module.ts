import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigService } from '@nestjs/config';
import { AudioService } from './audio.service';
import { AudioController } from './audio.controller';
import { AudioProcessor } from './audio.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'audio-transcription',
    }),
  ],
  controllers: [AudioController],
  providers: [AudioService, AudioProcessor],
  exports: [AudioService],
})
export class AudioModule {}
