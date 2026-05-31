import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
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
      <header class="register-top-bar">
        <button mat-icon-button routerLink="/auth/login" class="back-btn">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <span class="top-bar-title">Overthinking</span>
        <span class="top-bar-spacer"></span>
      </header>

      <div class="auth-scroll">
        <div class="auth-inner">
          <div class="page-title">
            <h1>Create your account</h1>
            <p>Join us and start organizing your thoughts.</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Full Name</mat-label>
              <input
                matInput
                formControlName="name"
                placeholder="John Doe"
                autocomplete="name"
              />
              <mat-icon matPrefix>person</mat-icon>
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <mat-error>Name is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Address</mat-label>
              <input
                matInput
                type="email"
                formControlName="email"
                placeholder="name@example.com"
                autocomplete="email"
              />
              <mat-icon matPrefix>mail</mat-icon>
              @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                <mat-error>Email is required</mat-error>
              }
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <mat-error>Please enter a valid email</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input
                matInput
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="new-password"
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
              @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
                <mat-error>Password must be at least 8 characters</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Confirm Password</mat-label>
              <input
                matInput
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="confirmPassword"
                autocomplete="new-password"
              />
              <mat-icon matPrefix>lock_reset</mat-icon>
              @if (form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched) {
                <mat-error>Passwords do not match</mat-error>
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
                Create account
              }
            </button>
          </form>

          <p class="login-link">
            Already have an account?
            <a mat-button color="primary" routerLink="/auth/login">Login</a>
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
      background: radial-gradient(ellipse at center, rgba(103,80,164,0.15) 0%, #09090b 70%);
    }

    .register-top-bar {
      display: flex;
      align-items: center;
      padding: 8px 12px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      background: rgba(12,12,15,0.8);
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .back-btn {
      color: rgba(255,255,255,0.7);
    }

    .top-bar-title {
      flex: 1;
      text-align: center;
      font-size: 18px;
      font-weight: 700;
      color: #a78bfa;
      letter-spacing: -0.5px;
    }

    .top-bar-spacer {
      width: 40px;
    }

    .auth-scroll {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 32px 16px;
      overflow-y: auto;
    }

    .auth-inner {
      width: 100%;
      max-width: 420px;
    }

    .page-title {
      text-align: center;
      margin-bottom: 32px;
    }

    .page-title h1 {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 8px;
      letter-spacing: -0.5px;
    }

    .page-title p {
      font-size: 14px;
      color: rgba(255,255,255,0.5);
      margin: 0;
    }

    .full-width {
      width: 100%;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 8px;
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

    .login-link {
      text-align: center;
      width: 100%;
      margin: 16px 0 0;
      color: rgba(255,255,255,0.6);
      font-size: 14px;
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
