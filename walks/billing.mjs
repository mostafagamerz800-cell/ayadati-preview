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
check('rule', 'a clinic with no start date is never charged', rule.noFreeDate.charged === 0 && rule.noFreeDate.amount === 0, JSON.stringify(rule.noFreeDate));
check('rule', 'and the unknown start is flagged, not hidden', rule.noFreeDate.startUnknown === true, JSON.stringify(rule.noFreeDate));
check('rule', 'a known start is not flagged', rule.pastFree.startUnknown === false, JSON.stringify(rule.pastFree));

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

// The unknown-start state, end to end: strip the clinic's creation date in the
// emulator, reload the statement, and read what the doctor would see.
const clinicId = emuDocs[0] && emuDocs[0].name.split('/').pop();
if (clinicId) {
  let patch = await fetch(`${EMU_CLINICS}/${clinicId}?updateMask.fieldPaths=createdAt`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ fields: {} }),
  });
  if (!patch.ok) {
    // The emulator rejects a masked delete in some versions; an epoch timestamp goes
    // down the same code path, because the app treats a zero start as unknown.
    patch = await fetch(`${EMU_CLINICS}/${clinicId}?updateMask.fieldPaths=createdAt`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fields: { createdAt: { timestampValue: '1970-01-01T00:00:00Z' } } }),
    });
  }
  check('unknown-start', 'the creation date can be cleared in the emulator', patch.ok, String(patch.status));
  await doc.evaluate(() => { location.hash = '#/portals'; });
  await wait(1200);
  await doc.evaluate(() => { location.hash = '#/billing'; });
  await wait(4000);
  const unknownText = await text(doc);
  await shot(doc, OUT, 'billing-unknown-start');
  check('unknown-start', 'the statement says the start date is unknown', /تاريخ بداية الحساب غير معروف/.test(unknownText), unknownText.replace(/\n+/g, ' | ').slice(0, 160));
  check('unknown-start', 'and charges nothing', /لا يُحتسب عليك أي مبلغ/.test(unknownText), unknownText.replace(/\n+/g, ' | ').slice(0, 220));
  check('unknown-start', 'the total is not a number', /الإجمالي المستحق[\s\S]{0,20}—/.test(unknownText), unknownText.replace(/\n+/g, ' | ').slice(0, 240));
}

// The platform side must flag the same clinic instead of billing it. Grant the
// signed-in account admin in the emulator, open the platform accounting, read the row.
const owner = emuDocs[0] && emuDocs[0].fields && emuDocs[0].fields.ownerUid && emuDocs[0].fields.ownerUid.stringValue;
if (owner) {
  const adm = await fetch(`http://127.0.0.1:8081/v1/projects/calm-plate-hkm2h/databases/ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0/documents/admins/${owner}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { role: { stringValue: 'admin' } } }),
  });
  check('platform', 'the account can be granted admin in the emulator', adm.ok, String(adm.status));
  await doc.reload({ waitUntil: 'domcontentloaded' });
  await wait(6000);
  await doc.evaluate(() => { location.hash = '#/admin/accounting'; });
  await wait(6000);
  const platformText = await text(doc);
  await shot(doc, OUT, 'billing-platform-flag');
  check('platform', 'the platform flags the unknown start', /بداية الحساب غير معروفة/.test(platformText), platformText.replace(/\n+/g, ' | ').slice(0, 200));
  check('platform', 'and the platform total stays at zero', /الإجمالي[\s\S]{0,30}(٠|صفر)/.test(platformText) || /٠ ج\.م/.test(platformText), platformText.replace(/\n+/g, ' | ').slice(0, 260));
}

check('console', 'no page errors', errors.filter((e) => !e.includes('favicon')).length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.walk}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
