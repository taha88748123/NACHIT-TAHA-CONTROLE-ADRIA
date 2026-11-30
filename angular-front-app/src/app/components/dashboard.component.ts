import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../services/api.service';
import { Conference, Keynote } from '../services/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <h1 class="page-title">Tableau de bord</h1>
    <p class="page-subtitle">
      Vue d'ensemble des keynotes, conférences et scores calculés à partir des reviews.
    </p>

    @if (error) {
      <div class="alert alert-error">{{ error }}</div>
    }

    <div class="grid grid-3">
      <div class="card stat-card">
        <div class="stat-head">
          <div class="stat-label">Keynotes</div>
          <div class="stat-icon indigo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
              <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z"></path>
              <path d="M19 11a7 7 0 0 1-14 0M12 18v4M8 22h8"></path>
            </svg>
          </div>
        </div>
        <div class="stat-value">{{ keynotes.length }}</div>
        <a routerLink="/keynotes" class="small">Gérer les keynotes →</a>
      </div>
      <div class="card stat-card">
        <div class="stat-head">
          <div class="stat-label">Conférences</div>
          <div class="stat-icon cyan">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
              <rect x="3" y="5" width="18" height="16" rx="2.5"></rect>
              <path d="M8 3v4M16 3v4M3 11h18"></path>
            </svg>
          </div>
        </div>
        <div class="stat-value">{{ conferences.length }}</div>
        <a routerLink="/conferences" class="small">Gérer les conférences →</a>
      </div>
      <div class="card stat-card">
        <div class="stat-head">
          <div class="stat-label">Score moyen</div>
          <div class="stat-icon violet">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z"></path>
            </svg>
          </div>
        </div>
        <div class="stat-value">{{ averageScore | number:'1.2-2' }} <small>/ 5</small></div>
        <span class="muted small">Moyenne des scores des conférences notées</span>
      </div>
      <div class="card stat-card">
        <div class="stat-head">
          <div class="stat-label">Reviews</div>
          <div class="stat-icon amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
              <path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"></path>
              <path d="M8 10h8M8 14h5"></path>
            </svg>
          </div>
        </div>
        <div class="stat-value">{{ totalReviews }}</div>
        <span class="muted small">Avis collectés sur toutes les conférences</span>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <h2 style="margin: 0 0 14px; font-size: 1.1rem;">Analyse des scores</h2>
        <div class="mb">
          <div class="actions" style="justify-content: space-between;">
            <span class="small"><strong>ACADEMIQUE</strong></span>
            <span class="small">{{ academicAverage | number:'1.2-2' }} / 5</span>
          </div>
          <div style="height: 12px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-top: 6px;">
            <div style="height: 100%; border-radius: 999px; background: linear-gradient(90deg,#38bdf8,#2563eb);"
                 [style.width.%]="scorePercent(academicAverage)"></div>
          </div>
        </div>
        <div class="mb">
          <div class="actions" style="justify-content: space-between;">
            <span class="small"><strong>COMMERCIALE</strong></span>
            <span class="small">{{ commercialAverage | number:'1.2-2' }} / 5</span>
          </div>
          <div style="height: 12px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-top: 6px;">
            <div style="height: 100%; border-radius: 999px; background: linear-gradient(90deg,#4ade80,#16a34a);"
                 [style.width.%]="scorePercent(commercialAverage)"></div>
          </div>
        </div>
        <p class="muted small" style="margin-bottom: 0;">
          Moyennes calculées à partir des scores enregistrés par conference-service
          (eux-mêmes issus des reviews, arrondis à 2 décimales).
        </p>
      </div>

      <div class="card">
        <h2 style="margin: 0 0 14px; font-size: 1.1rem;">Meilleure conférence</h2>
        @if (bestConference; as best) {
          <div class="stat-value" style="font-size: 1.5rem;">{{ best.score | number:'1.2-2' }} <small class="muted">/ 5</small></div>
          <p style="margin: 8px 0 4px;"><a [routerLink]="['/conferences', best.id]">{{ best.titre }}</a></p>
          <p class="muted small">{{ best.nombreReviews }} review(s) · {{ best.type }}</p>
          <div class="stars" style="font-size: 1.3rem;">{{ stars(best.score) }}</div>
        } @else {
          <p class="muted">Aucune conférence notée pour le moment.</p>
        }
      </div>
    </div>

    <div class="card">
      <div class="actions" style="justify-content: space-between; align-items: center;">
        <h2 style="margin: 0; font-size: 1.1rem;">Conférences récentes</h2>
        <button class="btn btn-outline btn-sm" (click)="load()" [disabled]="loading">
          {{ loading ? 'Chargement…' : 'Rafraîchir' }}
        </button>
      </div>
      <div class="table-wrap mt">
        <table>
          <thead>
            <tr>
              <th>Titre</th>
              <th>Type</th>
              <th>Date</th>
              <th>Durée</th>
              <th>Inscrits</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            @for (c of conferences; track c.id) {
              <tr>
                <td><a [routerLink]="['/conferences', c.id]">{{ c.titre }}</a></td>
                <td>
                  <span class="badge" [class.badge-academique]="c.type === 'ACADEMIQUE'"
                        [class.badge-commerciale]="c.type === 'COMMERCIALE'">
                    {{ c.type }}
                  </span>
                </td>
                <td>{{ c.date }}</td>
                <td>{{ c.duree }} min</td>
                <td>{{ c.nombreInscrits }}</td>
                <td>
                  <span class="stars">{{ stars(c.score) }}</span>
                  <span class="score">{{ c.score | number:'1.2-2' }}</span>
                  <small class="muted">/5</small>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="muted">Aucune conférence. Créez-en une depuis l'onglet Conférences.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);

  keynotes: Keynote[] = [];
  conferences: Conference[] = [];
  loading = false;
  error = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    forkJoin({
      keynotes: this.api.getKeynotes(),
      conferences: this.api.getConferences()
    }).subscribe({
      next: ({ keynotes, conferences }) => {
        this.keynotes = keynotes;
        this.conferences = conferences;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message
          ?? 'Impossible de charger les données. Vérifiez que la Gateway et les services sont démarrés.';
        this.loading = false;
      }
    });
  }

  get averageScore(): number {
    return this.averageFor(this.conferences);
  }

  get academicAverage(): number {
    return this.averageFor(this.conferences.filter((c) => c.type === 'ACADEMIQUE'));
  }

  get commercialAverage(): number {
    return this.averageFor(this.conferences.filter((c) => c.type === 'COMMERCIALE'));
  }

  get totalReviews(): number {
    return this.conferences.reduce((sum, c) => sum + Number(c.nombreReviews || 0), 0);
  }

  get bestConference(): Conference | null {
    if (this.conferences.length === 0) {
      return null;
    }
    return [...this.conferences].sort((a, b) => Number(b.score) - Number(a.score))[0];
  }

  private averageFor(list: Conference[]): number {
    const scored = list.filter((c) => Number(c.score) > 0);
    if (scored.length === 0) {
      return 0;
    }
    return scored.reduce((sum, c) => sum + Number(c.score), 0) / scored.length;
  }

  scorePercent(score: number): number {
    return Math.max(0, Math.min(100, (Number(score) / 5) * 100));
  }

  stars(score: number): string {
    const rounded = Math.round(Number(score));
    return '★'.repeat(Math.max(0, Math.min(5, rounded)))
      + '☆'.repeat(Math.max(0, 5 - rounded));
  }
}
