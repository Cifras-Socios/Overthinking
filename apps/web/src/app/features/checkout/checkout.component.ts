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
import { AuthService } from '../../core/auth/auth.service';
import { environment } from '../../../environments/environment';

function passwordMatchValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password && confirm && password !== confirm
      ? { passwordMismatch: true }
      : null;
  };
}

function digitsOnly(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '');
}

function cpfValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const cpf = digitsOnly(control.value);
    if (!cpf) return null;
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return { cpf: true };
    const digits = cpf.split('').map(Number);
    for (let t = 9; t < 11; t++) {
      let sum = 0;
      for (let i = 0; i < t; i++) sum += digits[i] * (t + 1 - i);
      let check = (sum * 10) % 11;
      if (check === 10) check = 0;
      if (check !== digits[t]) return { cpf: true };
    }
    return null;
  };
}

function cardNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const num = digitsOnly(control.value);
    if (!num) return null;
    if (num.length < 13 || num.length > 19) return { card: true };
    let sum = 0;
    let alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let n = Number(num[i]);
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0 ? null : { card: true };
  };
}

function expiryValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const v = digitsOnly(control.value);
    if (!v) return null;
    if (v.length !== 4) return { expiry: true };
    const month = Number(v.slice(0, 2));
    const year = 2000 + Number(v.slice(2, 4));
    if (month < 1 || month > 12) return { expiry: true };
    const now = new Date();
    const lastDay = new Date(year, month, 0, 23, 59, 59);
    return lastDay < now ? { expiry: true } : null;
  };
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="checkout-container">
      <header class="checkout-top-bar">
        <button type="button" routerLink="/" class="back-btn" aria-label="Voltar">
          <span class="material-symbols-outlined" style="font-size:20px">arrow_back</span>
        </button>
        <span class="top-bar-title">Overthinking</span>
        <span class="top-bar-spacer"></span>
      </header>

      <div class="checkout-scroll">
        <div class="checkout-grid">
          <!-- Order summary -->
          <aside class="summary-card">
            <div class="summary-badge">Plano selecionado</div>
            <h2 class="summary-plan">Premium</h2>
            <div class="summary-price">
              <span class="summary-amount">R$9,90</span>
              <span class="summary-period">/mês</span>
            </div>
            <div class="summary-trial">
              <span class="material-symbols-outlined" style="font-size:18px">check_circle</span>
              7 dias grátis — você só é cobrado depois do período de teste.
            </div>
            <ul class="summary-features">
              <li><span class="material-symbols-outlined fi">check</span> Sincronização na nuvem</li>
              <li><span class="material-symbols-outlined fi">check</span> Transcrição de áudio</li>
              <li><span class="material-symbols-outlined fi">check</span> Tarefas, projetos e canvas ilimitados</li>
              <li><span class="material-symbols-outlined fi">check</span> Exportação e suporte prioritário</li>
            </ul>
            <p class="summary-note">Cancele quando quiser durante o teste.</p>
          </aside>

          <!-- Contracting form -->
          <div class="form-card">
            <div class="page-title">
              <h1>Finalizar contratação</h1>
              <p>Crie sua conta e ative o Premium com 7 dias grátis.</p>
            </div>

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <section class="form-section">
                <h3 class="section-label">Sua conta</h3>

                <div class="field-group">
                  <label class="field-label">Nome completo</label>
                  <div class="input-wrapper">
                    <span class="material-symbols-outlined input-icon">person</span>
                    <input class="field-input" formControlName="name" placeholder="João da Silva" autocomplete="name" />
                  </div>
                  @if (showError('name', 'required')) {
                    <span class="field-error">Nome é obrigatório</span>
                  }
                </div>

                <div class="field-group">
                  <label class="field-label">Email</label>
                  <div class="input-wrapper">
                    <span class="material-symbols-outlined input-icon">mail</span>
                    <input class="field-input" type="email" formControlName="email" placeholder="nome@exemplo.com" autocomplete="email" />
                  </div>
                  @if (showError('email', 'required')) {
                    <span class="field-error">Email é obrigatório</span>
                  }
                  @if (showError('email', 'email')) {
                    <span class="field-error">Informe um email válido</span>
                  }
                </div>

                <div class="field-row">
                  <div class="field-group">
                    <label class="field-label">Senha</label>
                    <div class="input-wrapper">
                      <span class="material-symbols-outlined input-icon">lock</span>
                      <input class="field-input" [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="new-password" />
                      <button type="button" class="toggle-visibility" aria-label="Mostrar senha" (click)="showPassword.set(!showPassword())">
                        <span class="material-symbols-outlined" style="font-size:18px">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
                      </button>
                    </div>
                    @if (showError('password', 'required')) {
                      <span class="field-error">Senha é obrigatória</span>
                    }
                    @if (showError('password', 'minlength')) {
                      <span class="field-error">Mínimo de 8 caracteres</span>
                    }
                  </div>

                  <div class="field-group">
                    <label class="field-label">Confirmar senha</label>
                    <div class="input-wrapper">
                      <span class="material-symbols-outlined input-icon">lock_reset</span>
                      <input class="field-input" [type]="showPassword() ? 'text' : 'password'" formControlName="confirmPassword" autocomplete="new-password" />
                    </div>
                    @if (form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched) {
                      <span class="field-error">As senhas não coincidem</span>
                    }
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label">CPF</label>
                  <div class="input-wrapper">
                    <span class="material-symbols-outlined input-icon">badge</span>
                    <input class="field-input" formControlName="cpf" placeholder="000.000.000-00" inputmode="numeric" (input)="onCpfInput($event)" />
                  </div>
                  @if (showError('cpf', 'required')) {
                    <span class="field-error">CPF é obrigatório</span>
                  }
                  @if (showError('cpf', 'cpf')) {
                    <span class="field-error">CPF inválido</span>
                  }
                </div>
              </section>

              <section class="form-section">
                <h3 class="section-label">
                  Pagamento
                  <span class="secure-badge"><span class="material-symbols-outlined" style="font-size:14px">lock</span> Seguro</span>
                </h3>

                <div class="field-group">
                  <label class="field-label">Nome no cartão</label>
                  <div class="input-wrapper">
                    <span class="material-symbols-outlined input-icon">credit_card</span>
                    <input class="field-input" formControlName="holderName" placeholder="Como impresso no cartão" autocomplete="cc-name" />
                  </div>
                  @if (showError('holderName', 'required')) {
                    <span class="field-error">Nome no cartão é obrigatório</span>
                  }
                </div>

                <div class="field-group">
                  <label class="field-label">Número do cartão</label>
                  <div class="input-wrapper">
                    <span class="material-symbols-outlined input-icon">credit_card</span>
                    <input class="field-input" formControlName="cardNumber" placeholder="0000 0000 0000 0000" inputmode="numeric" autocomplete="cc-number" (input)="onCardInput($event)" />
                  </div>
                  @if (showError('cardNumber', 'required')) {
                    <span class="field-error">Número do cartão é obrigatório</span>
                  }
                  @if (showError('cardNumber', 'card')) {
                    <span class="field-error">Número do cartão inválido</span>
                  }
                </div>

                <div class="field-row">
                  <div class="field-group">
                    <label class="field-label">Validade</label>
                    <div class="input-wrapper">
                      <span class="material-symbols-outlined input-icon">calendar_month</span>
                      <input class="field-input" formControlName="expiry" placeholder="MM/AA" inputmode="numeric" autocomplete="cc-exp" (input)="onExpiryInput($event)" />
                    </div>
                    @if (showError('expiry', 'required')) {
                      <span class="field-error">Obrigatório</span>
                    }
                    @if (showError('expiry', 'expiry')) {
                      <span class="field-error">Validade inválida</span>
                    }
                  </div>

                  <div class="field-group">
                    <label class="field-label">CVV</label>
                    <div class="input-wrapper">
                      <span class="material-symbols-outlined input-icon">password</span>
                      <input class="field-input" formControlName="cvv" placeholder="000" inputmode="numeric" autocomplete="cc-csc" maxlength="4" (input)="onCvvInput($event)" />
                    </div>
                    @if (showError('cvv', 'required')) {
                      <span class="field-error">Obrigatório</span>
                    }
                    @if (showError('cvv', 'pattern')) {
                      <span class="field-error">CVV inválido</span>
                    }
                  </div>
                </div>

                @if (!isProd) {
                  <p class="test-hint">
                    Modo teste: use <strong>4242 4242 4242 4242</strong> para aprovar e
                    <strong>4000 0000 0000 0002</strong> para simular recusa.
                  </p>
                }
              </section>

              @if (errorMessage()) {
                <div class="error-banner">
                  <span class="material-symbols-outlined" style="font-size:18px;flex-shrink:0">error</span>
                  <span>{{ errorMessage() }}</span>
                </div>
              }

              <button type="submit" class="submit-btn" [disabled]="loading() || form.invalid">
                @if (loading()) {
                  <span class="material-symbols-outlined" style="animation:spin 0.6s linear infinite;font-size:20px">progress_activity</span>
                } @else {
                  Começar teste grátis de 7 dias
                }
              </button>

              <p class="legal-note">
                Ao continuar você concorda com os Termos. Você não será cobrado durante o teste.
              </p>
            </form>

            <p class="login-link">
              Já tem conta? <a routerLink="/auth/login">Entrar</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    .checkout-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--ot-background);
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .checkout-top-bar {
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
    }

    .top-bar-spacer { width: 40px; }

    .checkout-scroll {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 32px 24px;
      overflow-y: auto;
    }

    .checkout-grid {
      width: 100%;
      max-width: 920px;
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 24px;
      align-items: start;
    }

    @media (max-width: 800px) {
      .checkout-grid { grid-template-columns: 1fr; }
    }

    /* Summary */
    .summary-card {
      background: var(--ot-surface-container-high);
      border: 1px solid var(--ot-primary);
      border-radius: 16px;
      padding: 28px;
      position: sticky;
      top: 88px;
      box-shadow: 0 8px 40px oklch(from var(--accent) l c h / 0.08);
    }

    @media (max-width: 800px) {
      .summary-card { position: static; }
    }

    .summary-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--ot-primary);
      margin-bottom: 8px;
    }

    .summary-plan {
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 8px;
    }

    .summary-price {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 16px;
    }

    .summary-amount {
      font-size: 34px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .summary-period { font-size: 14px; color: var(--ot-on-surface-variant); }

    .summary-trial {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      font-size: 13px;
      line-height: 1.4;
      color: var(--ot-on-surface);
      background: var(--ot-surface-container);
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 16px;
    }

    .summary-trial .material-symbols-outlined { color: var(--ot-primary); flex-shrink: 0; }

    .summary-features {
      list-style: none;
      padding: 0;
      margin: 0 0 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .summary-features li {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--ot-on-surface);
    }

    .fi { font-size: 16px; color: var(--ot-primary); flex-shrink: 0; }

    .summary-note {
      font-size: 12px;
      color: var(--ot-on-surface-variant);
      margin: 0;
    }

    /* Form */
    .form-card {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 32px;
    }

    .page-title { margin-bottom: 24px; }

    .page-title h1 {
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 6px;
    }

    .page-title p {
      font-size: 14px;
      color: var(--ot-on-surface-variant);
      margin: 0;
    }

    form { display: flex; flex-direction: column; gap: 24px; }

    .form-section { display: flex; flex-direction: column; gap: 16px; }

    .section-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--ot-on-surface-variant);
      margin: 0;
      padding-bottom: 4px;
      border-bottom: 1px solid var(--ot-outline-variant);
    }

    .secure-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: auto;
      font-size: 11px;
      font-weight: 600;
      text-transform: none;
      letter-spacing: 0;
      color: var(--ot-tertiary);
    }

    .field-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }

    @media (max-width: 480px) {
      .field-row { grid-template-columns: 1fr; }
    }

    .field-group { display: flex; flex-direction: column; gap: 6px; }

    .field-label { font-size: 14px; font-weight: 500; color: var(--ot-on-surface); }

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

    .input-icon { color: var(--ot-on-surface-variant); font-size: 18px; flex-shrink: 0; }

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

    .field-input::placeholder { color: var(--ot-on-surface-variant); }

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

    .field-error { color: var(--ot-error); font-size: 12px; }

    .test-hint {
      font-size: 12px;
      color: var(--ot-on-surface-variant);
      background: var(--ot-surface-container-high);
      border: 1px dashed var(--ot-outline-variant);
      border-radius: 8px;
      padding: 10px 12px;
      margin: 0;
      line-height: 1.5;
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
      min-height: 48px;
      width: 100%;
      border: 0;
      border-radius: 8px;
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      font: inherit;
      font-size: 15px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.2s, opacity 0.2s;
    }

    .submit-btn:hover:not(:disabled) { background: var(--ot-primary-fixed-dim); }

    .submit-btn:disabled {
      cursor: not-allowed;
      background: oklch(from var(--accent) l c h / 0.40);
      color: var(--ot-on-primary-container);
    }

    .legal-note {
      font-size: 12px;
      color: var(--ot-on-surface-variant);
      text-align: center;
      margin: 0;
    }

    .login-link {
      text-align: center;
      margin: 24px 0 0;
      color: var(--ot-on-surface-variant);
      font-size: 14px;
    }

    .login-link a { color: var(--ot-primary); font-weight: 600; text-decoration: none; }
    .login-link a:hover { color: var(--ot-primary-fixed-dim); }
  `,
  ],
})
export class CheckoutComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly isProd = environment.production;

  readonly form: FormGroup = this.fb.group(
    {
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      cpf: ['', [Validators.required, cpfValidator()]],
      holderName: ['', Validators.required],
      cardNumber: ['', [Validators.required, cardNumberValidator()]],
      expiry: ['', [Validators.required, expiryValidator()]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    },
    { validators: passwordMatchValidator() },
  );

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  showError(control: string, error: string): boolean {
    const c = this.form.get(control);
    return !!c && c.hasError(error) && c.touched;
  }

  onCpfInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const v = el.value.replace(/\D/g, '').slice(0, 11);
    const masked = v
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
    el.value = masked;
    this.form.get('cpf')?.setValue(masked, { emitEvent: false });
  }

  onCardInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const v = el.value.replace(/\D/g, '').slice(0, 19);
    const masked = v.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
    el.value = masked;
    this.form.get('cardNumber')?.setValue(masked, { emitEvent: false });
  }

  onExpiryInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const v = el.value.replace(/\D/g, '').slice(0, 4);
    const masked = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
    el.value = masked;
    this.form.get('expiry')?.setValue(masked, { emitEvent: false });
  }

  onCvvInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const v = el.value.replace(/\D/g, '').slice(0, 4);
    el.value = v;
    this.form.get('cvv')?.setValue(v, { emitEvent: false });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const v = this.form.value as Record<string, string>;
    const expDigits = (v['expiry'] ?? '').replace(/\D/g, '');

    this.authService
      .checkout({
        name: v['name'],
        email: v['email'],
        password: v['password'],
        cpf: (v['cpf'] ?? '').replace(/\D/g, ''),
        plan: 'premium',
        card: {
          holderName: v['holderName'],
          number: (v['cardNumber'] ?? '').replace(/\D/g, ''),
          expMonth: Number(expDigits.slice(0, 2)),
          expYear: 2000 + Number(expDigits.slice(2, 4)),
          cvv: v['cvv'],
        },
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/app/dashboard']);
        },
        error: (err: { error?: { message?: string }; status?: number }) => {
          this.loading.set(false);
          this.errorMessage.set(
            err?.error?.message ??
              'Não foi possível concluir a contratação. Verifique os dados e tente novamente.',
          );
        },
      });
  }
}
