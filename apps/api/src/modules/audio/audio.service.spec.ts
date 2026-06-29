import { Test, TestingModule } from '@nestjs/testing';
import { AudioService } from './audio.service';
import { PrismaService } from '../prisma/prisma.service';
import { getQueueToken } from '@nestjs/bull';
import { BadRequestException, NotFoundException } from '@nestjs/common';

const mockPrismaService = {
  note: {
    findFirst: jest.fn(),
    aggregate: jest.fn(),
    update: jest.fn(),
  },
};

const mockQueue = {
  add: jest.fn(),
};

describe('AudioService', () => {
  let service: AudioService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AudioService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: getQueueToken('audio-transcription'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<AudioService>(AudioService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('uploadAudio', () => {
    it('should throw NotFoundException if note not found', async () => {
      mockPrismaService.note.findFirst.mockResolvedValue(null);
      await expect(service.uploadAudio('user-id', 'invalid-note-id', 'path.mp3')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getTranscriptionUsage', () => {
    it('should calculate correct usage for free plan', async () => {
      mockPrismaService.note.aggregate.mockResolvedValue({ _sum: { audioDurationSeconds: 30 } });
      const usage = await service.getTranscriptionUsage('user-id', 'free');
      expect(usage.usedSeconds).toBe(30);
      expect(usage.remainingSeconds).toBe(30);
      expect(usage.limitSeconds).toBe(60);
    });
  });
});
