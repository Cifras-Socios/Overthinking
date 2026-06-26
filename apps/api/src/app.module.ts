import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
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
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
