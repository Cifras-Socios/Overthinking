import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [
      totalUsers, freeUsers, premiumUsers, adminUsers,
      totalNotes, totalTasks, totalProjects, totalCanvas,
      openErrors, openTickets,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { plan: 'free' } }),
      this.prisma.user.count({ where: { plan: 'premium' } }),
      this.prisma.user.count({ where: { role: 'admin' } }),
      this.prisma.note.count(),
      this.prisma.task.count(),
      this.prisma.project.count(),
      this.prisma.canvasSession.count(),
      this.prisma.appError.count({ where: { resolved: false } }),
      this.prisma.supportTicket.count({ where: { status: { not: 'closed' } } }),
    ]);
    return {
      users: { total: totalUsers, free: freeUsers, premium: premiumUsers, admin: adminUsers },
      entities: { notes: totalNotes, tasks: totalTasks, projects: totalProjects, canvas: totalCanvas },
      openErrors,
      openTickets,
    };
  }

  async listUsers(params: {
    page: number;
    limit: number;
    search?: string;
    plan?: string;
    role?: string;
  }) {
    const { page, limit, search, plan, role } = params;
    const skip = (page - 1) * limit;

    const where = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
      ...(plan && { plan }),
      ...(role && { role }),
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          plan: true,
          role: true,
          isDisabled: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getUserDetail(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, name: true, email: true,
        plan: true, role: true, isDisabled: true,
        createdAt: true, updatedAt: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');

    const [notes, tasks, projects, canvas, audioUsage, syncOps] = await Promise.all([
      this.prisma.note.count({ where: { userId: id } }),
      this.prisma.task.count({ where: { userId: id } }),
      this.prisma.project.count({ where: { userId: id } }),
      this.prisma.canvasSession.count({ where: { userId: id } }),
      this.prisma.note.aggregate({
        where: { userId: id, transcriptionStatus: 'completed' },
        _sum: { audioDurationSeconds: true },
      }),
      this.prisma.syncOperation.count({ where: { userId: id } }),
    ]);

    return {
      ...user,
      stats: {
        notes, tasks, projects, canvas,
        audioSecondsUsed: audioUsage._sum.audioDurationSeconds ?? 0,
        syncOperations: syncOps,
      },
    };
  }

  async updateUser(id: string, data: { plan?: string; role?: string; isDisabled?: boolean }) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash: _pw, ...rest } = await this.prisma.user.update({
      where: { id },
      data,
    });
    return rest;
  }

  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.delete({ where: { id } });
  }

  async listErrors(params: { page: number; limit: number; resolved?: boolean }) {
    const { page, limit, resolved } = params;
    const skip = (page - 1) * limit;
    const where = resolved !== undefined ? { resolved } : {};

    const [errors, total] = await Promise.all([
      this.prisma.appError.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.appError.count({ where }),
    ]);

    return { errors, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async resolveError(id: string) {
    return this.prisma.appError.update({ where: { id }, data: { resolved: true } });
  }

  async purgeOldErrors() {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await this.prisma.appError.deleteMany({
      where: { createdAt: { lt: cutoff }, resolved: true },
    });
    return { deleted: result.count };
  }

  async listLogs(params: {
    page: number;
    limit: number;
    slowOnly?: boolean;
    errorsOnly?: boolean;
    path?: string;
  }) {
    const { page, limit, slowOnly, errorsOnly, path } = params;
    const skip = (page - 1) * limit;

    const where = {
      ...(slowOnly && { duration: { gt: 500 } }),
      ...(errorsOnly && { statusCode: { gte: 400 } }),
      ...(path && { path: { contains: path } }),
    };

    const [logs, total] = await Promise.all([
      this.prisma.requestLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.requestLog.count({ where }),
    ]);

    return { logs, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async purgeOldLogs() {
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const result = await this.prisma.requestLog.deleteMany({
      where: { createdAt: { lt: cutoff } },
    });
    return { deleted: result.count };
  }

  async listTickets(params: {
    page: number;
    limit: number;
    status?: string;
    priority?: string;
  }) {
    const { page, limit, status, priority } = params;
    const skip = (page - 1) * limit;
    const where = {
      ...(status && { status }),
      ...(priority && { priority }),
    };

    const [tickets, total] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          responses: { orderBy: { createdAt: 'asc' } },
        },
      }),
      this.prisma.supportTicket.count({ where }),
    ]);

    return { tickets, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getTicket(id: string) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        responses: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async respondToTicket(id: string, adminId: string, content: string) {
    const ticket = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return this.prisma.ticketResponse.create({
      data: { ticketId: id, authorId: adminId, content, isAdminResponse: true },
    });
  }

  async updateTicket(id: string, data: { status?: string; priority?: string }) {
    const ticket = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return this.prisma.supportTicket.update({ where: { id }, data });
  }
}
