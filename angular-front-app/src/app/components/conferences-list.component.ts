import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Conference, ConferencePayload, Keynote } from '../services/models';

@Component({
  selector: 'app-conferences-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <h1 class="page-title">Conférences</h1>
    <p class="page-subtitle">
      Chaque conférence est associée à un keynote existant. Le score est la moyenne des reviews (1 à 5).
    </p>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (success) { <div class="alert alert-success">{{ success }}</div> }

    <div class="two-col">
      <div class="card">
        <div class="actions" style="justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; font-size: 1.1rem;">Liste des conférences</h2>
          <button class="btn btn-outline btn-sm" (click)="load()" [disabled]="loading">
            {{ loading ? 'Chargement…' : 'Rafraîchir' }}
          </button>
        </div>
        <div class="mt" style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
          <input type="search" [(ngModel)]="search" aria-label="Rechercher une conference"
                 placeholder="Rechercher un titre, un keynote..."
                 style="flex: 2; min-width: 200px;">
          <select [(ngModel)]="typeFilter" aria-label="Filtrer par type" style="flex: 1; min-width: 140px;">
            <option value="">Tous les types</option>
            <option value="ACADEMIQUE">ACADEMIQUE</option>
            <option value="COMMERCIALE">COMMERCIALE</option>
          </select>
          <span class="muted small">{{ filteredConferences.length }} / {{ conferences.length }}</span>
        </div>
        <div class="table-wrap mt">
          <table>
            <thead>
              <tr>
                <th>Titre</th><th>Type</th><th>Date</th><th>Durée</th>
                <th>Inscrits</th><th>Score</th><th>Keynote</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of filteredConferences; track c.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/conferences', c.id]"><strong>{{ c.titre }}</strong></a>
                    <div class="muted small">{{ c.nombreReviews }} review(s)</div>
                  </td>
                  <td>
                    <span class="badge" [class.badge-academique]="c.type === 'ACADEMIQUE'"
                          [class.badge-commerciale]="c.type === 'COMMERCIALE'">{{ c.type }}</span>
                  </td>
                  <td>{{ c.date }}</td>
                  <td>{{ c.duree }} min</td>
                  <td>{{ c.nombreInscrits }}</td>
                  <td>
                    <span class="score-pill">★ {{ c.score | number:'1.2-2' }}<small>/5</small></span>
                  </td>
                  <td>
                    @if (c.keynote) {
                      <div class="name-cell">
                        <span class="avatar sm">{{ initials(c) }}</span>
                        <div>
                          <strong>{{ c.keynote.prenom }} {{ c.keynote.nom }}</strong>
                          <span class="muted">{{ c.keynote.fonction }}</span>
                        </div>
                      </div>
                    } @else {
                      <span class="muted">Keynote #{{ c.keynoteId }}</span>
                    }
                  </td>
                  <td>
                    <div class="actions">
                      <button class="btn btn-outline btn-sm" (click)="edit(c)">Modifier</button>
                      <button class="btn btn-danger btn-sm" (click)="remove(c)">Supprimer</button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="8" class="muted">
                  {{ conferences.length === 0 ? 'Aucune conférence enregistrée.' : 'Aucun résultat pour ces filtres.' }}
                </td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2 style="margin: 0 0 16px; font-size: 1.1rem;">
          {{ editingId ? 'Modifier la conférence #' + editingId : 'Nouvelle conférence' }}
        </h2>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <div class="field full">
              <label for="titre">Titre *</label>
              <input id="titre" formControlName="titre" placeholder="Architecture des systèmes distribués">
              @if (invalid('titre')) { <span class="error">Le titre est obligatoire.</span> }
            </div>
            <div class="field">
              <label for="type">Type *</label>
              <select id="type" formControlName="type">
                <option value="ACADEMIQUE">ACADEMIQUE</option>
                <option value="COMMERCIALE">COMMERCIALE</option>
              </select>
            </div>
            <div class="field">
              <label for="date">Date *</label>
              <input id="date" type="date" formControlName="date">
              @if (invalid('date')) { <span class="error">La date est obligatoire.</span> }
            </div>
            <div class="field">
              <label for="duree">Durée (minutes) *</label>
              <input id="duree" type="number" min="0" formControlName="duree">
              @if (invalid('duree')) { <span class="error">La durée doit être positive ou nulle.</span> }
            </div>
            <div class="field">
              <label for="nombreInscrits">Nombre d'inscrits *</label>
              <input id="nombreInscrits" type="number" min="0" formControlName="nombreInscrits">
              @if (invalid('nombreInscrits')) { <span class="error">Le nombre d'inscrits doit être positif ou nul.</span> }
            </div>
            <div class="field full">
              <label for="keynoteId">Keynote associé *</label>
              <select id="keynoteId" formControlName="keynoteId">
                <option [ngValue]="null" disabled>— Choisir un keynote —</option>
                @for (k of keynotes; track k.id) {
                  <option [ngValue]="k.id">{{ k.prenom }} {{ k.nom }} — {{ k.fonction }}</option>
                }
              </select>
              @if (invalid('keynoteId')) { <span class="error">Le keynote est obligatoire.</span> }
            </div>
          </div>
          <div class="actions mt">
            <button class="btn" type="submit" [disabled]="saving">
              {{ saving ? 'Enregistrement…' : (editingId ? 'Mettre à jour' : 'Créer la conférence') }}
            </button>
            @if (editingId) {
              <button class="btn btn-outline" type="button" (click)="reset()">Annuler</button>
            }
          </div>
        </form>
        <p class="muted small mt">
          Le service vérifie via OpenFeign que le keynote existe. Si keynote-service est indisponible,
          une erreur 503 explicite est renvoyée (circuit breaker Resilience4J).
        </p>
      </div>
    </div>
  `
})
export class ConferencesListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  conferences: Conference[] = [];
  keynotes: Keynote[] = [];
  search = '';
  typeFilter = '';
  loading = false;
  saving = false;
  editingId: number | null = null;
  error = '';
  success = '';

  form = this.fb.group({
    titre: ['', Validators.required],
    type: ['ACADEMIQUE' as 'ACADEMIQUE' | 'COMMERCIALE', Validators.required],
    date: [this.today(), Validators.required],
    duree: [60, [Validators.required, Validators.min(0)]],
    nombreInscrits: [0, [Validators.required, Validators.min(0)]],
    keynoteId: [null as number | null, Validators.required]
  });

  ngOnInit(): void {
    this.load();
    this.api.getKeynotes().subscribe({
      next: (data) => { this.keynotes = data; },
      error: () => { this.error = 'Impossible de charger la liste des keynotes.'; }
    });
  }

  today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  get filteredConferences(): Conference[] {
    const q = this.search.trim().toLowerCase();
    return this.conferences.filter((c) => {
      const matchesType = !this.typeFilter || c.type === this.typeFilter;
      const keynote = c.keynote ? `${c.keynote.prenom} ${c.keynote.nom}` : '';
      const matchesText = !q || `${c.titre} ${c.type} ${keynote}`.toLowerCase().includes(q);
      return matchesType && matchesText;
    });
  }

  load(): void {
    this.loading = true;
    this.api.getConferences().subscribe({
      next: (data) => { this.conferences = data; this.loading = false; },
      error: (err) => {
        this.error = err?.error?.message ?? 'Impossible de charger les conférences.';
        this.loading = false;
      }
    });
  }

  invalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const payload: ConferencePayload = {
      titre: raw.titre ?? '',
      type: raw.type ?? 'ACADEMIQUE',
      date: raw.date ?? this.today(),
      duree: Number(raw.duree),
      nombreInscrits: Number(raw.nombreInscrits),
      keynoteId: Number(raw.keynoteId)
    };
    this.saving = true;
    this.error = '';
    this.success = '';
    const request = this.editingId
      ? this.api.updateConference(this.editingId, payload)
      : this.api.createConference(payload);

    request.subscribe({
      next: () => {
        this.success = this.editingId
          ? 'Conférence mise à jour avec succès.'
          : 'Conférence créée avec succès.';
        this.saving = false;
        this.reset();
        this.load();
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'Enregistrement impossible.';
        this.saving = false;
      }
    });
  }

  edit(conference: Conference): void {
    this.editingId = conference.id;
    this.form.setValue({
      titre: conference.titre,
      type: conference.type,
      date: conference.date,
      duree: conference.duree,
      nombreInscrits: conference.nombreInscrits,
      keynoteId: conference.keynoteId
    });
    this.success = '';
    this.error = '';
  }

  remove(conference: Conference): void {
    if (!confirm(`Supprimer la conférence « ${conference.titre} » et ses reviews ?`)) {
      return;
    }
    this.api.deleteConference(conference.id).subscribe({
      next: () => {
        this.success = 'Conférence supprimée.';
        if (this.editingId === conference.id) { this.reset(); }
        this.load();
      },
      error: (err) => { this.error = err?.error?.message ?? 'Suppression impossible.'; }
    });
  }

  reset(): void {
    this.editingId = null;
    this.form.reset({
      titre: '',
      type: 'ACADEMIQUE',
      date: this.today(),
      duree: 60,
      nombreInscrits: 0,
      keynoteId: null
    });
  }

  initials(conference: Conference): string {
    if (!conference.keynote) {
      return 'KN';
    }
    return `${conference.keynote.prenom.charAt(0)}${conference.keynote.nom.charAt(0)}`.toUpperCase();
  }

  stars(score: number): string {
    const rounded = Math.round(Number(score));
    return '★'.repeat(Math.max(0, Math.min(5, rounded)))
      + '☆'.repeat(Math.max(0, 5 - rounded));
  }
}
