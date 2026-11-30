import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const htmlPath = path.resolve('docs/rapport/rapport-projet.html');
const pdfPath = path.resolve('docs/rapport/rapport-projet.pdf');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle' });
// Forcer le chargement de toutes les images
await page.evaluate(async () => {
  const images = Array.from(document.images);
  await Promise.all(images.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
    img.onload = resolve;
    img.onerror = resolve;
  })));
});
await page.pdf({
  path: pdfPath,
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: false,
  preferCSSPageSize: true
});
await browser.close();

const size = fs.statSync(pdfPath).size;
console.log(`PDF genere : ${pdfPath} (${size} octets)`);
if (size < 10000) {
  process.exitCode = 1;
}
