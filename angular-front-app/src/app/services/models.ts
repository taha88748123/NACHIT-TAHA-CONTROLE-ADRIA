export interface Keynote {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  fonction: string;
}

export interface KeynotePayload {
  nom: string;
  prenom: string;
  email: string;
  fonction: string;
}

export interface KeynoteSummary {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  fonction: string;
}

export interface Conference {
  id: number;
  titre: string;
  type: 'ACADEMIQUE' | 'COMMERCIALE';
  date: string;
  duree: number;
  nombreInscrits: number;
  score: number;
  nombreReviews: number;
  keynoteId: number;
  keynote: KeynoteSummary | null;
  keynoteDisponible: boolean;
}

export interface ConferencePayload {
  titre: string;
  type: 'ACADEMIQUE' | 'COMMERCIALE';
  date: string;
  duree: number;
  nombreInscrits: number;
  keynoteId: number;
}

export interface Review {
  id: number;
  date: string;
  texte: string;
  note: number;
  conferenceId: number;
}

export interface ReviewPayload {
  date: string;
  texte: string;
  note: number;
}
