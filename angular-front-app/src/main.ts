import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { environment } from './app/environment';

interface AppConfig {
  gatewayUrl?: string;
  keycloakUrl?: string;
  keycloakRealm?: string;
  keycloakClientId?: string;
}

/**
 * Configuration runtime : permet de changer les URLs sans reconstruire l'image.
 * Fichier : src/assets/config.json (copie dans dist/assets/config.json).
 */
async function loadRuntimeConfig(): Promise<void> {
  try {
    const response = await fetch('assets/config.json', { cache: 'no-store' });
    if (!response.ok) {
      return;
    }
    const config = (await response.json()) as AppConfig;
    if (config.gatewayUrl) {
      environment.gatewayUrl = config.gatewayUrl;
    }
    if (config.keycloakUrl) {
      environment.keycloak.url = config.keycloakUrl;
    }
    if (config.keycloakRealm) {
      environment.keycloak.realm = config.keycloakRealm;
    }
    if (config.keycloakClientId) {
      environment.keycloak.clientId = config.keycloakClientId;
    }
  } catch {
    console.warn('Configuration runtime indisponible, utilisation des valeurs par defaut.');
  }
}

loadRuntimeConfig()
  .then(() => bootstrapApplication(AppComponent, appConfig))
  .catch((err) => console.error(err));
