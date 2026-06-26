import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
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
import { z, ZodError } from 'zod';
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
    if (user.plan === 'free') {
      throw new ForbiddenException({ code: 'PLAN_LIMIT', resource: 'sync' });
    }
    try {
      const dto = SyncBatchSchema.parse(body);
      return this.syncService.processBatch(user.id, dto);
    } catch (err) {
      if (err instanceof ZodError) {
        throw new BadRequestException({ errors: err.errors });
      }
      throw err;
    }
  }

  @Get('conflicts')
  getPendingConflicts(@CurrentUser() user: User) {
    return this.syncService.getPendingConflicts(user.id);
  }

  @Post('conflicts/resolve')
  resolveConflict(@CurrentUser() user: User, @Body() body: unknown) {
    try {
      const dto = ResolveConflictSchema.parse(body);
      return this.syncService.resolveConflict(user.id, dto);
    } catch (err) {
      if (err instanceof ZodError) {
        throw new BadRequestException({ errors: err.errors });
      }
      throw err;
    }
  }
}
