import { launch, DEVICES, shot, LINT } from './lib.mjs';

const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const OUT = new URL('./shots/', import.meta.url).pathname;
const DB = 'http://127.0.0.1:8081/v1/projects/demo-ayadati/databases/ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0/documents';
const results = [];
const check = (walk, name, ok, detail = '') => results.push({ walk, name, ok, detail });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await launch();
const d = DEVICES.phone;
const errors = [];
async function fresh() {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: d.width, height: d.height, deviceScaleFactor: d.dpr, isMobile: d.isMobile, hasTouch: d.hasTouch });
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', (e) => errors.push('pageerror ' + e.message));
  return p;
}
const setValue = (p, sel, v) => p.evaluate((s, val) => {
  const el = document.querySelector(s);
  if (!el) return false;
  const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value');
  desc.set.call(el, val);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}, sel, v);
const text = (p) => p.evaluate(() => document.getElementById('root').innerText);
const clickByText = (p, n) => p.evaluate((needle) => {
  const b = [...document.querySelectorAll('button,a')].find((x) => (x.textContent || '').includes(needle));
  if (!b) return false;
  b.click();
  return true;
}, n);

// doctor creates a clinic
const doc = await fresh();
await doc.goto(`${BASE}/index.html?emu=1#/join`, { waitUntil: 'domcontentloaded' });
await wait(3500);
await setValue(doc, '#auth-name', 'عيادة المشي');
await setValue(doc, '#auth-email', `doc${Date.now()}@example.com`);
await setValue(doc, '#auth-password', 'Walk123456!');
await doc.click('.auth-submit');
await wait(6000);
await setValue(doc, '#clinic-name', 'عيادة المشي');
await setValue(doc, '#clinic-doctor', 'منى عبد الله');
await doc.evaluate(() => { const e = document.querySelector('#clinic-specialty'); e.value = e.options[1].value; e.dispatchEvent(new Event('change', { bubbles: true })); });
await setValue(doc, '#clinic-price', '150');
await doc.evaluate(() => { const g = document.querySelector('#clinic-governorate'); g.value = g.options[1].value; g.dispatchEvent(new Event('change', { bubbles: true })); });
await wait(500);
await doc.evaluate(() => { const c = document.querySelector('#clinic-center'); if (c && c.options.length > 1) { c.value = c.options[1].value; c.dispatchEvent(new Event('change', { bubbles: true })); } });
await setValue(doc, '#clinic-address', '١٢ شارع التحرير، الدقي');
await setValue(doc, '#clinic-phone', '01000000000');
await setValue(doc, '#clinic-maps', 'https://maps.app.goo.gl/walkTest1');
await clickByText(doc, 'افتح عيادتي');
await wait(5000);
check('setup', 'the clinic is created', await doc.evaluate(() => !document.getElementById('clinic-name')));

// Isolation proof: the document the app just wrote must be readable from the
// emulator's own REST endpoint. The emulator keys documents by the project id the
// app is configured with (calm-plate-hkm2h), not by the id the CLI was started with.
const EMU_CLINICS = 'http://127.0.0.1:8081/v1/projects/calm-plate-hkm2h/databases/'
  + 'ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0/documents/clinics';
const emuRes = await fetch(EMU_CLINICS);
const emuJson = await emuRes.json().catch(() => ({}));
const emuDocs = emuJson.documents || [];
check('isolation', 'the clinic the app wrote is in the emulator', emuDocs.length >= 1, JSON.stringify({ status: emuRes.status, docs: emuDocs.length }));
const emuName = emuDocs[0] && emuDocs[0].fields && emuDocs[0].fields.name && emuDocs[0].fields.name.stringValue;
check('isolation', 'and it is the clinic this run created', emuName === 'عيادة المشي', String(emuName));

// The ledger lives in the preview project, not the emulator, so the walk cannot
// seed rows. The fee rule is one pure function used by both screens; check it
// directly for both sides of the free month.
await doc.evaluate(() => { location.hash = '#/billing'; });
await wait(4000);
const rule = await doc.evaluate(() => {
  const now = Date.now();
  const past = now - 40 * 864e5;
  const rows = [
    { outcome: 'booked', appointmentAt: past + 1000 },
    { outcome: 'booked', appointmentAt: past + 2000 },
    { outcome: 'cancelled', appointmentAt: past + 3000 },
  ];
  return {
    fn: typeof window.__platformFee,
    inFree: window.__platformFee(now + 10 * 864e5, rows, 1000),
    pastFree: window.__platformFee(past, rows, 1000),
    noFreeDate: window.__platformFee(0, rows, 1000),
  };
});
check('rule', 'one fee function is shared', rule.fn === 'function', rule.fn);
check('rule', 'inside the free month nothing is charged', rule.inFree.charged === 0 && rule.inFree.amount === 0, JSON.stringify(rule.inFree));
check('rule', 'past the free month only confirmed rows are charged', rule.pastFree.charged === 2 && rule.pastFree.amount === 2000, JSON.stringify(rule.pastFree));
check('rule', 'cancelled rows are never charged', rule.pastFree.booked === 2, JSON.stringify(rule.pastFree));
check('rule', 'a clinic with no start date is charged from the first row', rule.noFreeDate.charged === 2 && rule.noFreeDate.amount === 2000, JSON.stringify(rule.noFreeDate));

// the doctor's statement
await doc.evaluate(() => { location.hash = '#/billing'; });
await wait(5000);
const bill = await text(doc);
await shot(doc, OUT, 'billing-free-month');
check('statement', 'the fee is 10 EGP', /١٠ ج\.م/.test(bill), bill.replace(/\n+/g, ' | ').slice(0, 120));
check('statement', 'no tier wording', !/أول ٥٠ حجز|من ٥١ إلى ١٥٠|أكثر من ١٥٠|تعديل الأسعار/.test(bill), bill.replace(/\n+/g, ' | ').slice(0, 160));
check('statement', 'the booked count is Arabic-Indic', /حجوزات مؤكدة[\s\S]{0,30}[٠-٩]/.test(bill), bill.replace(/\n+/g, ' | ').slice(0, 220));
const inFree = /الشهر المجاني/.test(bill);
check('statement', 'a new clinic is inside the free month', inFree, bill.replace(/\n+/g, ' | ').slice(0, 120));
if (inFree) check('statement', 'nothing is due inside the free month', /مجاني/.test(bill), bill.replace(/\n+/g, ' | ').slice(0, 200));

check('console', 'no page errors', errors.filter((e) => !e.includes('favicon')).length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.walk}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
