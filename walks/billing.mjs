import { launch, DEVICES, shot, LINT, verifyAccount } from './lib.mjs';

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
const docEmail = `doc${Date.now()}@example.com`;
await setValue(doc, '#auth-email', docEmail);
await setValue(doc, '#auth-password', 'Walk123456!');
await doc.click('.auth-submit');
await wait(6000);
// The account is gated until the address is confirmed; the walk takes the same step a
// person takes from the email, then reloads into the app.
await verifyAccount(doc, docEmail);
await wait(3000);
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
// A brand-new doctor account gets the first-run tour; the walk is not a first run, so it
// dismisses it the way a person can, then carries on.
await doc.evaluate(() => { const s = document.getElementById('aya-tour-skip'); if (s) s.click(); });
await wait(800);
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

// The fee counts a visit once, and only when attendance was confirmed. Attendance
// is not a second flag: the app already records it on the booking, so the walk
// proves the write path end to end before it checks the rule on each case.

const EMU = 'http://127.0.0.1:8081/v1/projects/calm-plate-hkm2h/databases/'
  + 'ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0/documents';
const clinicId = emuDocs[0] && emuDocs[0].name.split('/').pop();

async function seedVisit(bookingId, status) {
  const past = Date.now() - 3600e3;
  const booking = await fetch(`${EMU}/clinics/${clinicId}/bookings/${bookingId}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ fields: {
      id: { stringValue: bookingId },
      status: { stringValue: status },
      slotAt: { integerValue: String(past) },
      createdAt: { integerValue: String(past) },
      createdBy: { stringValue: 'walk-patient' },
      name: { stringValue: 'مريض الحضور' },
      turn: { integerValue: '1' },
      pricePiastres: { integerValue: '15000' },
      clinicId: { stringValue: clinicId },
    } }),
  });
  const ledger = await fetch(`${EMU}/opsBookings/${clinicId}__${bookingId}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ fields: {
      clinicId: { stringValue: clinicId },
      bookingId: { stringValue: bookingId },
      bookedAt: { integerValue: String(past) },
      appointmentAt: { integerValue: String(past) },
      outcome: { stringValue: 'booked' },
    } }),
  });
  return booking.ok && ledger.ok;
}
async function readLedger(bookingId) {
  const r = await fetch(`${EMU}/opsBookings/${clinicId}__${bookingId}`);
  const j = await r.json().catch(() => ({}));
  const f = j.fields || {};
  return {
    attendedAt: Number((f.attendedAt || {}).integerValue || 0),
    outcome: (f.outcome || {}).stringValue || '',
  };
}

const seeded = clinicId ? await seedVisit('bk-attended', 'arrived') : false;
check('attendance', 'a booked visit and its ledger row can be seeded', seeded === true, String(seeded));
const before = clinicId ? await readLedger('bk-attended') : {};
check('attendance', 'the ledger row starts with no attendance', before.attendedAt === 0 && before.outcome === 'booked', JSON.stringify(before));

await doc.evaluate(() => { location.hash = '#/doctor'; });
await wait(5000);
const examinedClick = await clickByText(doc, 'تم الكشف');
await wait(5000);
const after = clinicId ? await readLedger('bk-attended') : {};
check('attendance', 'the doctor can confirm the visit from the queue', examinedClick === true, String(examinedClick));
check('attendance', 'the doctor confirmation marks the ledger row attended', after.attendedAt > 0, JSON.stringify(after));
const stamp = after.attendedAt;
await clickByText(doc, 'تم الكشف');
await wait(3000);
const again = clinicId ? await readLedger('bk-attended') : {};
check('attendance', 'a second confirmation does not change the stamp', again.attendedAt === stamp, JSON.stringify(again));

