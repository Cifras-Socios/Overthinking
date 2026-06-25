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
    MatProgressSpinnerModule,
    MatIconModule,
  ],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <!-- Brand -->
        <div class="brand">
          <mat-icon class="brand-icon">cloud_sync</mat-icon>
          <span class="brand-name">Overthinking</span>
        </div>
        <p class="brand-tagline">Precision in Darkness</p>

        <!-- Form -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <!-- Email -->
          <div class="field-group">
            <label class="field-label">Email</label>
            <div class="input-wrapper">
              <mat-icon class="input-icon">email</mat-icon>
              <input
                class="field-input"
                type="email"
                formControlName="email"
                placeholder="developer@overthinking.app"
                autocomplete="email"
              />
            </div>
            @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
              <span class="field-error">Please enter a valid email</span>
            }
          </div>

          <!-- Password -->
          <div class="field-group">
            <div class="field-label-row">
              <label class="field-label">Password</label>
              <a class="forgot-link" href="#" (click)="$event.preventDefault()">Forgot password?</a>
            </div>
            <div class="input-wrapper">
              <mat-icon class="input-icon">lock</mat-icon>
              <input
                class="field-input"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="toggle-visibility"
                (click)="showPassword.set(!showPassword())"
              >
                <mat-icon>{{ showPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </div>
          </div>

          @if (errorMessage()) {
            <div class="error-banner">
              <mat-icon>error_outline</mat-icon>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <button
            type="submit"
            class="submit-btn"
            [disabled]="loading() || form.invalid"
          >
            @if (loading()) {
              <mat-progress-spinner diameter="20" mode="indeterminate" />
            } @else {
              Login
            }
          </button>
        </form>

        <p class="register-link">
          Don't have an account?
          <a routerLink="/auth/register">Create account</a>
        </p>
      </div>

      <div class="offline-notice">
        <div class="notice-icon-wrap">
          <mat-icon class="notice-icon">info</mat-icon>
        </div>
        <span>You need internet connection to login for the first time.</span>
      </div>
    </div>
  `,
  styles: [
    `
    :host {
      display: contents;
    }

    .auth-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: var(--ot-background);
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
      padding: 16px;
      gap: 16px;
    }

    /* Card */
    .auth-card {
      width: 100%;
      max-width: 448px;
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 32px;
    }

    /* Brand */
    .brand {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin-bottom: 6px;
    }

    .brand-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      line-height: 1;
      color: var(--ot-primary);
    }

    .brand-name {
      font-size: 26px;
      font-weight: 700;
      color: var(--ot-on-surface);
      letter-spacing: 0;
    }

    .brand-tagline {
      text-align: center;
      font-size: 13px;
      color: var(--ot-on-surface-variant);
      margin: 0 0 28px;
    }

    /* Fields */
    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field-label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .field-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--ot-secondary);
    }

    .forgot-link {
      font-size: 13px;
      color: var(--ot-primary);
      text-decoration: none;
    }

    .forgot-link:hover {
      color: var(--ot-primary-fixed-dim);
    }

    .input-wrapper {
      display: flex;
      align-items: center;
      background: var(--ot-surface-container-lowest);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      padding: 0 14px;
      height: 48px;
      gap: 10px;
      transition: border-color 0.15s;
    }

    .input-wrapper:focus-within {
      border-color: var(--ot-primary);
      box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.25);
    }

    .input-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      line-height: 1;
      color: var(--ot-outline);
      flex-shrink: 0;
    }

    .field-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--ot-on-surface);
      font-size: 14px;
      caret-color: var(--ot-primary);
    }

    .field-input::placeholder {
      color: var(--ot-outline);
    }

    .toggle-visibility {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
      color: var(--ot-outline);
      flex-shrink: 0;
    }

    .toggle-visibility mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .field-error {
      font-size: 11px;
      color: var(--ot-error);
    }

    .error-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: rgba(248, 113, 113, 0.08);
      border: 1px solid rgba(248, 113, 113, 0.25);
      border-radius: 8px;
      color: var(--ot-error);
      font-size: 13px;
    }

    .error-banner mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    /* Submit button */
    .submit-btn {
      width: 100%;
      height: 48px;
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      border: none;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s;
      margin-top: 4px;
    }

    .submit-btn:hover:not(:disabled) {
      background: var(--ot-primary-fixed-dim);
    }

    .submit-btn:disabled {
      background: rgba(167, 139, 250, 0.45);
      color: var(--ot-on-primary-container);
      cursor: not-allowed;
    }

    /* Register link */
    .register-link {
      text-align: center;
      margin: 20px 0 0;
      font-size: 13px;
      color: var(--ot-secondary);
    }

    .register-link a {
      color: var(--ot-primary);
      font-weight: 600;
      text-decoration: none;
    }

    .register-link a:hover {
      color: var(--ot-primary-fixed-dim);
    }

    /* Offline notice */
    .offline-notice {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      max-width: 448px;
      padding: 12px 16px;
      background: var(--ot-surface-container-high);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      font-size: 13px;
      color: var(--ot-on-surface-variant);
      line-height: 1.4;
    }

    .notice-icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--ot-tertiary-container);
      flex-shrink: 0;
    }

    .notice-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: var(--ot-tertiary-fixed);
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
