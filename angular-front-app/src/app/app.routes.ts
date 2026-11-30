import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { DashboardComponent } from './components/dashboard.component';
import { KeynotesListComponent } from './components/keynotes-list.component';
import { ConferencesListComponent } from './components/conferences-list.component';
import { ConferenceDetailComponent } from './components/conference-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'keynotes', component: KeynotesListComponent, canActivate: [authGuard] },
  { path: 'conferences', component: ConferencesListComponent, canActivate: [authGuard] },
  { path: 'conferences/:id', component: ConferenceDetailComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'dashboard' }
];
