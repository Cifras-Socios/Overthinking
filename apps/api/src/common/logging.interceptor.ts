import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import type { Request, Response } from 'express';
import type { User } from '@prisma/client';
import { PrismaService } from '../modules/prisma/prisma.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<Request & { user?: User }>();
    const res = ctx.switchToHttp().getResponse<Response>();
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => this.log(req, res.statusCode, Date.now() - start),
        error: () => this.log(req, res.statusCode || 500, Date.now() - start),
      }),
    );
  }

  private log(req: Request & { user?: User }, statusCode: number, duration: number) {
    const shouldLog = duration > 500 || statusCode >= 400;
    if (!shouldLog) return;

    const path = req.path ?? req.url;
    if (path.startsWith('/admin')) return; // don't log admin monitoring calls

    this.prisma.requestLog
      .create({
        data: {
          method: req.method,
          path,
          statusCode,
          duration,
          userId: req.user?.id ?? null,
        },
      })
      .catch(() => undefined);
  }
}
