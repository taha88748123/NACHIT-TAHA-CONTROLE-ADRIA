/**
 * Captures d'ecran reelles de l'application executee (Playwright + Chromium).
 * Prerequis : frontend sur http://localhost:4200, services sur 8080/8081/8082,
 * Eureka sur 8761 et Keycloak sur 8180.
 *
 * Usage : node scripts/capture-screenshots.mjs
 */
import { chromium } from 'playwright';
import fs from 'node:fs';

const OUT = 'docs/screenshots';
const BASE = 'http://localhost:4200';
const KEYNOTE_PORT = process.env.KEYNOTE_PORT ?? '8081';
const CONFERENCE_PORT = process.env.CONFERENCE_PORT ?? '8082';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1
});
const page = await context.newPage();
page.setDefaultTimeout(30000);

async function shot(name, target = page) {
  await target.waitForTimeout(800);
  await target.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  console.log(`Capture: ${name}.png`);
}

try {
  console.log('Ouverture du frontend...');
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });

  // Attendre soit l'application (session Keycloak deja active), soit l'ecran de login OIDC.
  await Promise.race([
    page.waitForSelector('#username', { timeout: 40000 }).catch(() => null),
    page.waitForSelector('h1.page-title', { timeout: 40000 }).catch(() => null)
  ]);

  if (await page.locator('#username').count() > 0) {
    console.log('Ecran de connexion Keycloak detecte.');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/07-keycloak-login.png`, fullPage: false });
    console.log('Capture: 07-keycloak-login.png');
    await page.fill('#username', 'demo');
    await page.fill('#password', 'demo');
    await Promise.all([
      page.waitForURL(`${BASE}/**`, { timeout: 60000 }),
      page.click('#kc-login')
    ]);
    await page.waitForTimeout(3000);
  } else {
    console.log('Pas de redirection Keycloak (session existante ou mode local simplifie).');
  }

  await page.waitForSelector('h1.page-title');
  await shot('01-dashboard');

  await page.click('nav a:has-text("Keynotes")');
  await page.waitForSelector('h1.page-title:has-text("Keynotes")');
  await page.waitForTimeout(1200);
  await shot('02-keynotes-list');

  const stamp = Date.now().toString().slice(-5);
  await page.fill('#nom', 'CAPTURE');
  await page.fill('#prenom', 'Demo' + stamp);
  await page.fill('#email', `demo${stamp}@example.com`);
  await page.fill('#fonction', 'Intervenant de demonstration');
  await page.click('button:has-text("Créer le keynote")');
  await page.waitForSelector('.alert-success', { timeout: 20000 });
  await shot('03-keynote-created');

  await page.click('nav a:has-text("Conférences")');
  await page.waitForSelector('h1.page-title:has-text("Conférences")');
  await page.waitForTimeout(1500);
  await shot('04-conferences-list');

  const link = page.locator('tbody tr a').first();
  await link.click();
  await page.waitForSelector('h1.page-title');
  await page.waitForTimeout(1500);
  await shot('05-conference-details');

  await page.fill('#texte', 'Review ajoutee lors de la demonstration de capture : contenu clair et utile.');
  await page.selectOption('#note', { label: '★★★★★ (5/5)' }).catch(async () => {
    await page.selectOption('#note', '5');
  });
  await page.click('button:has-text("Ajouter la review")');
  await page.waitForSelector('.alert-success', { timeout: 20000 });
  await page.waitForTimeout(1500);
  await shot('06-reviews-and-score');

  // Eureka
  const eureka = await context.newPage();
  await eureka.goto('http://localhost:8761', { waitUntil: 'domcontentloaded' });
  await eureka.waitForTimeout(1500);
  await shot('08-eureka-dashboard', eureka);

  // Swagger
  for (const [port, name] of [[KEYNOTE_PORT, '09-keynote-swagger'], [CONFERENCE_PORT, '10-conference-swagger']]) {
    const swagger = await context.newPage();
    await swagger.goto(`http://localhost:${port}/swagger-ui.html`, { waitUntil: 'domcontentloaded' });
    await swagger.waitForSelector('.swagger-ui', { timeout: 30000 });
    await swagger.waitForTimeout(2500);
    await shot(name, swagger);
  }

  console.log('Toutes les captures ont ete realisees.');
} catch (error) {
  console.error('Echec de capture :', error.message);
  await page.screenshot({ path: `${OUT}/erreur-capture.png`, fullPage: true }).catch(() => {});
  process.exitCode = 1;
} finally {
  await browser.close();
}
