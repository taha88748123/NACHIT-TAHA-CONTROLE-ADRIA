# Architecture - Conferences & Keynotes

## Vue d'ensemble

```mermaid
flowchart TB
    Browser["Navigateur - Angular 19"] -->|"HTTP + Bearer JWT"| Gateway["gateway-service\nSpring Cloud Gateway :8080"]
    Browser -.->|"OIDC Authorization Code + PKCE"| Keycloak["Keycloak 26\n:8180 / realm conferences"]

    Gateway -->|"lb://keynote-service"| Keynote["keynote-service\nSpring Boot :8081"]
    Gateway -->|"lb://conference-service"| Conference["conference-service\nSpring Boot :8082"]

    Conference -->|"OpenFeign + Resilience4J"| Keynote

    Keynote --> DBK[("PostgreSQL/H2\nkeynotes")]
    Conference --> DBC[("PostgreSQL/H2\nconferences + reviews")]

    Gateway -.->|"enregistrement / decouverte"| Eureka["discovery-service\nEureka :8761"]
    Keynote -.-> Eureka
    Conference -.-> Eureka

    Config["config-service\nSpring Cloud Config :8888"] -.->|"config-repo (native)"| Gateway
    Config -.-> Keynote
    Config -.-> Conference
    Config -.-> Eureka
```

## Flux d'une requete

1. L'utilisateur s'authentifie aupres de Keycloak (Authorization Code Flow + PKCE).
2. Angular envoie l'access token JWT en `Authorization: Bearer ...`.
3. La Gateway valide signature, emetteur et claims via OAuth2 Resource Server.
4. La Gateway route `/api/keynotes/**` et `/api/conferences/**` vers les services via Eureka (`lb://`).
5. `conference-service` verifie le keynote avec OpenFeign ; un circuit breaker Resilience4J
   (`keynoteClient`) protege l'appel et un fallback explicite renvoie 503 si le service est indisponible.
6. Le score d'une conference est la moyenne des notes de ses reviews, arrondie a 2 decimales.
7. La Gateway agrege les contrats OpenAPI des deux services dans un portail Swagger unique
   (`/swagger-ui.html`), avec des routes techniques `/keynote-docs/**` et `/conference-docs/**`.

## Ports

| Composant | Port hote |
|---|---|
| Angular (dev / Docker) | 4200 |
| Gateway | 8080 |
| Keynote | 8081 |
| Conference | 8082 |
| Keycloak | 8180 |
| Eureka | 8761 |
| Config Server | 8888 |
| PostgreSQL | 5432 |

Le diagramme source est egalement disponible dans `architecture-diagram.mmd`.
