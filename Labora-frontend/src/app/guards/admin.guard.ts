import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isTokenExpired } from './token.util';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (!token || isTokenExpired(token)) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return router.createUrlTree(['/']);
  }

  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user?.role === 'Admin') {
      return true;
    }
  } catch {
    return router.createUrlTree(['/']);
  }

  return router.createUrlTree(['/dashboard']);
};
