import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { PrismaService } from '../modules/prisma/prisma.service';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly prisma: PrismaService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | object = 'Internal server error';
    let errorMessage = 'Unknown error';
    let stack: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.getResponse();
    } else if (exception instanceof ZodError) {
      status = HttpStatus.BAD_REQUEST;
      message = { errors: exception.errors };
    } else if (exception instanceof Error) {
      errorMessage = exception.message;
      stack = exception.stack;
      this.logger.error(`${exception.message}`, exception.stack);
    } else {
      errorMessage = String(exception);
      this.logger.error('Unknown exception', String(exception));
    }

    if (status >= 500) {
      this.prisma.appError
        .create({
          data: {
            message: errorMessage,
            stack,
            level: 'error',
            context: {
              method: request.method,
              path: request.url,
              statusCode: status,
            },
          },
        })
        .catch(() => undefined);
    }

    response.status(status).json({
      statusCode: status,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
