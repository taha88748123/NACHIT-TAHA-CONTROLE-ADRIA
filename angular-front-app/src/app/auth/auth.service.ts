import { Injectable } from '@angular/core';
import Keycloak from 'keycloak-js';
import { environment } from '../environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly keycloak = new Keycloak(environment.keycloak);
  initError = false;
  ready = false;

  async init(): Promise<void> {
    try {
      await this.keycloak.init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        checkLoginIframe: false
      });
      if (this.keycloak.authenticated) {
        setInterval(() => {
          this.keycloak.updateToken(30).catch(() => this.keycloak.login());
        }, 30000);
      }
    } catch (error) {
      this.initError = true;
      console.warn('Keycloak indisponible : mode local sans authentification front.', error);
    } finally {
      this.ready = true;
    }
  }

  get authenticated(): boolean {
    return this.keycloak.authenticated === true;
  }

  get username(): string {
    const parsed = this.keycloak.tokenParsed as Record<string, unknown> | undefined;
    return (parsed?.['preferred_username'] as string | undefined) ?? '';
  }

  get roles(): string[] {
    const parsed = this.keycloak.tokenParsed as Record<string, unknown> | undefined;
    const realmAccess = parsed?.['realm_access'] as { roles?: string[] } | undefined;
    return realmAccess?.roles ?? [];
  }

  login(): void {
    this.keycloak.login({ redirectUri: window.location.origin + '/dashboard' });
  }

  logout(): void {
    this.keycloak.logout({ redirectUri: window.location.origin });
  }

  async getToken(): Promise<string | undefined> {
    if (!this.keycloak.authenticated) {
      return undefined;
    }
    try {
      await this.keycloak.updateToken(30);
    } catch {
      return undefined;
    }
    return this.keycloak.token;
  }
}
