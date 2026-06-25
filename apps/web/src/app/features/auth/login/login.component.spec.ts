import { TestBed } from '@angular/core/testing';
import { ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/auth/auth.service';
import type { AuthResponse } from '../../../core/auth/auth.service';
import type { User } from '@overthinking/domain';

const mockUser = { id: 'u1', name: 'Test', email: 'test@test.com' } as User;
const mockAuthResponse: AuthResponse = {
  accessToken: 'token',
  refreshToken: 'rtoken',
  user: mockUser,
};

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;
  let mockAuthService: { login: ReturnType<typeof vi.fn>; isAuthenticated: ReturnType<typeof signal<boolean>> };

  beforeEach(async () => {
    mockAuthService = {
      login: vi.fn().mockReturnValue(of(mockAuthResponse)),
      isAuthenticated: signal(false),
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent, NoopAnimationsModule],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('formulário', () => {
    it('deve criar o componente', () => {
      expect(component).toBeTruthy();
    });

    it('deve ser inválido quando vazio', () => {
      expect(component.form.invalid).toBe(true);
    });

    it('deve ser inválido com email malformado', () => {
      component.form.setValue({ email: 'nao-e-email', password: 'senha123' });
      expect(component.form.get('email')?.hasError('email')).toBe(true);
    });

    it('deve ser válido com email e senha corretos', () => {
      component.form.setValue({ email: 'user@test.com', password: 'senha123' });
      expect(component.form.valid).toBe(true);
    });

    it('campo password deve ser inválido quando vazio', () => {
      component.form.setValue({ email: 'user@test.com', password: '' });
      expect(component.form.get('password')?.hasError('required')).toBe(true);
    });
  });

  describe('onSubmit()', () => {
    it('não deve chamar login quando formulário é inválido', () => {
      component.form.setValue({ email: '', password: '' });
      component.onSubmit();
      expect(mockAuthService.login).not.toHaveBeenCalled();
    });

    it('deve chamar authService.login com email e senha', () => {
      component.form.setValue({ email: 'user@test.com', password: 'pass123' });
      component.onSubmit();
      expect(mockAuthService.login).toHaveBeenCalledWith('user@test.com', 'pass123');
    });

    it('deve navegar para /app/dashboard no sucesso', () => {
      component.form.setValue({ email: 'user@test.com', password: 'pass123' });
      component.onSubmit();
      expect(navigateSpy).toHaveBeenCalledWith(['/app/dashboard']);
    });

    it('deve resetar loading para false após sucesso', () => {
      mockAuthService.login.mockReturnValue(of(mockAuthResponse));
      component.form.setValue({ email: 'user@test.com', password: 'pass123' });
      component.onSubmit();
      expect(component.loading()).toBe(false);
    });

    it('deve exibir mensagem de erro quando login falha', () => {
      const error = { error: { message: 'Credenciais inválidas' } };
      mockAuthService.login.mockReturnValue(throwError(() => error));

      component.form.setValue({ email: 'user@test.com', password: 'wrong' });
      component.onSubmit();

      expect(component.errorMessage()).toBe('Credenciais inválidas');
      expect(component.loading()).toBe(false);
    });

    it('deve usar mensagem padrão quando erro não tem message', () => {
      mockAuthService.login.mockReturnValue(throwError(() => ({})));

      component.form.setValue({ email: 'user@test.com', password: 'wrong' });
      component.onSubmit();

      expect(component.errorMessage()).toBe('Invalid credentials. Please try again.');
    });
  });

  describe('showPassword (signal)', () => {
    it('deve iniciar como false', () => {
      expect(component.showPassword()).toBe(false);
    });

    it('deve alternar entre true e false', () => {
      component.showPassword.set(true);
      expect(component.showPassword()).toBe(true);
      component.showPassword.set(false);
      expect(component.showPassword()).toBe(false);
    });
  });
});
