import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: User) {
    const { passwordHash: _pw, ...rest } = user;
    return rest;
  }

  @Patch('me/plan')
  updatePlan(
    @CurrentUser() user: User,
    @Body() body: { plan: 'free' | 'premium' },
  ) {
    return this.usersService.updatePlan(user.id, body.plan);
  }
}
