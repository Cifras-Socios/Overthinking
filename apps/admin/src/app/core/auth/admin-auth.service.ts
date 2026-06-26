import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import type { User } from '@overthinking/domain';

interface AuthResponse {
  user: User & { role: string };
  accessToken: string;
}

const TOKEN_KEY = 'admin_token';
const USER_KEY  = 'admin_user';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly http   = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _user = signal<(User & { role: string }) | null>(this.loadUser());

  readonly currentUser  = this._user.asReadonly();
  readonly isAdmin      = computed(() => this._user()?.role === 'admin');
  readonly accessToken  = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  login(email: string, password: string) {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(
      tap(res => {
        localStorage.setItem(TOKEN_KEY, res.accessToken);
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this.accessToken.set(res.accessToken);
        this._user.set(res.user);
      }),
    );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._user.set(null);
    this.accessToken.set(null);
    this.router.navigate(['/login']);
  }

  private loadUser(): (User & { role: string }) | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
