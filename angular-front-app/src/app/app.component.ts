import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-badge">C</span>
          <span>Conférences
            <small>Keynotes manager</small>
          </span>
        </div>

        <nav class="side-nav">
          <div class="nav-label">Navigation</div>
          <a routerLink="/dashboard" routerLinkActive="active">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
                <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
                <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
                <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
              </svg>
            </span>
            Tableau de bord
          </a>
          <a routerLink="/keynotes" routerLinkActive="active">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z"></path>
                <path d="M19 11a7 7 0 0 1-14 0"></path>
                <path d="M12 18v4"></path>
                <path d="M8 22h8"></path>
              </svg>
            </span>
            Keynotes
          </a>
          <a routerLink="/conferences" routerLinkActive="active">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="5" width="18" height="16" rx="2.5"></rect>
                <path d="M8 3v4M16 3v4M3 11h18"></path>
                <path d="M8 15h3M8 18h6"></path>
              </svg>
            </span>
            Conférences
          </a>
        </nav>

        <div class="sidebar-footer">
          @if (auth.authenticated) {
            <div class="user-card">
              <span class="avatar">{{ initials }}</span>
              <div class="user-meta">
                <strong>{{ auth.username }}</strong>
                <span>{{ auth.roles.length ? auth.roles[0] : 'Utilisateur' }} · connecté</span>
              </div>
            </div>
            <button class="btn btn-ghost" style="width: 100%;" (click)="auth.logout()">
              Déconnexion
            </button>
          } @else {
            <button class="btn" style="width: 100%;" (click)="auth.login()">
              Connexion Keycloak
            </button>
          }
        </div>
      </aside>

      <div class="main">
        <header class="topbar">
          <div>
            <div class="topbar-title">Gestion des conférences</div>
            <div class="topbar-sub">Architecture microservices · Spring Cloud &amp; Angular</div>
          </div>
          <div class="topbar-actions">
            <span class="status-pill"><span class="status-dot"></span><span>Services connectés</span></span>
            @if (auth.authenticated) {
              <span class="avatar sm" [title]="auth.username">{{ initials }}</span>
            } @else {
              <button class="btn btn-outline btn-sm" (click)="auth.login()">Connexion</button>
            }
          </div>
        </header>

        <main class="container">
          @if (auth.initError) {
            <div class="alert alert-info">
              Keycloak est injoignable : l'interface fonctionne en mode local simplifié.
              Démarrez Keycloak (docker compose) pour activer la connexion OAuth2/OIDC.
            </div>
          }
          <router-outlet></router-outlet>
        </main>

        <footer>
          Examen Systèmes Distribués — GLSID 3 / II-BDCC 3 — Architecture microservices Spring Cloud &amp; Angular
        </footer>
      </div>
    </div>
  `
})
export class AppComponent {
  readonly auth = inject(AuthService);

  get initials(): string {
    const username = this.auth.username;
    return username ? username.slice(0, 2).toUpperCase() : 'US';
  }
}
