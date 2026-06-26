import { ConflictException, Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';
import { RegisterDto } from '@overthinking/schemas';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(dto: RegisterDto): Promise<User> {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcryptjs.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
      },
    });
  }

  async updatePlan(id: string, plan: 'free' | 'premium'): Promise<Omit<User, 'passwordHash'>> {
    const { passwordHash: _pw, ...rest } = await this.prisma.user.update({
      where: { id },
      data: { plan },
    });
    return rest;
  }
}