// The arrival path is a different funnel (a status change, not an event), so it
// gets its own click: a confirmed booking the front desk marks as arrived.
const seeded2 = clinicId ? await seedVisit('bk-arrived', 'confirmed') : false;
const before2 = clinicId ? await readLedger('bk-arrived') : {};
const ownerUid = emuDocs[0] && emuDocs[0].fields && emuDocs[0].fields.ownerUid && emuDocs[0].fields.ownerUid.stringValue;
// the arrival button belongs to the front desk, so the same account wears that hat
if (ownerUid) await fetch(`${EMU}/clinics/${clinicId}/members/${ownerUid}`, {
  method: 'PATCH', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ fields: { role: { stringValue: 'receptionist' } } }),
});
await doc.reload({ waitUntil: 'domcontentloaded' });
await wait(6000);
await doc.evaluate(() => { location.hash = '#/reception'; });
await wait(5000);
const arriveClick = await clickByText(doc, 'تسجيل الوصول');
await wait(5000);
const after2 = clinicId ? await readLedger('bk-arrived') : {};
check('attendance', 'a confirmed visit can be marked as arrived', seeded2 === true && arriveClick === true, JSON.stringify({ seeded2, arriveClick, before: before2.attendedAt }));
check('attendance', 'and that arrival marks the ledger row attended', after2.attendedAt > 0, JSON.stringify(after2));
if (ownerUid) await fetch(`${EMU}/clinics/${clinicId}/members/${ownerUid}`, {
  method: 'PATCH', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ fields: { role: { stringValue: 'doctor' } } }),
});

const wiring = await doc.evaluate(() => ({
  fn: typeof window.__attendance,
  states: Array.isArray(window.__attendanceStates) ? window.__attendanceStates.join(',') : '',
}));
check('attendance', 'one attendance marker is shared by every screen', wiring.fn === 'function', wiring.fn);
check('attendance', 'and it covers arrival, examination, the room and the end of the visit',
  ['arrived', 'examined', 'in-consult', 'done'].every((x) => wiring.states.split(',').includes(x)), wiring.states);

// The rule itself, on the six cases the fee has to separate. Each row is one visit;
// the three confirmers write the same marker, so a visit confirmed twice is one row.
await doc.evaluate(() => { location.hash = '#/billing'; });
await wait(4000);
const rule = await doc.evaluate(() => {
  const now = Date.now();
  const past = now - 40 * 864e5;
  const rows = [
    { outcome: 'booked', appointmentAt: past + 1000, attendedAt: past + 1500 },   // confirmed by the doctor
    { outcome: 'booked', appointmentAt: past + 2000, attendedAt: past + 2500 },   // confirmed by reception
    { outcome: 'booked', appointmentAt: past + 3000, attendedAt: past + 3500 },   // confirmed by the patient
    { outcome: 'booked', appointmentAt: past + 4000 },                            // confirmed booking, nobody attended
    { outcome: 'cancelled', appointmentAt: past + 5000, attendedAt: past + 5500 },// cancelled, even if seen
    { outcome: 'no_show', appointmentAt: past + 6000 },                           // recorded no-show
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
check('rule', 'past the free month the three confirmed visits are charged', rule.pastFree.charged === 3 && rule.pastFree.amount === 3000, JSON.stringify(rule.pastFree));
check('rule', 'a booking nobody attended is not charged', rule.pastFree.attended === 3, JSON.stringify(rule.pastFree));
check('rule', 'a cancelled booking is not charged', rule.pastFree.charged === 3, JSON.stringify(rule.pastFree));
check('rule', 'a no-show is not charged', rule.pastFree.charged === 3, JSON.stringify(rule.pastFree));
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
check('statement', 'the attended count is Arabic-Indic', /زيارات تأكد حضورها[\s\S]{0,30}[٠-٩]/.test(bill), bill.replace(/\n+/g, ' | ').slice(0, 220));
check('statement', 'the statement says attendance is what is charged', /تأكد حضورها/.test(bill) && /الاستقبال/.test(bill), bill.replace(/\n+/g, ' | ').slice(0, 260));
await doc.evaluate(() => { const el = document.querySelector('.bill-facts'); if (el) el.scrollIntoView({ block: 'center' }); });
await wait(600);
await shot(doc, OUT, 'billing-facts');
const inFree = /الشهر المجاني/.test(bill);
check('statement', 'a new clinic is inside the free month', inFree, bill.replace(/\n+/g, ' | ').slice(0, 120));
if (inFree) check('statement', 'nothing is due inside the free month', /مجاني/.test(bill), bill.replace(/\n+/g, ' | ').slice(0, 200));

// The unknown-start state, end to end: strip the clinic's creation date in the
// emulator, reload the statement, and read what the doctor would see.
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

// The Auth emulator has no mailer, so the verification send answers 400 there and the
// browser logs the failed request. That is the emulator, not the product.
check('console', 'no page errors', errors.filter((e) => !e.includes('favicon') && !(e.includes('400') && e.includes('Failed to load resource'))).length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.walk}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
