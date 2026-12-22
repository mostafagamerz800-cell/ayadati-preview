import { launch, DEVICES, shot, LINT, verifyAccount } from './lib.mjs';

const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const OUT = new URL('./shots/', import.meta.url).pathname;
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
const setValue = (p, sel, value) => p.evaluate((s, v) => {
  const el = document.querySelector(s);
  if (!el) return false;
  const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value');
  desc.set.call(el, v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}, sel, value);
const clickByText = (p, needle) => p.evaluate((n) => {
  const b = [...document.querySelectorAll('button,a')].find((x) => (x.textContent || '').includes(n));
  if (!b) return false;
  b.click();
  return true;
}, needle);
const text = (p) => p.evaluate(() => document.getElementById('root').innerText);

// ---- doctor creates a clinic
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
check('clinic', 'the doctor creates a clinic', await doc.evaluate(() => !document.getElementById('clinic-name')));

// A clinic does not appear in the directory until the platform approves it. The walk has no
// admin session, so it does what the admin page does: approve through the emulator, then let
// the doctor's own save publish the public card through the app.
const FS = 'http://127.0.0.1:8081/v1/projects/calm-plate-hkm2h/databases/ai-studio-remixremixayadat-d7b900d3-3da9-4bcf-a6c7-9461f16a89e0/documents';
const clinicId = await doc.evaluate(() => (window.__clinicState && window.__clinicState().id) || '');
const approved = await fetch(`${FS}/clinics/${clinicId}?updateMask.fieldPaths=verified&updateMask.fieldPaths=verificationStatus`, {
  method: 'PATCH',
  headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
  body: JSON.stringify({ fields: { verified: { booleanValue: true }, verificationStatus: { stringValue: 'approved' } } }),
});
check('clinic', 'the platform can approve the clinic', approved.status === 200, String(approved.status));
await doc.evaluate(() => { location.hash = '#/clinic/profile'; });
await wait(4000);
await clickByText(doc, 'احفظ بيانات العيادة');
await wait(4000);
const listed = await fetch(`${FS}/clinicDirectory/${clinicId}`, { headers: { Authorization: 'Bearer owner' } });
check('clinic', 'an approved clinic is listed in the public directory', listed.status === 200, String(listed.status));

// ---- patient: create an account, then book
const pat = await fresh();
await pat.goto(`${BASE}/index.html?emu=1#/join`, { waitUntil: 'domcontentloaded' });
await wait(3500);
await setValue(pat, '#auth-name', 'مريم سعد');
const patEmail = `pat${Date.now()}@example.com`;
await setValue(pat, '#auth-email', patEmail);
await setValue(pat, '#auth-password', 'Walk123456!');
await pat.click('.auth-submit');
await wait(7000);
await verifyAccount(pat, patEmail);
await wait(3000);
check('patient', 'the patient account is created', await pat.evaluate(() => !document.getElementById('auth-password')));

await pat.evaluate(() => { location.hash = '#/directory'; });
await wait(5000);
const opened = await pat.evaluate(() => {
  const btns = [...document.querySelectorAll('button')].filter((b) => (b.textContent || '').includes('احجز مع الطبيب'));
  const card = btns.find((b) => { let el = b; for (let i = 0; i < 6 && el; i++, el = el.parentElement) { if ((el.textContent || '').includes('عيادة المشي')) return true; } return false; });
  if (!card) return false;
  card.click();
  return true;
});
check('patient', 'the clinic card opens the booking page', opened);
await wait(3500);
const bookingText = await text(pat);
check('patient', 'a signed-in patient sees the day picker, not a sign-in prompt', !bookingText.includes('سجّل الدخول للحجز'), bookingText.replace(/\n+/g, ' | ').slice(0, 100));

// choose a day that has slots
// Tomorrow, not today: the clinic closes at 17:00, so a walk that runs in the evening finds no
// slots left on today's chip and fails for the clock rather than for the product.
const dayPicked = await pat.evaluate(() => {
  const chips = [...document.querySelectorAll('button')].filter((b) => /(السبت|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة)/.test(b.textContent || '') && (b.textContent || '').length < 24);
  const pick = chips.length > 1 ? chips[1] : chips[0];
  if (!pick) return '';
  pick.click();
  return pick.textContent.trim();
});
await wait(2500);
check('patient', 'a working day is selected', !!dayPicked, dayPicked);

const slotPick = await pat.evaluate(() => {
  const cand = [...document.querySelectorAll('button')].filter((b) => /[٠-٩]{1,2}:[٠-٩]{2}/.test(b.textContent || '') || /slot/i.test((b.className || '').toString()));
  const labels = cand.map((b) => (b.textContent || '').trim());
  if (!cand.length) return { slot: '', labels: [] };
  cand[0].click();
  return { slot: cand[0].textContent.trim(), labels };
});
const slot = slotPick.slot;
await wait(2500);
check('patient', 'a time slot can be chosen', !!slot, slot);
const slotTimes = slotPick.labels
  .flatMap((t) => t.match(/[٠-٩]+\s*:\s*[٠-٩]+/g) || [])
  .map((t) => t.replace(/[^٠-٩:]/g, ''));
const chosenTime = ((slot || '').match(/[٠-٩]+\s*:\s*[٠-٩]+/) || [''])[0].replace(/[^٠-٩:]/g, '');
check('patient', 'the chosen slot time is hh:mm with no extra digit',
  /^[٠-٩]{1,2}:[٠-٩]{2}$/.test(chosenTime), JSON.stringify({ slot, chosenTime, slotTimes }));
await shot(pat, OUT, 'booking-review');

// review and confirm
const reviewText = await text(pat);
const reviewInputs = await pat.evaluate(() => [...document.querySelectorAll('input,select,textarea')].map((i) => ({ id: i.id, type: i.type, ph: i.placeholder })));
const filledName = await setValue(pat, '#booking-name', 'مريم سعد');
const filledPhone = await setValue(pat, '#booking-phone', '01000000000');
await wait(500);
const confirmed = await clickByText(pat, 'أكد الحجز') || await clickByText(pat, 'تأكيد الحجز') || await clickByText(pat, 'احجز');
await wait(1500);
const toast = await pat.evaluate(() => document.body.innerText.split('\n').filter((l) => /حجز|الميعاد|دور/.test(l)).slice(0, 4).join(' / '));
await wait(4000);
const afterText = await text(pat);
await shot(pat, OUT, 'booking-done');
check('patient', 'confirming the booking shows a confirmation with a turn number', /تم حجز الموعد/.test(toast) && /رقم دورك/.test(toast), JSON.stringify({ clicked: confirmed, toast }));
const confirmLine = await pat.evaluate(() => { var h = [...document.querySelectorAll('h2')].find(function (x) { return (x.textContent || '').trim() === 'تم حجز الموعد'; }); return h && h.nextElementSibling ? h.nextElementSibling.textContent.trim() : ''; });
check('patient', 'the confirmation line shows the time in Arabic-Indic digits', /[٠-٩]{1,2}:[٠-٩]{2}/.test(confirmLine) && !/[0-9]/.test(confirmLine), JSON.stringify({ confirmLine }));
check('patient', 'review fields exist', filledName || filledPhone, JSON.stringify({ filledName, filledPhone, inputs: reviewInputs.slice(0, 6) }));

// ---- the booking shows in the patient's own list
await pat.evaluate(() => { location.hash = '#/patient'; });
await wait(4000);
const mine = await text(pat);
await shot(pat, OUT, 'booking-patient-list');
check('patient', 'the booking appears in the patient portal with a turn number', /رقم دورك/.test(mine) && /مريم سعد/.test(mine), mine.replace(/\n+/g, ' | ').slice(0, 220));
const portalLint = await pat.evaluate(LINT);
check('patient', 'no Latin digits on the patient portal', portalLint.latinDigits.length === 0, portalLint.latinDigits.slice(0, 4).join(' ; '));

// ---- and at the clinic
await doc.evaluate(() => { location.hash = '#/doctor'; });
await wait(4000);
const doctorView = await text(doc);
await shot(doc, OUT, 'booking-doctor');
check('clinic', 'the booking reaches the clinic bookings list', /مريم/.test(doctorView), doctorView.replace(/\n+/g, ' | ').slice(0, 200));

// The queue screen lists today; the walk booked the next working day, so an empty
// queue here is correct behaviour, not a failure. Assert it renders its heading.
await doc.evaluate(() => { location.hash = '#/reception'; });
await wait(4000);
const queueView = await text(doc);
await shot(doc, OUT, 'booking-reception');
check('clinic', 'the queue screen renders', /الطابور|الانتظار|استقبال/.test(queueView), queueView.replace(/\n+/g, ' | ').slice(0, 160));

// The Auth emulator has no mailer, so the verification send answers 400 there and the
// browser logs the failed request. That is the emulator, not the product.
check('console', 'no page errors', errors.filter((e) => !e.includes('favicon') && !(e.includes('400') && e.includes('Failed to load resource'))).length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.walk}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
