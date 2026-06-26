import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AdminAuthService } from '../auth/admin-auth.service';

export const adminInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AdminAuthService).accessToken();
  if (token) {
    return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
  }
  return next(req);
};
