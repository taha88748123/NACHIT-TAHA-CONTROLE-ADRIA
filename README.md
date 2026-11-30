# Gestion des conférences et des keynotes — Microservices

[![CI](https://github.com/taha88748123/NACHIT-TAHA-CONTROLE-ADRIA/actions/workflows/ci.yml/badge.svg)](https://github.com/taha88748123/NACHIT-TAHA-CONTROLE-ADRIA/actions/workflows/ci.yml)

Application web basée sur une architecture microservices pour gérer des **conférences** assurées par des **keynotes**, avec **reviews** et **score moyen**.

Projet réalisé dans le cadre de l'examen **Systèmes Distribués** — GLSID 3 / II-BDCC 3 (Pr. YOUSSFI).

- **Auteur :** NACHIT TAHA
- **Dépôt :** https://github.com/taha88748123/NACHIT-TAHA-CONTROLE-ADRIA
- **Branche :** `main`

---

## 1. Objectif fonctionnel

- CRUD complet des **keynotes** (nom, prénom, email, fonction).
- CRUD complet des **conférences** (titre, type `ACADEMIQUE`/`COMMERCIALE`, date, durée, nombre d'inscrits, keynote associé).
- Ajout / suppression de **reviews** (date, texte, note de **1 à 5**).
- Calcul automatique du **score** d'une conférence : moyenne des notes arrondie à **2 décimales**.
  Sans review, le score vaut **0.00** (aucune note inventée).
- Vérification de l'existence du keynote via **OpenFeign**, avec **circuit breaker Resilience4J**.
- Sécurité **OAuth2 / OIDC** avec **Keycloak** (Authorization Code + PKCE côté Angular, JWT validé par la Gateway).
- Documentation **OpenAPI / Swagger** des deux services métier, avec un **portail unique agrégé par la Gateway**.
- Interface **Angular premium** : barre latérale, cartes statistiques iconographiques, anneaux de score,
  avatars, recherche/filtres, analytique par type et mise en page responsive. Elle appelle **uniquement la Gateway**.

## 2. Architecture

```mermaid
flowchart TB
    Browser["Navigateur - Angular 19"] -->|"HTTP + Bearer JWT"| Gateway["gateway-service :8080"]
    Browser -.->|"OIDC Code + PKCE"| Keycloak["Keycloak :8180"]
    Gateway -->|"lb://keynote-service"| Keynote["keynote-service :8081"]
    Gateway -->|"lb://conference-service"| Conference["conference-service :8082"]
    Conference -->|"OpenFeign + Resilience4J"| Keynote
    Keynote --> DBK[("keynotes")]
    Conference --> DBC[("conferences + reviews")]
    Gateway -.-> Eureka["discovery-service :8761"]
    Keynote -.-> Eureka
    Conference -.-> Eureka
    Config["config-service :8888"] -.-> Gateway
    Config -.-> Keynote
    Config -.-> Conference
```

Détail : [`docs/architecture/architecture.md`](docs/architecture/architecture.md) et
[`docs/architecture/architecture-diagram.mmd`](docs/architecture/architecture-diagram.mmd).

### Rôle des composants

| Composant | Rôle |
|---|---|
| `discovery-service` | Eureka Server, annuaire des services (port 8761) |
| `config-service` | Spring Cloud Config Server, backend `native` sur `config-repo/` (port 8888) |
| `gateway-service` | Point d'entrée unique, routage `lb://`, CORS, validation JWT Keycloak (port 8080) |
| `keynote-service` | CRUD Keynotes, JPA, validation, OpenAPI (port 8081) |
| `conference-service` | CRUD Conférences, Reviews, calcul du score, OpenFeign vers Keynotes, Resilience4J, OpenAPI (port 8082) |
| `angular-front-app` | Interface Angular 19 : dashboard, CRUD, reviews, login/logout Keycloak |
| Keycloak | Fournisseur OAuth2/OIDC, realm `conferences` (port 8180) |
| PostgreSQL | Persistance en mode Docker (`keynotes` et `conferences`) |

## 3. Technologies et versions

| Technologie | Version |
|---|---|
| Java | 17 (Temurin) |
| Maven | 3.9.x |
| Spring Boot | 3.3.5 |
| Spring Cloud | 2023.0.3 |
| Spring Cloud Gateway | inclus dans Spring Cloud 2023.0.3 |
| Spring Cloud Config | backend `native` |
| Eureka (Netflix) | inclus dans Spring Cloud 2023.0.3 |
| OpenFeign | Spring Cloud OpenFeign |
| Resilience4J | 2.1.0 (starter Spring Cloud CircuitBreaker) |
| springdoc OpenAPI | 2.6.0 |
| Angular | 19.2.x |
| Node.js | 20+ (testé avec Node 24) |
| Keycloak | 26.0.7 |
| Base locale | H2 en mémoire |
| Base Docker | PostgreSQL 16 |
| Conteneurisation | Docker + Docker Compose |

## 4. Structure du dépôt

```text
.
├── pom.xml                     # parent Maven multi-modules
├── discovery-service/
├── config-service/
├── config-repo/                # configurations centralisées (backend native)
├── gateway-service/
├── keynote-service/
├── conference-service/
├── angular-front-app/          # Angular 19 standalone
├── docker/                     # modèle commun de Dockerfile (chaque service a aussi son Dockerfile)
├── database/                   # init PostgreSQL (2 bases)
├── keycloak/                   # realm de démonstration importé automatiquement
├── docs/
│   ├── architecture/
│   ├── screenshots/            # captures réelles de l'application
│   ├── rapport/rapport-projet.pdf
│   └── SETUP-REQUIRED.md
├── livrables/source-code.zip
├── scripts/
├── docker-compose.yml
├── .env.example
└── README.md
```

## 5. Prérequis

- **Java 17** et **Maven 3.9+**
- **Node.js 20+** et **npm**
- **Docker Desktop** (pour Keycloak et le déploiement complet)
- Ports libres : `4200`, `8080`, `8081`, `8082`, `8761`, `8888`, `8180`, `5432`

## 6. Lancement local (développement)

### 6.1 Backend

Depuis la racine, dans l'ordre (ouvrir un terminal par service) :

```bash
mvn -pl discovery-service spring-boot:run
mvn -pl config-service spring-boot:run
mvn -pl keynote-service spring-boot:run
mvn -pl conference-service spring-boot:run
mvn -pl gateway-service spring-boot:run
```

Les modules doivent d'abord être compilés si les dépendances inter-modules ne sont pas encore installées :

```bash
mvn clean package -DskipTests
```

En local, les services utilisent **H2 en mémoire** et des données de démonstration sont créées automatiquement
(3 keynotes, 3 conférences, 5 reviews).

> `config-service` et Eureka sont facultatifs pour un test rapide : les services démarrent aussi sans eux
> (`spring.config.import=optional:configserver:...`). Ils s'enregistrent dès que Eureka est disponible.

### 6.2 Mode local sans Keycloak (simplifié)

Pour tester l'API sans fournisseur d'identité, démarrer la Gateway avec :

```bash
APP_SECURITY_ENABLED=false mvn -pl gateway-service spring-boot:run
```

Sous PowerShell :

```powershell
$env:APP_SECURITY_ENABLED="false"; mvn -pl gateway-service spring-boot:run
```

Ce mode est **explicitement un mode local simplifié**. En mode Docker / normal, `APP_SECURITY_ENABLED=true`
et toutes les routes métier exigent un JWT Keycloak valide. La sécurité n'est jamais désactivée par défaut.

### 6.3 Frontend

```bash
cd angular-front-app
npm install
npm start
```

Ouvrir http://localhost:4200. Si Keycloak n'est pas démarré, l'interface affiche un bandeau « mode local simplifié ».

### 6.4 Keycloak seul (Docker)

```bash
docker compose up keycloak postgres
```

Puis se connecter sur http://localhost:4200 avec :

- **Utilisateur :** `demo`
- **Mot de passe :** `demo`

> Identifiants de **démonstration uniquement**, temporaires, à ne jamais utiliser en production.
> Console admin : http://localhost:8180 (`admin` / `admin-demo`, modifiable dans `.env`).

Le realm `conferences` est importé automatiquement depuis `keycloak/realm-conferences.json`
(client public `angular-front`, PKCE S256, rôles `ADMIN` et `USER`).

### 6.5 MCP ng-blatui pour le frontend

Le serveur MCP officiel de [ng-blatui](https://github.com/anousss007/ng-blatui) est configuré
dans [`.mcp.json`](.mcp.json) :

```bash
npx -y ng-blatui-mcp
```

Outils disponibles : `list_components`, `list_blocks`, `list_charts`, `list_templates`,
`search`, `get_docs`, `get_api` (catalogue de 282 entrées). Le MCP a été utilisé pour
explorer les templates `Dashboard` / `Admincn` et les patterns de charts/blocs.

> **Compatibilité :** `ng-blatui@1.40` exige Angular **21 ou 22** (`@angular/aria`, Tailwind v4).
> Le projet reste volontairement en **Angular 19.2** pour garantir la stabilité de la livraison.
> L'interface reprend donc les patterns visuels ng-blatui/BlatUI (sidebar, stat cards, badges,
> anneaux de score) en CSS/Angular 19 natif, sans dépendance runtime supplémentaire. Une migration
> Angular 21 + intégration complète de la librairie est possible dans une version ultérieure.

## 7. Lancement complet avec Docker Compose

```bash
mvn clean package
docker compose up --build
```

> Les Dockerfiles des services copient les JAR produits par Maven : la commande `mvn clean package`
> doit être exécutée avant `docker compose up --build`.

Arrêt :

```bash
docker compose down
```

Avec suppression des volumes PostgreSQL :

```bash
docker compose down -v
```

Variables d'environnement : copier `.env.example` vers `.env` (fichier ignoré par Git) et adapter si besoin.

## 8. URLs et ports

| Service | URL locale |
|---|---|
| Angular | http://localhost:4200 |
| Gateway (API) | http://localhost:8080 |
| Keynote Service | http://localhost:8081 |
| Conference Service | http://localhost:8082 |
| Eureka | http://localhost:8761 |
| Config Server | http://localhost:8888 |
| Keycloak | http://localhost:8180 |
| **Swagger agrégé via Gateway** | **http://localhost:8080/swagger-ui.html** |
| Swagger Keynotes (direct) | http://localhost:8081/swagger-ui.html |
| Swagger Conférences (direct) | http://localhost:8082/swagger-ui.html |
| OpenAPI JSON | http://localhost:8081/v3/api-docs · http://localhost:8082/v3/api-docs |

La Gateway expose également un **portail Swagger unique** agrégeant les contrats OpenAPI
des deux services (`/keynote-docs/v3/api-docs` et `/conference-docs/v3/api-docs`).

Routes exposées par la Gateway (JWT requis) :

- `GET/POST/PUT/DELETE /api/keynotes/**` → `keynote-service`
- `GET/POST/PUT/DELETE /api/conferences/**` → `conference-service`

## 9. Endpoints REST principaux

### Keynote Service

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/keynotes` | Liste des keynotes |
| GET | `/api/keynotes/{id}` | Détail (404 si absent) |
| POST | `/api/keynotes` | Création (201 + Location) |
| PUT | `/api/keynotes/{id}` | Modification |
| DELETE | `/api/keynotes/{id}` | Suppression (204) |

Validation : champs obligatoires, format email, longueurs maximales.

### Conference Service

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/conferences` | Liste + score + keynote (si disponible) |
| GET | `/api/conferences/{id}` | Détail + keynote via Feign |
| POST | `/api/conferences` | Création, vérifie le keynote (400 si inexistant, 503 si indisponible) |
| PUT | `/api/conferences/{id}` | Modification |
| DELETE | `/api/conferences/{id}` | Suppression en cascade des reviews |
| GET | `/api/conferences/{id}/reviews` | Liste des reviews |
| POST | `/api/conferences/{id}/reviews` | Ajout d'une review (note 1–5) + recalcul du score |
| DELETE | `/api/conferences/{id}/reviews/{reviewId}` | Suppression + recalcul du score |

Contraintes : `type` limité à `ACADEMIQUE`/`COMMERCIALE`, `duree` et `nombreInscrits` ≥ 0,
`note` entre 1 et 5, keynote existant obligatoire.

### Exemples cURL

```bash
# Keynotes
curl http://localhost:8081/api/keynotes
curl -X POST http://localhost:8081/api/keynotes \
  -H "Content-Type: application/json" \
  -d '{"nom":"ALAMI","prenom":"Sara","email":"sara.alami@example.com","fonction":"Ingénieure cloud"}'

# Conférences
curl http://localhost:8082/api/conferences
curl -X POST http://localhost:8082/api/conferences \
  -H "Content-Type: application/json" \
  -d '{"titre":"Kubernetes en pratique","type":"ACADEMIQUE","date":"2026-12-20","duree":90,"nombreInscrits":120,"keynoteId":1}'

# Review (note 1-5)
curl -X POST http://localhost:8082/api/conferences/1/reviews \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-12-21","texte":"Très bonne conférence","note":5}'
```

### Via la Gateway avec un token Keycloak

```bash
TOKEN=$(curl -s -X POST http://localhost:8180/realms/conferences/protocol/openid-connect/token \
  -d "grant_type=password" -d "client_id=angular-front" \
  -d "username=demo" -d "password=demo" | jq -r .access_token)

curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/conferences
```

Sans token, la Gateway renvoie **401**. Avec un token invalide/expiré, **401** également.

## 10. OpenFeign et Resilience4J

- `KeynoteClient` (`@FeignClient(name = "keynote-service", path = "/api/keynotes")`) utilise Eureka.
- `KeynoteGateway` encapsule l'appel avec `@CircuitBreaker(name = "keynoteClient", fallbackMethod = "fallback")`.
- Configuration : fenêtre glissante 10 appels, seuil d'échec 50 %, minimum 5 appels,
  ouverture 10 s, 3 appels autorisés en half-open.
- Un **404** keynote est traduit en **400** (référence invalide) et n'est pas compté comme panne
  (`ignore-exceptions`).
- Une indisponibilité réelle déclenche le fallback : **503 Service Unavailable** avec message explicite.
  Aucun faux keynote n'est jamais renvoyé.
- Indicateurs : `/actuator/health` et `/actuator/circuitbreakers` de `conference-service`.

## 11. Sécurité OAuth2 / OIDC

- Angular : `keycloak-js` avec **Authorization Code Flow + PKCE (S256)**.
- Intercepteur HTTP : ajoute `Authorization: Bearer <access_token>`.
- Gateway : `spring-boot-starter-oauth2-resource-server`, validation signature / émetteur / claims.
- Endpoints publics : health checks et `OPTIONS` (CORS). Routes métier protégées.
- Aucun secret Keycloak dans le code : l'URL de l'émetteur et le JWK Set sont paramétrables
  (`KEYCLOAK_ISSUER_URI`, `KEYCLOAK_JWK_SET_URI`).

## 12. Tests

### Backend

```bash
mvn clean package
```

**25 tests automatisés** (0 échec) :

- `conference-service` : calcul du score (0 review, moyenne exacte, arrondi 2 décimales),
  validation (`note` 1–5, durée/inscrits non négatifs, type obligatoire),
  comportement du circuit breaker / fallback Feign, tests MockMvc des contrôleurs
  (statuts 200/201/204/400/404, en-tête Location, JSON d'erreur).
- `keynote-service` : validation email et champs obligatoires, tests MockMvc du CRUD
  (création 201, liste, détail 404, email invalide 400, suppression 204).

Une **CI GitHub Actions** (`.github/workflows/ci.yml`) exécute `mvn clean package`,
le build Angular de production et `docker compose config` à chaque push.
Le workflow est **vert sur `main`** (badge en haut du README).
Résultats détaillés : voir la section « Tests réellement exécutés » du rapport PDF.

### Collection Postman

Une collection prête à l'emploi est fournie : `docs/postman/conferences.postman_collection.json`
(obtention du token Keycloak, CRUD, reviews, score, cas d'erreur 400).

### Frontend

```bash
cd angular-front-app
npm ci
npm run build
```

## 13. Captures d'écran

Captures réelles de l'application exécutée (dossier [`docs/screenshots/`](docs/screenshots/)) :

| Capture | Contenu |
|---|---|
| [01-dashboard.png](docs/screenshots/01-dashboard.png) | Tableau de bord Angular |
| [02-keynotes-list.png](docs/screenshots/02-keynotes-list.png) | Liste des keynotes |
| [03-keynote-created.png](docs/screenshots/03-keynote-created.png) | Création d'un keynote |
| [04-conferences-list.png](docs/screenshots/04-conferences-list.png) | Liste des conférences et scores |
| [05-conference-details.png](docs/screenshots/05-conference-details.png) | Détail d'une conférence + keynote |
| [06-reviews-and-score.png](docs/screenshots/06-reviews-and-score.png) | Reviews et score recalculé |
| [07-keycloak-login.png](docs/screenshots/07-keycloak-login.png) | Écran de connexion Keycloak |
| [08-eureka-dashboard.png](docs/screenshots/08-eureka-dashboard.png) | Services enregistrés dans Eureka |
| [09-keynote-swagger.png](docs/screenshots/09-keynote-swagger.png) | Swagger keynote-service |
| [10-conference-swagger.png](docs/screenshots/10-conference-swagger.png) | Swagger conference-service |
| [11-gateway-swagger.png](docs/screenshots/11-gateway-swagger.png) | Portail Swagger unique agrégé par la Gateway |

## 14. Livrables

- **Rapport PDF (LaTeX) :** [`docs/rapport/rapport-projet.pdf`](docs/rapport/rapport-projet.pdf)
  — source : [`docs/rapport/latex/rapport-projet.tex`](docs/rapport/latex/rapport-projet.tex)
- **Code source ZIP :** [`livrables/source-code.zip`](livrables/source-code.zip)
- **Captures d'écran :** [`docs/screenshots/`](docs/screenshots/) et archive
  [`livrables/captures-ecran.zip`](livrables/captures-ecran.zip)

## 15. Limites connues

- Les Dockerfiles backend supposent un `mvn clean package` préalable (pas de build Maven multi-stage
  pour éviter de reconstruire 5 fois les mêmes dépendances dans l'examen).
- `docker compose config` a été validé et le conteneur Keycloak a été lancé via Compose avec import
  du realm. La pile Docker complète n'a pas été démarrée sur la machine de test car les ports
  8080/8081 étaient déjà occupés par des conteneurs préexistants (GLPI, phpMyAdmin) ; les tests
  d'intégration ont donc été réalisés avec les JAR lancés localement et Keycloak sous Docker.
- Les captures d'écran ont été prises avec des ports locaux alternatifs (8091, 8092, 18080) pour
  la même raison ; les ports par défaut livrés restent 8080/8081/8082.
- Les données de démonstration sont régénérées uniquement quand les tables sont vides.
- L'authentification fine par rôle (`ADMIN`/`USER`) n'est pas encore différenciée endpoint par endpoint :
  tout utilisateur authentifié peut appeler les APIs. Les rôles sont présents dans Keycloak.
- Le mode `APP_SECURITY_ENABLED=false` est réservé au développement local et clairement signalé.
- Aucune fonctionnalité annoncée sans implémentation : les tests non exécutés sont signalés comme tels.
