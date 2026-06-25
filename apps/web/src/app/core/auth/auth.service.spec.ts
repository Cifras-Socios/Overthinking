import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AuthService, AuthResponse } from './auth.service';
import type { User } from '@overthinking/domain';
import { environment } from '../../../environments/environment';

const mockUser: User = { id: 'u1', name: 'Test User', email: 'test@overthinking.app' } as User;
const mockResponse: AuthResponse = {
  accessToken: 'access-token-123',
  refreshToken: 'refresh-token-456',
  user: mockUser,
};

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  describe('initial state', () => {
    it('deve iniciar com currentUser nulo quando localStorage está vazio', () => {
      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
    });

    it('deve restaurar usuário do localStorage ao iniciar', () => {
      localStorage.setItem('overthinking_user', JSON.stringify(mockUser));
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideHttpClient(), provideHttpClientTesting()],
      });
      const fresh = TestBed.inject(AuthService);
      expect(fresh.currentUser()).toEqual(mockUser);
      expect(fresh.isAuthenticated()).toBe(true);
    });
  });

  describe('login()', () => {
    it('deve fazer POST para /api/auth/login com email e senha', () => {
      service.login('test@overthinking.app', 'secret').subscribe();

      const req = httpTesting.expectOne(`${environment.apiUrl}/api/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'test@overthinking.app', password: 'secret' });
      req.flush(mockResponse);
    });

    it('deve armazenar tokens e atualizar currentUser no sucesso', () => {
      let result: AuthResponse | undefined;
      service.login('test@overthinking.app', 'secret').subscribe((r) => (result = r));

      httpTesting.expectOne(`${environment.apiUrl}/api/auth/login`).flush(mockResponse);

      expect(result).toEqual(mockResponse);
      expect(localStorage.getItem('overthinking_access_token')).toBe('access-token-123');
      expect(localStorage.getItem('overthinking_refresh_token')).toBe('refresh-token-456');
      expect(service.currentUser()).toEqual(mockUser);
      expect(service.isAuthenticated()).toBe(true);
    });
  });

  describe('logout()', () => {
    it('deve limpar localStorage e definir currentUser como null', () => {
      service.currentUser.set(mockUser);
      localStorage.setItem('overthinking_access_token', 'token');
      localStorage.setItem('overthinking_refresh_token', 'rtoken');
      localStorage.setItem('overthinking_user', JSON.stringify(mockUser));

      service.logout();

      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
      expect(localStorage.getItem('overthinking_access_token')).toBeNull();
      expect(localStorage.getItem('overthinking_refresh_token')).toBeNull();
      expect(localStorage.getItem('overthinking_user')).toBeNull();
    });
  });

  describe('getAccessToken()', () => {
    it('deve retornar null quando não há token', () => {
      expect(service.getAccessToken()).toBeNull();
    });

    it('deve retornar o token armazenado', () => {
      localStorage.setItem('overthinking_access_token', 'my-token');
      expect(service.getAccessToken()).toBe('my-token');
    });
  });

  describe('refreshTokens()', () => {
    it('deve fazer POST para /api/auth/refresh com o refreshToken', () => {
      localStorage.setItem('overthinking_refresh_token', 'old-refresh');
      service.refreshTokens().subscribe();

      const req = httpTesting.expectOne(`${environment.apiUrl}/api/auth/refresh`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ refreshToken: 'old-refresh' });
      req.flush(mockResponse);
    });

    it('deve atualizar tokens no localStorage após refresh', () => {
      localStorage.setItem('overthinking_refresh_token', 'old-refresh');
      service.refreshTokens().subscribe();

      httpTesting.expectOne(`${environment.apiUrl}/api/auth/refresh`).flush(mockResponse);

      expect(localStorage.getItem('overthinking_access_token')).toBe('access-token-123');
      expect(localStorage.getItem('overthinking_refresh_token')).toBe('refresh-token-456');
    });
  });

  describe('isAuthenticated (computed)', () => {
    it('deve retornar false quando currentUser é null', () => {
      service.currentUser.set(null);
      expect(service.isAuthenticated()).toBe(false);
    });

    it('deve retornar true quando currentUser está definido', () => {
      service.currentUser.set(mockUser);
      expect(service.isAuthenticated()).toBe(true);
    });
  });
});
