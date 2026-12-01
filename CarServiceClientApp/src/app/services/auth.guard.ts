import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthServices } from './auth.services';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthServices);
  const router = inject(Router);

  return auth.hasValidSession() ? true : router.createUrlTree(['/']);
};
