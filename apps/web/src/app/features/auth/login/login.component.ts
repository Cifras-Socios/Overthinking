import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatIconModule,
  ],
  template: `
    <div class="auth-container">
      <mat-card class="auth-card">
        <mat-card-header>
          <mat-card-title>
            <div class="brand">
              <mat-icon>cloud_sync</mat-icon>
              <span>Overthinking</span>
            </div>
          </mat-card-title>
          <mat-card-subtitle>Precision in Darkness</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input
                matInput
                type="email"
                formControlName="email"
                placeholder="developer@overthinking.app"
                autocomplete="email"
              />
              <mat-icon matPrefix>email</mat-icon>
              @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                <mat-error>Email is required</mat-error>
              }
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <mat-error>Please enter a valid email</mat-error>
              }
            </mat-form-field>

            <div class="password-label-row">
              <span class="password-label">Password</span>
              <a class="forgot-link" href="#" (click)="$event.preventDefault()">Forgot password?</a>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input
                matInput
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="current-password"
              />
              <mat-icon matPrefix>lock</mat-icon>
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="showPassword.set(!showPassword())"
              >
                <mat-icon>{{ showPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                <mat-error>Password is required</mat-error>
              }
            </mat-form-field>

            @if (errorMessage()) {
              <div class="error-banner">
                <mat-icon>error</mat-icon>
                <span>{{ errorMessage() }}</span>
              </div>
            }

            <button
              mat-raised-button
              color="primary"
              type="submit"
              class="full-width submit-btn"
              [disabled]="loading() || form.invalid"
            >
              @if (loading()) {
                <mat-progress-spinner diameter="20" mode="indeterminate" />
              } @else {
                Login
              }
            </button>
          </form>
        </mat-card-content>

        <mat-card-actions>
          <p class="register-link">
            Don't have an account?
            <a mat-button color="primary" routerLink="/auth/register">Create account</a>
          </p>
        </mat-card-actions>
      </mat-card>

      <div class="offline-notice">
        <mat-icon class="notice-icon">info</mat-icon>
        <span>You need internet connection to login for the first time.</span>
      </div>
    </div>
  `,
  styles: [
    `
    .auth-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: radial-gradient(ellipse at center, rgba(103,80,164,0.15) 0%, #09090b 70%);
      padding: 16px;
      gap: 16px;
    }

    .auth-card {
      width: 100%;
      max-width: 420px;
      padding: 24px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 24px;
      font-weight: 700;
    }

    .brand mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #a78bfa;
    }

    mat-card-header {
      margin-bottom: 24px;
    }

    mat-card-title {
      margin-bottom: 8px;
    }

    .full-width {
      width: 100%;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .password-label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: -4px;
    }

    .password-label {
      font-size: 12px;
      color: rgba(255,255,255,0.6);
    }

    .forgot-link {
      font-size: 12px;
      color: #a78bfa;
      text-decoration: none;
    }

    .forgot-link:hover {
      color: #c4b5fd;
      text-decoration: underline;
    }

    .error-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: rgba(244, 67, 54, 0.1);
      border: 1px solid rgba(244, 67, 54, 0.3);
      border-radius: 4px;
      color: #f44336;
      font-size: 14px;
    }

    .submit-btn {
      margin-top: 8px;
      height: 48px;
    }

    .register-link {
      text-align: center;
      width: 100%;
      margin: 0;
      color: rgba(255,255,255,0.6);
      font-size: 14px;
    }

    mat-card-actions {
      padding-top: 16px;
    }

    .offline-notice {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      max-width: 420px;
      padding: 12px 16px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 8px;
      font-size: 13px;
      color: rgba(255,255,255,0.6);
    }

    .notice-icon {
      color: #34d399;
      font-size: 20px;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }
  `,
  ],
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    const { email, password } = this.form.value as {
      email: string;
      password: string;
    };

    this.authService.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/app/dashboard']);
      },
      error: (err: { error?: { message?: string } }) => {
        this.loading.set(false);
        this.errorMessage.set(
          err?.error?.message ?? 'Invalid credentials. Please try again.',
        );
      },
    });
  }
}
