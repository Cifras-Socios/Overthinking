import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../environments/environment';

const PLAN_LIMIT_MESSAGES: Record<string, string> = {
  tasks:    'Free plan: 25 active tasks max. Upgrade to Premium for unlimited.',
  projects: 'Free plan: 1 project max. Upgrade to Premium for unlimited.',
  canvas:   'Free plan: 1 canvas board max. Upgrade to Premium for unlimited.',
  sync:     'Cloud sync is a Premium feature.',
  audio:    'Audio transcription is a Premium feature.',
};

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);
  const token = authService.getAccessToken();

  let modifiedReq = req;

  if (token && req.url.startsWith(environment.apiUrl)) {
    modifiedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(modifiedReq).pipe(
    catchError((error) => {
      if (error.status === 401) {
        authService.logout();
        router.navigate(['/auth/login']);
      } else if (error.status === 403 && error.error?.code === 'PLAN_LIMIT') {
        const resource = error.error?.resource as string;
        const msg = PLAN_LIMIT_MESSAGES[resource] ?? 'Upgrade to Premium to continue.';
        snackBar
          .open(msg, 'See plans', { duration: 8000, panelClass: ['snack-warn'] })
          .onAction()
          .subscribe(() => router.navigate(['/']));
      }
      return throwError(() => error);
    }),
  );
};
