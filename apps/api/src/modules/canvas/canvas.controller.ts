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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import {
  CreateCanvasSessionSchema,
  UpdateCanvasSessionSchema,
} from '@overthinking/schemas';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CanvasService } from './canvas.service';

@ApiTags('canvas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('canvas')
export class CanvasController {
  constructor(private readonly canvasService: CanvasService) {}

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.canvasService.findAll(user.id);
  }

  @Get(':id')
  findById(@CurrentUser() user: User, @Param('id') id: string) {
    return this.canvasService.findById(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: unknown) {
    const dto = CreateCanvasSessionSchema.parse(body);
    return this.canvasService.create(user.id, user.plan, dto);
  }

  @Patch(':id')
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() body: unknown) {
    const dto = UpdateCanvasSessionSchema.parse(body);
    return this.canvasService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.canvasService.delete(user.id, id);
  }
}
