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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ── Stats ──────────────────────────────────────────────────────────────────

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  // ── Users ──────────────────────────────────────────────────────────────────

  @Get('users')
  listUsers(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
    @Query('plan') plan?: string,
    @Query('role') role?: string,
  ) {
    return this.adminService.listUsers({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      search,
      plan,
      role,
    });
  }

  @Get('users/:id')
  getUserDetail(@Param('id') id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Patch('users/:id')
  updateUser(
    @Param('id') id: string,
    @Body() body: { plan?: string; role?: string; isDisabled?: boolean },
  ) {
    return this.adminService.updateUser(id, body);
  }

  @Delete('users/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  // ── Errors ─────────────────────────────────────────────────────────────────

  @Get('errors')
  listErrors(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('resolved') resolved?: string,
  ) {
    return this.adminService.listErrors({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      resolved: resolved !== undefined ? resolved === 'true' : undefined,
    });
  }

  @Patch('errors/:id/resolve')
  resolveError(@Param('id') id: string) {
    return this.adminService.resolveError(id);
  }

  @Delete('errors/old')
  @HttpCode(HttpStatus.OK)
  purgeOldErrors() {
    return this.adminService.purgeOldErrors();
  }

  // ── Request Logs ───────────────────────────────────────────────────────────

  @Get('logs')
  listLogs(
    @Query('page') page = '1',
    @Query('limit') limit = '50',
    @Query('slowOnly') slowOnly?: string,
    @Query('errorsOnly') errorsOnly?: string,
    @Query('path') path?: string,
  ) {
    return this.adminService.listLogs({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      slowOnly: slowOnly === 'true',
      errorsOnly: errorsOnly === 'true',
      path,
    });
  }

  @Delete('logs/old')
  @HttpCode(HttpStatus.OK)
  purgeOldLogs() {
    return this.adminService.purgeOldLogs();
  }

  // ── Tickets ────────────────────────────────────────────────────────────────

  @Get('tickets')
  listTickets(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('status') status?: string,
    @Query('priority') priority?: string,
  ) {
    return this.adminService.listTickets({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      status,
      priority,
    });
  }

  @Get('tickets/:id')
  getTicket(@Param('id') id: string) {
    return this.adminService.getTicket(id);
  }

  @Post('tickets/:id/respond')
  respondToTicket(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() body: { content: string },
  ) {
    return this.adminService.respondToTicket(id, user.id, body.content);
  }

  @Patch('tickets/:id')
  updateTicket(
    @Param('id') id: string,
    @Body() body: { status?: string; priority?: string },
  ) {
    return this.adminService.updateTicket(id, body);
  }
}
