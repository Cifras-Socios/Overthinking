import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="login-wrap">
      <div class="login-card">
        <div class="login-logo">
          <span class="material-symbols-outlined" style="font-size:36px;color:var(--accent)">neurology</span>
          <h1>Overthinking Admin</h1>
        </div>

        @if (error()) {
          <div class="alert">
            <span class="material-symbols-outlined" style="font-size:16px">error</span>
            {{ error() }}
          </div>
        }

        <form (ngSubmit)="submit()" class="login-form">
          <div class="form-field">
            <label for="email">Email</label>
            <input
              id="email"
              class="input"
              type="email"
              [(ngModel)]="email"
              name="email"
              placeholder="admin@example.com"
              autocomplete="email"
              required
            />
          </div>

          <div class="form-field">
            <label for="password">Password</label>
            <input
              id="password"
              class="input"
              type="password"
              [(ngModel)]="password"
              name="password"
              placeholder="••••••••"
              autocomplete="current-password"
              required
            />
          </div>

          <button class="btn btn-primary" type="submit" [disabled]="loading()" style="width:100%;justify-content:center">
            @if (loading()) {
              <span class="material-symbols-outlined loading-spinner" style="font-size:16px">progress_activity</span>
            }
            Sign in
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg);
      padding: 20px;
    }

    .login-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      padding: 40px;
      width: 100%;
      max-width: 380px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .login-logo {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      text-align: center;

      h1 { font-size: 20px; font-weight: 700; color: var(--text); }
    }

    .alert {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: var(--red-s);
      border: 1px solid oklch(0.65 0.22 25 / 0.2);
      border-radius: var(--r-sm);
      color: var(--red);
      font-size: 13px;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
  `],
})
export class LoginComponent {
  private readonly auth   = inject(AdminAuthService);
  private readonly router = inject(Router);

  email    = '';
  password = '';
  readonly loading = signal(false);
  readonly error   = signal('');

  submit() {
    if (!this.email || !this.password || this.loading()) return;
    this.loading.set(true);
    this.error.set('');

    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        if (res.user.role !== 'admin') {
          this.auth.logout();
          this.error.set('Access denied. This account does not have admin privileges.');
          this.loading.set(false);
          return;
        }
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.error.set('Invalid credentials. Please try again.');
        this.loading.set(false);
      },
    });
  }
}
