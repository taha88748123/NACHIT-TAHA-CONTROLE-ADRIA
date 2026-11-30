import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Keynote, KeynotePayload } from '../services/models';

@Component({
  selector: 'app-keynotes-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <h1 class="page-title">Keynotes</h1>
    <p class="page-subtitle">Créez, modifiez et supprimez les intervenants qui assurent les conférences.</p>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (success) { <div class="alert alert-success">{{ success }}</div> }

    <div class="two-col">
      <div class="card">
        <div class="actions" style="justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; font-size: 1.1rem;">Liste des keynotes</h2>
          <button class="btn btn-outline btn-sm" (click)="load()" [disabled]="loading">
            {{ loading ? 'Chargement…' : 'Rafraîchir' }}
          </button>
        </div>
        <div class="mt" style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
          <input type="search" [(ngModel)]="search" aria-label="Rechercher un keynote"
                 placeholder="Rechercher par nom, email ou fonction..."
                 style="flex: 1; min-width: 200px;">
          <span class="muted small">{{ filteredKeynotes.length }} / {{ keynotes.length }}</span>
        </div>
        <div class="table-wrap mt">
          <table>
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Fonction</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @for (k of filteredKeynotes; track k.id) {
                <tr>
                  <td>
                    <div class="name-cell">
                      <span class="avatar sm">{{ initials(k) }}</span>
                      <div>
                        <strong>{{ k.prenom }} {{ k.nom }}</strong>
                        <span class="muted">#{{ k.id }} · {{ k.fonction }}</span>
                      </div>
                    </div>
                  </td>
                  <td>{{ k.email }}</td>
                  <td>{{ k.fonction }}</td>
                  <td>
                    <div class="actions">
                      <button class="btn btn-outline btn-sm" (click)="edit(k)">Modifier</button>
                      <button class="btn btn-danger btn-sm" (click)="remove(k)">Supprimer</button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="muted">
                  {{ keynotes.length === 0 ? 'Aucun keynote enregistré.' : 'Aucun résultat pour cette recherche.' }}
                </td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2 style="margin: 0 0 16px; font-size: 1.1rem;">
          {{ editingId ? 'Modifier le keynote #' + editingId : 'Nouveau keynote' }}
        </h2>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <div class="field">
              <label for="nom">Nom *</label>
              <input id="nom" formControlName="nom" placeholder="YOUSSFI">
              @if (invalid('nom')) { <span class="error">Le nom est obligatoire.</span> }
            </div>
            <div class="field">
              <label for="prenom">Prénom *</label>
              <input id="prenom" formControlName="prenom" placeholder="Mohamed">
              @if (invalid('prenom')) { <span class="error">Le prénom est obligatoire.</span> }
            </div>
            <div class="field full">
              <label for="email">Email *</label>
              <input id="email" type="email" formControlName="email" placeholder="m.youssfi@example.com">
              @if (invalid('email')) { <span class="error">Un email valide est obligatoire.</span> }
            </div>
            <div class="field full">
              <label for="fonction">Fonction *</label>
              <input id="fonction" formControlName="fonction" placeholder="Professeur en systèmes distribués">
              @if (invalid('fonction')) { <span class="error">La fonction est obligatoire.</span> }
            </div>
          </div>
          <div class="actions mt">
            <button class="btn" type="submit" [disabled]="saving">
              {{ saving ? 'Enregistrement…' : (editingId ? 'Mettre à jour' : 'Créer le keynote') }}
            </button>
            @if (editingId) {
              <button class="btn btn-outline" type="button" (click)="reset()">Annuler</button>
            }
          </div>
        </form>
        <p class="muted small mt">
          Validation : nom, prénom, email (format valide) et fonction sont obligatoires.
          L'API renvoie 400 si les données sont invalides et 404 si le keynote n'existe pas.
        </p>
      </div>
    </div>
  `
})
export class KeynotesListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  keynotes: Keynote[] = [];
  search = '';
  loading = false;
  saving = false;
  editingId: number | null = null;
  error = '';
  success = '';

  form = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    fonction: ['', Validators.required]
  });

  ngOnInit(): void {
    this.load();
  }

  initials(keynote: Keynote): string {
    return `${keynote.prenom.charAt(0)}${keynote.nom.charAt(0)}`.toUpperCase();
  }

  get filteredKeynotes(): Keynote[] {
    const q = this.search.trim().toLowerCase();
    if (!q) {
      return this.keynotes;
    }
    return this.keynotes.filter((k) =>
      `${k.nom} ${k.prenom} ${k.email} ${k.fonction}`.toLowerCase().includes(q));
  }

  load(): void {
    this.loading = true;
    this.api.getKeynotes().subscribe({
      next: (data) => { this.keynotes = data; this.loading = false; },
      error: (err) => {
        this.error = err?.error?.message ?? 'Impossible de charger les keynotes.';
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
    this.saving = true;
    this.error = '';
    this.success = '';
    const payload = this.form.getRawValue() as KeynotePayload;
    const request = this.editingId
      ? this.api.updateKeynote(this.editingId, payload)
      : this.api.createKeynote(payload);

    request.subscribe({
      next: () => {
        this.success = this.editingId
          ? 'Keynote mis à jour avec succès.'
          : 'Keynote créé avec succès.';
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

  edit(keynote: Keynote): void {
    this.editingId = keynote.id;
    this.form.setValue({
      nom: keynote.nom,
      prenom: keynote.prenom,
      email: keynote.email,
      fonction: keynote.fonction
    });
    this.success = '';
    this.error = '';
  }

  remove(keynote: Keynote): void {
    if (!confirm(`Supprimer le keynote ${keynote.prenom} ${keynote.nom} ?`)) {
      return;
    }
    this.api.deleteKeynote(keynote.id).subscribe({
      next: () => {
        this.success = 'Keynote supprimé.';
        if (this.editingId === keynote.id) { this.reset(); }
        this.load();
      },
      error: (err) => { this.error = err?.error?.message ?? 'Suppression impossible.'; }
    });
  }

  reset(): void {
    this.editingId = null;
    this.form.reset({ nom: '', prenom: '', email: '', fonction: '' });
  }
}
