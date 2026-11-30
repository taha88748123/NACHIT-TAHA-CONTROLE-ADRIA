import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.initError) {
    // Mode local simplifie : Keycloak n'est pas joignable, on laisse l'UI
    // fonctionner. Le Gateway reste seul juge de la securite des APIs.
    return true;
  }
  if (auth.authenticated) {
    return true;
  }
  auth.login();
  return false;
};
