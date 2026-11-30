import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Conference, Review, ReviewPayload } from '../services/models';

@Component({
  selector: 'app-conference-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <p><a routerLink="/conferences">← Retour aux conférences</a></p>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (success) { <div class="alert alert-success">{{ success }}</div> }

    @if (conference; as c) {
      <div class="detail-hero">
        <div>
          <h1 class="page-title">{{ c.titre }}</h1>
          <p class="page-subtitle">
            <span class="badge" [class.badge-academique]="c.type === 'ACADEMIQUE'"
                  [class.badge-commerciale]="c.type === 'COMMERCIALE'">{{ c.type }}</span>
            &nbsp;·&nbsp; {{ c.date }} &nbsp;·&nbsp; {{ c.duree }} minutes &nbsp;·&nbsp; {{ c.nombreInscrits }} inscrits
          </p>
        </div>
        <div class="score-donut" [style.background]="scoreGradient(c.score)">
          <span>{{ c.score | number:'1.2-2' }}<small>/ 5</small></span>
        </div>
      </div>

      <div class="two-col">
        <div>
          <div class="card">
            <div class="actions" style="justify-content: space-between; align-items: center;">
              <h2 style="margin: 0; font-size: 1.1rem;">Détails de la conférence</h2>
              <div class="score" style="font-size: 1.15rem;">
                {{ c.score | number:'1.2-2' }}<small class="muted"> /5</small>
              </div>
            </div>
            <div class="mt">
              <span class="stars" style="font-size: 1.5rem;">{{ stars(c.score) }}</span>
              <span class="muted small">({{ c.nombreReviews }} review(s) — moyenne arrondie à 2 décimales)</span>
            </div>
            <dl class="kv mt">
              <dt>Identifiant</dt><dd>#{{ c.id }}</dd>
              <dt>Titre</dt><dd>{{ c.titre }}</dd>
              <dt>Type</dt><dd>{{ c.type }}</dd>
              <dt>Date</dt><dd>{{ c.date }}</dd>
              <dt>Durée</dt><dd>{{ c.duree }} minutes</dd>
              <dt>Nombre d'inscrits</dt><dd>{{ c.nombreInscrits }}</dd>
              <dt>Score</dt><dd>{{ c.score | number:'1.2-2' }} / 5</dd>
            </dl>
          </div>

          <div class="card">
            <h2 style="margin: 0 0 14px; font-size: 1.1rem;">Keynote associé (OpenFeign)</h2>
            @if (c.keynote; as k) {
              <dl class="kv">
                <dt>Nom complet</dt><dd>{{ k.prenom }} {{ k.nom }}</dd>
                <dt>Email</dt><dd>{{ k.email }}</dd>
                <dt>Fonction</dt><dd>{{ k.fonction }}</dd>
                <dt>Identifiant</dt><dd>#{{ k.id }}</dd>
              </dl>
              <p class="muted small mt">
                Informations récupérées depuis keynote-service via OpenFeign et Eureka.
              </p>
            } @else {
              <div class="alert alert-error" style="margin: 0;">
                Le keynote #{{ c.keynoteId }} n'a pas pu être récupéré : le service keynote-service
                est indisponible (fallback Resilience4J). Aucune donnée n'est inventée.
              </div>
            }
          </div>
        </div>

        <div>
          <div class="card">
            <h2 style="margin: 0 0 14px; font-size: 1.1rem;">Reviews ({{ reviews.length }})</h2>
            <p class="muted small">Les notes vont de 1 à 5 étoiles. Le score se recalcule à chaque ajout ou suppression.</p>
            @for (r of reviews; track r.id) {
              <div class="review">
                <div class="review-head">
                  <span class="stars">{{ stars(r.note) }} <span class="muted small">{{ r.note }}/5</span></span>
                  <button class="btn btn-danger btn-sm" (click)="removeReview(r)">Supprimer</button>
                </div>
                <div style="margin-bottom: 6px;">{{ r.texte }}</div>
                <div class="muted small">Le {{ r.date }} · review #{{ r.id }}</div>
              </div>
            } @empty {
              <p class="muted">Aucune review pour cette conférence (score affiché : 0.00).</p>
            }
          </div>

          <div class="card">
            <h2 style="margin: 0 0 14px; font-size: 1.1rem;">Ajouter une review</h2>
            <form [formGroup]="reviewForm" (ngSubmit)="addReview()">
              <div class="form-grid">
                <div class="field">
                  <label for="rdate">Date *</label>
                  <input id="rdate" type="date" formControlName="date">
                  @if (reviewInvalid('date')) { <span class="error">La date est obligatoire.</span> }
                </div>
                <div class="field">
                  <label for="note">Note (1 à 5) *</label>
                  <select id="note" formControlName="note">
                    @for (n of [1,2,3,4,5]; track n) {
                      <option [ngValue]="n">{{ stars(n) }} ({{ n }}/5)</option>
                    }
                  </select>
                </div>
                <div class="field full">
                  <label for="texte">Texte *</label>
                  <textarea id="texte" rows="3" formControlName="texte"
                            placeholder="Votre retour sur la conférence…"></textarea>
                  @if (reviewInvalid('texte')) { <span class="error">Le texte est obligatoire.</span> }
                </div>
              </div>
              <button class="btn mt" type="submit" [disabled]="savingReview">
                {{ savingReview ? 'Ajout…' : 'Ajouter la review' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    } @else if (loading) {
      <div class="card muted">Chargement de la conférence…</div>
    }
  `
})
export class ConferenceDetailComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  conference: Conference | null = null;
  reviews: Review[] = [];
  loading = false;
  savingReview = false;
  error = '';
  success = '';

  reviewForm = this.fb.group({
    date: [this.today(), Validators.required],
    texte: ['', Validators.required],
    note: [4, [Validators.required, Validators.min(1), Validators.max(5)]]
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) {
        this.load(id);
      }
    });
  }

  today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  load(id: number): void {
    this.loading = true;
    this.error = '';
    this.api.getConference(id).subscribe({
      next: (data) => { this.conference = data; this.loading = false; },
      error: (err) => {
        this.error = err?.error?.message ?? 'Conférence introuvable.';
        this.loading = false;
      }
    });
    this.api.getReviews(id).subscribe({
      next: (data) => { this.reviews = data; },
      error: () => { this.reviews = []; }
    });
  }

  reviewInvalid(field: string): boolean {
    const control = this.reviewForm.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  addReview(): void {
    if (!this.conference || this.reviewForm.invalid) {
      this.reviewForm.markAllAsTouched();
      return;
    }
    const raw = this.reviewForm.getRawValue();
    const payload: ReviewPayload = {
      date: raw.date ?? this.today(),
      texte: raw.texte ?? '',
      note: Number(raw.note)
    };
    this.savingReview = true;
    this.error = '';
    this.success = '';
    this.api.addReview(this.conference.id, payload).subscribe({
      next: () => {
        this.success = 'Review ajoutée : le score de la conférence a été recalculé.';
        this.savingReview = false;
        this.reviewForm.reset({ date: this.today(), texte: '', note: 4 });
        this.load(this.conference!.id);
      },
      error: (err) => {
        this.error = err?.error?.message ?? 'Ajout de la review impossible.';
        this.savingReview = false;
      }
    });
  }

  removeReview(review: Review): void {
    if (!this.conference || !confirm('Supprimer cette review et recalculer le score ?')) {
      return;
    }
    this.api.deleteReview(this.conference.id, review.id).subscribe({
      next: () => {
        this.success = 'Review supprimée : score recalculé.';
        this.load(this.conference!.id);
      },
      error: (err) => { this.error = err?.error?.message ?? 'Suppression impossible.'; }
    });
  }

  scoreGradient(score: number): string {
    const pct = Math.max(0, Math.min(100, (Number(score) / 5) * 100));
    return `conic-gradient(#fbbf24 0% ${pct}%, rgba(148, 163, 184, .28) ${pct}% 100%)`;
  }

  stars(note: number): string {
    const n = Math.round(Number(note));
    return '★'.repeat(Math.max(0, Math.min(5, n)))
      + '☆'.repeat(Math.max(0, 5 - n));
  }
}
