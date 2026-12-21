/**
 * Takes the README screenshots from a running build.
 *
 *   npm run build && npx http-server dist/visual-minimal/browser -p 4321
 *   npm run screenshots
 *
 * Set BASE_URL to use another address and CHROME_PATH to use a local Chrome.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:4321';
const OUT = 'docs/images';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox', '--font-render-hinting=none'],
});

async function page(options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: 'light',
    ...options,
  });
  return context.newPage();
}

async function setFunction(p, n, ones) {
  await p.getByRole('radio', { name: String(n), exact: true }).click();
  const rows = p.locator('app-function-input button.row');
  for (const m of ones) await rows.nth(m).click();
}

async function solve(p) {
  await p.getByRole('button', { name: 'Որոշել' }).click();
  await p.locator('app-result-card').waitFor();
  await p.evaluate(() => document.fonts.ready);
}

async function shot(p, name, { fullPage = true, maxHeight } = {}) {
  const path = `${OUT}/${name}.png`;
  if (maxHeight) {
    const width = p.viewportSize().width;
    await p.screenshot({ path, fullPage: true, clip: { x: 0, y: 0, width, height: maxHeight } });
  } else {
    await p.screenshot({ path, fullPage });
  }
  console.log('saved', path);
}

// Home
{
  const p = await page();
  await p.goto(`${BASE}/#/home`);
  await p.evaluate(() => document.fonts.ready);
  await shot(p, 'home', { fullPage: false });

  // Quine with the example from the home page
  await p.getByRole('button', { name: 'Փորձել օրինակով' }).click();
  await solve(p);
  await shot(p, 'quine', { maxHeight: 2400 });

  // The same function in Quine–McCluskey (the function is kept between pages)
  await p.getByRole('link', { name: 'Կվայն–Մակ-Կլասկի' }).click();
  await solve(p);
  await shot(p, 'quine-mccluskey', { maxHeight: 2400 });

  const table = p.locator('app-implicant-table').first();
  await table.screenshot({ path: `${OUT}/implicant-table.png` });
  console.log('saved', `${OUT}/implicant-table.png`);
}

// Undetermined coefficients on the cyclic function of 3 variables
{
  const p = await page();
  await p.goto(`${BASE}/#/indeterminate`);
  await setFunction(p, 3, [1, 2, 3, 4, 5, 6]);
  await solve(p);
  await shot(p, 'undetermined', { maxHeight: 2400 });

  const petrick = p.locator('app-cover-selection').first();
  await petrick.screenshot({ path: `${OUT}/petrick.png` });
  console.log('saved', `${OUT}/petrick.png`);
}

// Dark theme
{
  const p = await page({ colorScheme: 'dark' });
  await p.goto(`${BASE}/#/cluskey`);
  await setFunction(p, 4, [0, 1, 2, 5, 6, 7]);
  await solve(p);
  await shot(p, 'dark', { fullPage: false });
}

// Phone
{
  const p = await page({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await p.goto(`${BASE}/#/matrix`);
  await setFunction(p, 3, [0, 1, 3, 7]);
  await solve(p);
  await p.locator('app-result-card').evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await shot(p, 'mobile', { fullPage: false });
}

await browser.close();
