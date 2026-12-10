import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Only lets administrators into the quiz management screens.
 * This is a UX guard: the API enforces the same rule with the AdminOnly policy.
 */
export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.hasValidSession()) {
    return router.createUrlTree(['/auth/login']);
  }

  if (!authService.isAdmin()) {
    return router.createUrlTree(['/quizzes']);
  }

  return true;
};
