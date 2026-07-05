import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import {
  CreateNoteSchema,
  UpdateNoteSchema,
} from '@overthinking/schemas';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { NotesService } from './notes.service';

@ApiTags('notes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  findAll(
    @CurrentUser() user: User,
    @Query('status') status?: string,
    @Query('projectId') projectId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notesService.findAll(user.id, { status, projectId }, {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get(':id')
  findById(@CurrentUser() user: User, @Param('id') id: string) {
    return this.notesService.findById(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: unknown) {
    const dto = CreateNoteSchema.parse(body);
    return this.notesService.create(user.id, dto);
  }

  @Patch(':id')
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    const dto = UpdateNoteSchema.parse(body);
    return this.notesService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.notesService.delete(user.id, id);
  }

  @Post(':id/convert-to-task')
  convertToTask(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    const dto = z.object({
      taskTitle: z.string().min(1).max(200),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
      markNoteAsResolved: z.boolean().default(false),
      projectIds: z.array(z.string().min(1)).optional(),
    }).parse(body);
    return this.notesService.convertToTask(user.id, { ...dto, noteId: id });
  }
}
