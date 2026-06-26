import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, data: { title: string; description: string; priority?: string }) {
    return this.prisma.supportTicket.create({
      data: { userId, title: data.title, description: data.description, priority: data.priority ?? 'medium' },
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { responses: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async findOneByUser(userId: string, id: string) {
    const ticket = await this.prisma.supportTicket.findFirst({
      where: { id, userId },
      include: { responses: { orderBy: { createdAt: 'asc' } } },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async addResponse(userId: string, ticketId: string, content: string) {
    const ticket = await this.prisma.supportTicket.findFirst({ where: { id: ticketId, userId } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return this.prisma.ticketResponse.create({
      data: { ticketId, authorId: userId, content, isAdminResponse: false },
    });
  }
}
