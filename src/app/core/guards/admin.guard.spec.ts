import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { adminGuard } from './admin.guard';
import { AuthService } from '../services/auth.service';

describe('adminGuard', () => {
  function runGuard(session: { valid: boolean; admin: boolean }) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { hasValidSession: () => session.valid, isAdmin: () => session.admin }
        }
      ]
    });

    const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    const router = TestBed.inject(Router);
    return { result, router };
  }

  it('should allow administrators', () => {
    const { result } = runGuard({ valid: true, admin: true });
    expect(result).toBe(true);
  });

  it('should send signed-in non-admin users to the quiz list', () => {
    const { result, router } = runGuard({ valid: true, admin: false });
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/quizzes');
  });

  it('should send anonymous or expired sessions to the login page', () => {
    const { result, router } = runGuard({ valid: false, admin: false });
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth/login');
  });
});
