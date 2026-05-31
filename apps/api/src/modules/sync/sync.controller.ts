import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import {
  CreateSyncOperationSchema,
  ResolveConflictSchema,
} from '@overthinking/schemas';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { SyncService } from './sync.service';

const SyncBatchSchema = z.array(CreateSyncOperationSchema);

@ApiTags('sync')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('batch')
  processBatch(@CurrentUser() user: User, @Body() body: unknown) {
    const dto = SyncBatchSchema.parse(body);
    return this.syncService.processBatch(user.id, dto);
  }

  @Get('conflicts')
  getPendingConflicts(@CurrentUser() user: User) {
    return this.syncService.getPendingConflicts(user.id);
  }

  @Post('conflicts/resolve')
  resolveConflict(@CurrentUser() user: User, @Body() body: unknown) {
    const dto = ResolveConflictSchema.parse(body);
    return this.syncService.resolveConflict(user.id, dto);
  }
}
