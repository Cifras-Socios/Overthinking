import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { switchMap } from 'rxjs/operators';

function passwordMatchValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
  };
}

@Component({
  selector: 'app-register',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
  ],
  template: `
    <div class="auth-container">
      <header class="register-top-bar">
        <button type="button" routerLink="/auth/login" class="back-btn" aria-label="Go back">
          <span class="material-symbols-outlined" style="font-size:20px">arrow_back</span>
        </button>
        <span class="top-bar-title">Overthinking</span>
        <span class="top-bar-spacer"></span>
      </header>

      <div class="auth-scroll">
        <div class="auth-inner">
          <div class="auth-card">
          <div class="page-title">
            <h1>Create your account</h1>
            <p>Join us and start organizing your thoughts.</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="field-group">
              <label class="field-label">Full Name</label>
              <div class="input-wrapper">
                <span class="material-symbols-outlined input-icon">person</span>
              <input
                class="field-input"
                formControlName="name"
                placeholder="John Doe"
                autocomplete="name"
              />
              </div>
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <span class="field-error">Name is required</span>
              }
            </div>

            <div class="field-group">
              <label class="field-label">Email Address</label>
              <div class="input-wrapper">
                <span class="material-symbols-outlined input-icon">mail</span>
              <input
                class="field-input"
                type="email"
                formControlName="email"
                placeholder="name@example.com"
                autocomplete="email"
              />
              </div>
              @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                <span class="field-error">Email is required</span>
              }
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <span class="field-error">Please enter a valid email</span>
              }
            </div>

            <div class="field-group">
              <label class="field-label">Password</label>
              <div class="input-wrapper">
                <span class="material-symbols-outlined input-icon">lock</span>
              <input
                class="field-input"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="new-password"
              />
              <button
                type="button"
                class="toggle-visibility"
                aria-label="Toggle password visibility"
                (click)="showPassword.set(!showPassword())"
              >
                <span class="material-symbols-outlined" style="font-size:18px">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
              </button>
              </div>
              @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                <span class="field-error">Password is required</span>
              }
              @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
                <span class="field-error">Password must be at least 8 characters</span>
              }
            </div>

            <div class="field-group">
              <label class="field-label">Confirm Password</label>
              <div class="input-wrapper">
                <span class="material-symbols-outlined input-icon">lock_reset</span>
              <input
                class="field-input"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="confirmPassword"
                autocomplete="new-password"
              />
              </div>
              @if (form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched) {
                <span class="field-error">Passwords do not match</span>
              }
            </div>

            @if (errorMessage()) {
              <div class="error-banner">
                <span class="material-symbols-outlined" style="font-size:18px;flex-shrink:0">error</span>
                <span>{{ errorMessage() }}</span>
              </div>
            }

            <button
              type="submit"
              class="submit-btn"
              [disabled]="loading() || form.invalid"
            >
              @if (loading()) {
                <span class="material-symbols-outlined" style="animation:spin 0.6s linear infinite;font-size:20px">progress_activity</span>
              } @else {
                Create account
              }
            </button>
          </form>

          </div><!-- /.auth-card -->

          <p class="login-link">
            Already have an account?
            <a routerLink="/auth/login">Login</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .auth-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--ot-background);
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .register-top-bar {
      display: flex;
      align-items: center;
      padding: 8px 16px;
      border-bottom: 1px solid var(--ot-outline-variant);
      background: var(--ot-surface);
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .back-btn {
      width: 40px;
      height: 40px;
      border: 0;
      border-radius: 9999px;
      background: transparent;
      color: var(--ot-on-surface-variant);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.2s, color 0.2s;
    }

    .back-btn:hover {
      background: var(--ot-surface-container-high);
      color: var(--ot-on-surface);
    }

    .top-bar-title {
      flex: 1;
      text-align: center;
      font-size: 18px;
      font-weight: 700;
      color: var(--ot-primary);
      letter-spacing: 0;
    }

    .top-bar-spacer {
      width: 40px;
    }

    .auth-scroll {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 32px 24px;
      overflow-y: auto;
    }

    .auth-inner {
      width: 100%;
      max-width: 448px;
    }

    .auth-card {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 32px;
      margin-bottom: 16px;
    }

    .page-title {
      text-align: center;
      margin-bottom: 32px;
    }

    .page-title h1 {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 8px;
      letter-spacing: 0;
    }

    .page-title p {
      font-size: 14px;
      color: var(--ot-on-surface-variant);
      margin: 0;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field-label {
      color: var(--ot-on-surface);
      font-size: 14px;
      font-weight: 500;
    }

    .input-wrapper {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      padding: 0 12px;
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .input-wrapper:focus-within {
      border-color: var(--ot-primary);
      box-shadow: 0 0 0 2px oklch(from var(--accent) l c h / 0.25);
    }

    .input-icon {
      color: var(--ot-on-surface-variant);
      font-size: 18px;
      flex-shrink: 0;
    }

    .field-input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--ot-on-surface);
      font: inherit;
      font-size: 14px;
    }

    .field-input::placeholder {
      color: var(--ot-on-surface-variant);
    }

    .toggle-visibility {
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0;
      background: transparent;
      color: var(--ot-on-surface-variant);
      cursor: pointer;
      padding: 0;
    }

    .field-error {
      color: var(--ot-error);
      font-size: 12px;
    }

    .error-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 8px;
      color: var(--ot-error);
      font-size: 14px;
    }

    .submit-btn {
      margin-top: 12px;
      min-height: 48px;
      width: 100%;
      border: 0;
      border-radius: 8px;
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      font: inherit;
      font-size: 14px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.2s, opacity 0.2s;
    }

    .submit-btn:hover:not(:disabled) {
      background: var(--ot-primary-fixed-dim);
    }

    .submit-btn:disabled {
      cursor: not-allowed;
      background: oklch(from var(--accent) l c h / 0.40);
      color: var(--ot-on-primary-container);
    }

    .login-link {
      text-align: center;
      width: 100%;
      margin: 24px 0 0;
      color: var(--ot-on-surface-variant);
      font-size: 14px;
    }

    .login-link a {
      color: var(--ot-primary);
      font-weight: 600;
      text-decoration: none;
    }

    .login-link a:hover {
      color: var(--ot-primary-fixed-dim);
    }
  `,
  ],
})
export class RegisterComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly form: FormGroup = this.fb.group(
    {
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator() },
  );

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    const { name, email, password } = this.form.value as {
      name: string;
      email: string;
      password: string;
    };

    this.authService
      .register(name, email, password)
      .pipe(switchMap(() => this.authService.login(email, password)))
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/app/dashboard']);
        },
        error: (err: { error?: { message?: string } }) => {
          this.loading.set(false);
          this.errorMessage.set(
            err?.error?.message ?? 'Registration failed. Please try again.',
          );
        },
      });
  }
}
