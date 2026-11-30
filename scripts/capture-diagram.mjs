import { chromium } from 'playwright';

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<style>
  body { margin: 0; font-family: 'Segoe UI', sans-serif; background: #f8fafc; }
  .canvas { width: 1500px; padding: 40px; box-sizing: border-box; }
  h1 { text-align: center; color: #0f172a; font-size: 30px; margin: 0 0 6px; }
  .sub { text-align: center; color: #64748b; margin-bottom: 34px; }
  .row { display: flex; justify-content: center; gap: 40px; align-items: stretch; margin-bottom: 32px; }
  .box { border-radius: 14px; padding: 18px 22px; min-width: 230px; text-align: center;
         box-shadow: 0 8px 24px rgba(15,23,42,.10); background: #fff; border: 2px solid #cbd5e1; }
  .box h3 { margin: 0 0 6px; font-size: 18px; color: #0f172a; }
  .box p { margin: 0; color: #475569; font-size: 13px; line-height: 1.45; }
  .blue { border-color: #2563eb; background: #eff6ff; }
  .green { border-color: #16a34a; background: #f0fdf4; }
  .orange { border-color: #ea580c; background: #fff7ed; }
  .violet { border-color: #7c3aed; background: #f5f3ff; }
  .gray { border-color: #64748b; background: #f1f5f9; }
  .arrow { align-self: center; color: #64748b; font-size: 26px; font-weight: 700; }
  .down { text-align: center; color: #64748b; font-size: 26px; font-weight: 700; margin: -14px 0 18px; }
  .small { font-size: 12px; color: #64748b; }
  .label { font-weight: 700; color: #1e293b; }
</style></head>
<body><div class="canvas">
  <h1>Architecture microservices — Conférences &amp; Keynotes</h1>
  <div class="sub">Spring Boot 3.3 · Spring Cloud 2023 · Eureka · Config Server · Gateway · OpenFeign · Resilience4J · Keycloak · Angular 19</div>

  <div class="row">
    <div class="box blue"><h3>Navigateur</h3><p>Angular 19<br>Dashboard · CRUD · Reviews</p></div>
    <div class="arrow">→</div>
    <div class="box violet"><h3>Gateway :8080</h3><p>Spring Cloud Gateway<br>Routage lb:// · CORS<br>Validation JWT OAuth2</p></div>
    <div class="arrow">⇄</div>
    <div class="box orange"><h3>Keycloak :8180</h3><p>Realm « conferences »<br>OIDC · PKCE S256<br>Rôles ADMIN / USER</p></div>
  </div>

  <div class="down">↓ lb://keynote-service &nbsp;&nbsp;&nbsp;&nbsp; ↓ lb://conference-service</div>

  <div class="row">
    <div class="box green"><h3>keynote-service :8081</h3><p>CRUD Keynotes<br>JPA · Validation<br>OpenAPI / Swagger</p></div>
    <div class="box green"><h3>conference-service :8082</h3><p>Conférences + Reviews<br>Calcul du score 1–5<br>OpenFeign · Resilience4J</p></div>
  </div>

  <div class="row">
    <div class="box gray"><h3>Base keynotes</h3><p>PostgreSQL 16 (Docker)<br>H2 (local / tests)</p></div>
    <div class="arrow">←</div>
    <div class="box gray"><h3>OpenFeign + Circuit Breaker</h3><p>Vérification du keynote<br>Fallback 503 explicite</p></div>
    <div class="arrow">→</div>
    <div class="box gray"><h3>Base conférences</h3><p>PostgreSQL 16 (Docker)<br>H2 (local / tests)</p></div>
  </div>

  <div class="row">
    <div class="box gray"><h3>discovery-service :8761</h3><p>Eureka Server<br>Enregistrement &amp; découverte</p></div>
    <div class="box gray"><h3>config-service :8888</h3><p>Spring Cloud Config<br>Backend native « config-repo »</p></div>
    <div class="box gray"><h3>Docker Compose</h3><p>Orchestration · Healthchecks<br>Volumes persistants</p></div>
  </div>
  <div class="small" style="text-align:center">Chaque service applicatif s'enregistre dans Eureka et lit sa configuration centralisée (import optionnel).</div>
</div></body></html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'docs/architecture/architecture-diagram.png', fullPage: true });
await browser.close();
console.log('Diagramme genere : docs/architecture/architecture-diagram.png');
