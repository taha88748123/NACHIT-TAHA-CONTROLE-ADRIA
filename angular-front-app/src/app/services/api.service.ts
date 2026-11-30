import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environment';
import {
  Conference,
  ConferencePayload,
  Keynote,
  KeynotePayload,
  Review,
  ReviewPayload
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.gatewayUrl;

  getKeynotes(): Observable<Keynote[]> {
    return this.http.get<Keynote[]>(`${this.base}/api/keynotes`);
  }

  createKeynote(payload: KeynotePayload): Observable<Keynote> {
    return this.http.post<Keynote>(`${this.base}/api/keynotes`, payload);
  }

  updateKeynote(id: number, payload: KeynotePayload): Observable<Keynote> {
    return this.http.put<Keynote>(`${this.base}/api/keynotes/${id}`, payload);
  }

  deleteKeynote(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/api/keynotes/${id}`);
  }

  getConferences(): Observable<Conference[]> {
    return this.http.get<Conference[]>(`${this.base}/api/conferences`);
  }

  getConference(id: number): Observable<Conference> {
    return this.http.get<Conference>(`${this.base}/api/conferences/${id}`);
  }

  createConference(payload: ConferencePayload): Observable<Conference> {
    return this.http.post<Conference>(`${this.base}/api/conferences`, payload);
  }

  updateConference(id: number, payload: ConferencePayload): Observable<Conference> {
    return this.http.put<Conference>(`${this.base}/api/conferences/${id}`, payload);
  }

  deleteConference(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/api/conferences/${id}`);
  }

  getReviews(conferenceId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.base}/api/conferences/${conferenceId}/reviews`);
  }

  addReview(conferenceId: number, payload: ReviewPayload): Observable<Review> {
    return this.http.post<Review>(`${this.base}/api/conferences/${conferenceId}/reviews`, payload);
  }

  deleteReview(conferenceId: number, reviewId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.base}/api/conferences/${conferenceId}/reviews/${reviewId}`);
  }
}
