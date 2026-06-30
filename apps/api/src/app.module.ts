import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { BullModule } from '@nestjs/bull';
import { redisStore } from 'cache-manager-redis-yet';
import { TerminusModule } from '@nestjs/terminus';
import { z } from 'zod';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from './modules/prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { VersioningModule } from './modules/versioning/versioning.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { NotesModule } from './modules/notes/notes.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { CanvasModule } from './modules/canvas/canvas.module';
import { SyncModule } from './modules/sync/sync.module';
import { AudioModule } from './modules/audio/audio.module';
import { AdminModule } from './modules/admin/admin.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { BillingModule } from './modules/billing/billing.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { LoggingInterceptor } from './common/logging.interceptor';
import { HealthController } from './common/health.controller';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters long'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  GROQ_API_KEY: z.string(),
  MINIO_ENDPOINT: z.string().url().default('http://localhost:9000'),
  MINIO_ROOT_USER: z.string(),
  MINIO_ROOT_PASSWORD: z.string(),
  MINIO_BUCKET_AUDIO: z.string().default('overthinking-audio'),
  FRONTEND_URL: z.string().url().default('http://localhost:4200'),
  ADMIN_URL: z.string().url().default('http://localhost:4201'),
  ALLOWED_ORIGINS: z.string().optional(),
});

@Module({
  imports: [
    ConfigModule.forRoot({ 
      isGlobal: true,
      validate: (config) => envSchema.parse(config),
    }),
    BullModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: new URL(configService.getOrThrow('REDIS_URL')).hostname,
          port: parseInt(new URL(configService.getOrThrow('REDIS_URL')).port || '6379', 10),
        },
      }),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([{
      ttl: 60,
      limit: 100,
    }]),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async (configService: ConfigService) => ({
        store: await redisStore({
          url: configService.getOrThrow('REDIS_URL'),
          ttl: 60 * 1000, // 1 minuto padrão
        }),
      }),
      inject: [ConfigService],
    }),
    TerminusModule,
    PrismaModule,
    VersioningModule,
    UsersModule,
    AuthModule,
    ProjectsModule,
    NotesModule,
    TasksModule,
    CanvasModule,
    SyncModule,
    AudioModule,
    AdminModule,
    TicketsModule,
    BillingModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
