# Setup requis (actions utilisateur)

Mise a jour : 30/11/2026.

| Service / application | Action utilisateur | Statut | Procedure |
|---|---|---|---|
| GitHub | Autoriser le push si necessaire | A verifier | `git push origin main` ; si refuse, `gh auth login` ou PAT dans le gestionnaire d'identifiants Windows |
| Docker Desktop | Demarrer Docker Desktop | Verifie (Engine 28.5.1 demarre) | Docker Desktop lance ; conteneur Keycloak operationnel |
| Browser-use / Playwright | Aucune action | Configure et utilise | Playwright 1.65 + Chromium ; captures reelles dans docs/screenshots |
| Keycloak | Aucune creation de compte cloud | Verifie | Conteneur Docker demarre, realm `conferences` importe, token OIDC teste |

## Identifiants de demonstration (temporaires)

- Utilisateur applicatif : `demo` / `demo`
- Console admin Keycloak : `admin` / `admin-demo`
- Ces identifiants sont uniquement destines a la demonstration locale. Ils ne doivent pas etre utilises en production.
