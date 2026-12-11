// Test funzionali: filtri del catalogo (senza reload, URL condivisibili), pagina contatti (solo canali) e newsletter.
import { chromium } from 'playwright';

const BASE = process.env.ECM_BASE || 'https://soothing-khaki-okapi-74.hostingersite.com';
const out = [];
const ok = (name, cond, extra = '') => out.push(`${cond ? 'OK ' : 'KO '} ${name}${extra ? ' (' + extra + ')' : ''}`);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addCookies([{ name: 'ecm_consent', value: encodeURIComponent('{"necessary":true,"statistics":false,"marketing":false,"v":1}'), url: BASE }]);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

// --- Catalogo ---
await page.goto(`${BASE}/corsi/`, { waitUntil: 'networkidle' });
await page.evaluate(() => { window.__noReload = true; });
await page.click('label.chip:has-text("Fitoterapia")');
await page.waitForTimeout(1200);
let visible = await page.locator('[data-course]:not([hidden])').count();
const same = await page.evaluate(() => window.__noReload === true);
ok('filtro area Fitoterapia senza reload', visible === 3 && same, `${visible} corsi, stessa pagina: ${same}`);
ok('URL condivisibile aggiornato', page.url().includes('area=fitoterapia'), page.url());
await page.fill('#f-q', 'sistemica');
await page.waitForTimeout(900);
visible = await page.locator('[data-course]:not([hidden])').count();
ok('ricerca "sistemica" dentro Fitoterapia', visible === 1, `${visible}`);
ok('URL con ricerca', page.url().includes('q=sistemica'));
await page.fill('#f-q', 'zzzz');
await page.waitForTimeout(900);
ok('stato vuoto mostrato', await page.locator('[data-empty]').isVisible());
await page.click('[data-filters-reset]');
await page.waitForTimeout(1000);
visible = await page.locator('[data-course]:not([hidden])').count();
ok('reset filtri', visible === 27, `${visible}`);
await page.selectOption('#f-per', 'veterinari');
await page.waitForTimeout(1000);
visible = await page.locator('[data-course]:not([hidden])').count();
ok('filtro professione Veterinari', visible > 0 && visible < 27, `${visible}`);
// link condiviso aperto a freddo
await page.goto(`${BASE}/corsi/?area=nutrizione-animale&q=gatto`, { waitUntil: 'networkidle' });
visible = await page.locator('[data-course]:not([hidden])').count();
ok('link condiviso applica i filtri al caricamento', visible > 0 && visible <= 5, `${visible}`);
ok('chip area attivo dal link', await page.locator('input[name="area"][value="nutrizione-animale"]').isChecked());

// --- Contatti: solo canali diretti, nessun modulo (dall'11/12/2026) ---
await page.goto(`${BASE}/contatti/`, { waitUntil: 'networkidle' });
const canali = await page.locator('.channel').count();
const moduli = await page.locator('form[data-form="contact"]').count();
ok('contatti: canali diretti senza modulo', canali === 3 && moduli === 0, `${canali} canali, ${moduli} moduli`);

// --- Newsletter: iscrizione di prova ---
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
const nl = page.locator('form[data-form="newsletter"]');
await nl.scrollIntoViewIfNeeded();
await page.waitForTimeout(3500); // time trap del server (invio < 3 s scartato)
await nl.locator('input[type="email"]').fill('verifica-newsletter@example.com');
await nl.locator('input[name="privacy"]').check();
await nl.locator('button[type="submit"]').click();
await page.waitForTimeout(2500);
const st = (await nl.locator('[data-form-status]').textContent()) || '';
ok('newsletter: iscrizione di prova accettata', /grazie|iscritt/i.test(st), st);

// --- Accedi ---
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
const accedi = await page.locator('.site-header .btn--login').getAttribute('href');
ok('link Accedi verso la piattaforma Thinkific', /\/users\/sign_in$/.test(accedi || ''), accedi);

ok('nessun errore JavaScript', errors.length === 0, errors.join(' | '));
await browser.close();
console.log(out.join('\n'));
