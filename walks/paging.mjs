import { launch, openPage, shot, LINT } from './lib.mjs';

const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const OUT = new URL('./shots/', import.meta.url).pathname;
const EMU = 'http://127.0.0.1:8081/v1/projects/calm-plate-hkm2h/databases/ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0/documents';
const CLINIC = 'c-pg';
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

async function seed() {
  for (let i = 1; i <= 27; i++) {
    const id = 'p' + String(i).padStart(2, '0');
    const ar = String(i).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    const name = (i % 3 === 0 ? 'سارة' : 'مريض') + ' ' + ar;
    const body = { fields: { name: { stringValue: name }, phone: { stringValue: ('0100000' + String(1000 + i)).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]) }, updatedAt: { integerValue: String(1700000000000 + i * 1000) } } };
    const r = await fetch(`${EMU}/clinics/${CLINIC}/files?documentId=${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('seed ' + r.status + ' ' + (await r.text()).slice(0, 120));
  }
}
await seed();

const browser = await launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/ERR_CONNECTION_REFUSED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/index.html?emu=1#/`, { waitUntil: 'domcontentloaded' });
await new Promise((r) => setTimeout(r, 3500));

await page.evaluate((clinic) => {
  window.__pfClinic = async () => clinic;
  window.__pfToken = async () => 'owner';
  const host = document.createElement('div');
  host.className = 'clinical-unavailable';
  document.body.appendChild(host);
}, CLINIC);

await page.evaluate(() => window.__pfPanel());
await new Promise((r) => setTimeout(r, 1800));

const first = await page.evaluate(() => ({
  rows: document.querySelectorAll('#pf-list li').length,
  more: getComputedStyle(document.getElementById('pf-more')).display !== 'none',
  count: document.getElementById('pf-count').textContent.trim(),
  names: Array.from(document.querySelectorAll('#pf-list li b')).map((b) => b.textContent),
}));
console.log('FIRST', JSON.stringify(first));
check('the first page asks the server for twenty patients', first.rows === 20, JSON.stringify(first.rows));
check('a «شوف المزيد» button is offered when more remain', first.more === true, String(first.more));
check('the total is shown next to the list', /٢٧/.test(first.count), first.count);
await page.evaluate(() => document.querySelector('.clinical-unavailable').scrollIntoView({ block: 'start' }));
await shot(page, OUT, 'paging-patients-page1');

await page.evaluate(() => document.getElementById('pf-more').click());
await new Promise((r) => setTimeout(r, 1800));
const second = await page.evaluate(() => ({
  rows: document.querySelectorAll('#pf-list li').length,
  more: getComputedStyle(document.getElementById('pf-more')).display !== 'none',
  names: Array.from(document.querySelectorAll('#pf-list li b')).map((b) => b.textContent),
  count: document.getElementById('pf-count').textContent.trim(),
}));
const uniq = new Set(second.names);
check('the second page adds the rest without repeating a row', second.rows === 27 && uniq.size === 27, `${second.rows} rows, ${uniq.size} unique`);
check('the button hides once the list is exhausted', second.more === false, String(second.more));
await page.evaluate(() => { const m = document.getElementById('pf-more'); if (m) m.scrollIntoView({ block: 'center' }); });
await shot(page, OUT, 'paging-patients-page2');

await page.evaluate(() => { const q = document.getElementById('pf-q'); q.scrollIntoView({block:'center'}); q.focus(); });
await page.type('#pf-q', 'سارة', { delay: 30 });
await new Promise((r) => setTimeout(r, 2200));
const searched = await page.evaluate(() => ({
  rows: document.querySelectorAll('#pf-list li').length,
  names: Array.from(document.querySelectorAll('#pf-list li b')).map((b) => b.textContent),
  count: document.getElementById('pf-count').textContent.trim(),
}));
check('the search asks the server and returns only matching names', searched.rows === 9 && searched.names.every((n) => n.startsWith('سارة')), JSON.stringify(searched.names));
check('the search reports how many matched', /٩/.test(searched.count), searched.count);
await shot(page, OUT, 'paging-patients-search');

const lint = await page.evaluate(LINT);
const lintBad = (lint.westernDigits || []).length + (lint.latinDigits || []).length + (lint.dialect || []).length + (lint.brandMisspelled || []).length;
check('no lint problem on the screen', lintBad === 0 && !lint.overflowX, JSON.stringify(lint).slice(0, 200));
check('no page error', errors.length === 0, errors.slice(0, 3).join(' | ').slice(0, 200));

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}${r.detail ? '  — ' + r.detail : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
await browser.close();
process.exit(failed.length ? 1 : 0);
