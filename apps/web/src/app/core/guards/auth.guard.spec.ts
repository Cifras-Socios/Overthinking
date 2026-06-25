import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { authGuard } from './auth.guard';
import type { User } from '@overthinking/domain';

const mockUser = { id: 'u1', name: 'Test', email: 'test@test.com' } as User;

describe('authGuard', () => {
  let mockAuthService: { isAuthenticated: ReturnType<typeof signal<boolean>> };
  let mockRouter: { createUrlTree: ReturnType<typeof vi.fn> };
  let mockUrlTree: UrlTree;

  beforeEach(() => {
    mockUrlTree = {} as UrlTree;
    mockAuthService = { isAuthenticated: signal(false) };
    mockRouter = { createUrlTree: vi.fn().mockReturnValue(mockUrlTree) };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
      ],
    });
  });

  const runGuard = (): boolean | UrlTree =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as boolean | UrlTree;

  describe('quando usuário autenticado', () => {
    it('deve retornar true', () => {
      mockAuthService.isAuthenticated.set(true);
      expect(runGuard()).toBe(true);
    });

    it('não deve redirecionar', () => {
      mockAuthService.isAuthenticated.set(true);
      runGuard();
      expect(mockRouter.createUrlTree).not.toHaveBeenCalled();
    });
  });

  describe('quando usuário não autenticado', () => {
    it('deve retornar UrlTree apontando para /auth/login', () => {
      mockAuthService.isAuthenticated.set(false);
      const result = runGuard();
      expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/auth/login']);
      expect(result).toBe(mockUrlTree);
    });

    it('não deve retornar true', () => {
      mockAuthService.isAuthenticated.set(false);
      expect(runGuard()).not.toBe(true);
    });
  });
});
