import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="brand">
        <span class="brand-badge">C</span>
        <span>Conférences & Keynotes</span>
      </div>
      <nav>
        <a routerLink="/dashboard" routerLinkActive="active">Tableau de bord</a>
        <a routerLink="/keynotes" routerLinkActive="active">Keynotes</a>
        <a routerLink="/conferences" routerLinkActive="active">Conférences</a>
      </nav>
      <div class="auth-zone">
        @if (auth.authenticated) {
          <span>Connecté : <strong>{{ auth.username }}</strong></span>
          @if (auth.roles.length > 0) {
            <span class="badge badge-academique">{{ auth.roles.join(' · ') }}</span>
          }
          <button class="btn btn-ghost btn-sm" (click)="auth.logout()">Déconnexion</button>
        } @else {
          <button class="btn btn-ghost btn-sm" (click)="auth.login()">Connexion Keycloak</button>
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
  `
})
export class AppComponent {
  readonly auth = inject(AuthService);
}
