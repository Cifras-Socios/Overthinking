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
  CreateTaskSchema,
  UpdateTaskSchema,
  MoveTaskSchema,
} from '@overthinking/schemas';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { TasksService } from './tasks.service';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(
    @CurrentUser() user: User,
    @Query('status') status?: string,
    @Query('projectId') projectId?: string,
    @Query('priority') priority?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tasksService.findAll(user.id, { status, projectId, priority }, {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get(':id')
  findById(@CurrentUser() user: User, @Param('id') id: string) {
    return this.tasksService.findById(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: unknown) {
    const dto = CreateTaskSchema.parse(body);
    return this.tasksService.create(user.id, user.plan, dto);
  }

  @Patch(':id')
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    const dto = UpdateTaskSchema.parse(body);
    return this.tasksService.update(user.id, id, dto);
  }

  @Patch(':id/move')
  move(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    const dto = MoveTaskSchema.parse(body);
    return this.tasksService.move(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.tasksService.delete(user.id, id);
  }
}
