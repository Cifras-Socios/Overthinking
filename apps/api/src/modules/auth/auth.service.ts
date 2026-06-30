import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { User } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';
import { LoginDto, RegisterDto } from '@overthinking/schemas';
import { UsersService } from '../users/users.service';
import { JwtPayload } from './jwt.strategy';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: Omit<User, 'passwordHash'>;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  private sanitizeUser(user: User): Omit<User, 'passwordHash'> {
    const { passwordHash: _pw, ...rest } = user;
    return rest;
  }

  private async generateTokens(user: User): Promise<AuthTokens> {
    const payload: JwtPayload = { sub: user.id, email: user.email };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_SECRET', 'fallback-secret'),
      expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN', '15m') as any),
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>(
        'JWT_REFRESH_SECRET',
        'fallback-refresh-secret',
      ),
      expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d') as any),
    });

    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const user = await this.usersService.create(dto);
    return this.createSession(user);
  }

  /** Issues tokens and the sanitized user for an already-persisted user. */
  async createSession(user: User): Promise<AuthResponse> {
    const tokens = await this.generateTokens(user);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcryptjs.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  async refreshTokens(
    _userId: string,
    refreshToken: string,
  ): Promise<AuthTokens> {
    // Check if refresh token is blacklisted
    const isRefreshBlacklisted = await this.cacheManager.get(`blacklist:${refreshToken}`);
    if (isRefreshBlacklisted) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'fallback-refresh-secret',
        ),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.generateTokens(user);
  }

  async logout(userId: string, accessToken: string, refreshToken: string): Promise<void> {
    // Calculate TTLs for both tokens
    let accessTtl = 0;
    let refreshTtl = 0;

    try {
      const accessPayload = this.jwtService.decode(accessToken) as { exp: number };
      accessTtl = accessPayload.exp ? Math.max(0, accessPayload.exp * 1000 - Date.now()) : 0;
    } catch {}

    try {
      const refreshPayload = this.jwtService.decode(refreshToken) as { exp: number };
      refreshTtl = refreshPayload.exp ? Math.max(0, refreshPayload.exp * 1000 - Date.now()) : 0;
    } catch {}

    // Add both tokens to blacklist
    if (accessTtl > 0) {
      await this.cacheManager.set(`blacklist:${accessToken}`, true, accessTtl);
    }
    if (refreshTtl > 0) {
      await this.cacheManager.set(`blacklist:${refreshToken}`, true, refreshTtl);
    }
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    return !!(await this.cacheManager.get(`blacklist:${token}`));
  }
}
