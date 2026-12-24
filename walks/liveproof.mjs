import { launch, settle } from './lib.mjs';
const BASE = 'https://ayadatihalan.com';
const OUT = '/downloads';
const CLINIC = '#/directory/clinic-4rot386rvs?doctor=4ROt386rvshqJJyoxh7VBgxBLgz1';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`${BASE}/?demo=1#/login`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 3500);
await p.evaluate(() => {
  const set = (sel, v) => { const e = document.querySelector(sel); if (!e) return; const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
  set('#auth-email', 'cqqecs@mail.instinct.com');
  set('#auth-password', 'AyadatiDemo2026!');
  const btn = [...document.querySelectorAll('button')].find((x) => /تسجيل الدخول|دخول/.test(x.textContent || ''));
  if (btn) btn.click();
});
await new Promise((r) => setTimeout(r, 7000));
console.log('after login:', await p.evaluate(() => location.hash));
await p.goto(`${BASE}/?demo=1${CLINIC}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 6000);
const hasForm = await p.evaluate(() => !!document.querySelector('.aya-book-form'));
console.log('booking form present:', hasForm, '| text:', await p.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 120)));
const day = await p.evaluate(() => {
  const chips = [...document.querySelectorAll('button')].filter((x) => /(السبت|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة)/.test(x.textContent || '') && (x.textContent || '').length < 24);
  const pick = chips.length > 1 ? chips[1] : chips[0]; if (!pick) return '';
  pick.click(); return pick.textContent.trim();
});
await new Promise((r) => setTimeout(r, 3500));
const slot = await p.evaluate(() => {
  const c = [...document.querySelectorAll('button.slot-chip')];
  if (!c.length) return '';
  c[0].click(); return c[0].textContent.trim();
});
await new Promise((r) => setTimeout(r, 2500));
const after = await p.evaluate(() => {
  const rev = document.querySelector('.aya-book-step-two');
  const nav = document.querySelector('.aya-app-nav');
  const bar = document.querySelector('.mobile-book-bar');
  const r = (e) => e ? { top: Math.round(e.getBoundingClientRect().top), bottom: Math.round(e.getBoundingClientRect().bottom) } : null;
  return { scrollY: Math.round(scrollY), review: r(rev), nav: r(nav), bookBar: r(bar), selected: document.querySelector('.slot-chip.selected')?.textContent?.trim() || '' };
});
console.log('day:', day, 'slot:', slot, JSON.stringify(after));
await p.screenshot({ path: `${OUT}/live-defect8-slot-picked-390.png` });
// defect 5 + 6: a bad phone number
await p.evaluate(() => {
  const set = (sel, v) => { const e = document.querySelector(sel); if (!e) return; const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
  const name = document.querySelector('.aya-book-form input[id*=name], .aya-book-form input[autocomplete=name]');
  const phone = document.querySelector('.aya-book-form input[type=tel], .aya-book-form input[id*=phone]');
  if (name) { const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(name, 'مريم أحمد'); name.dispatchEvent(new Event('input', { bubbles: true })); }
  if (phone) { const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(phone, 'abc'); phone.dispatchEvent(new Event('input', { bubbles: true })); }
  const btn = [...document.querySelectorAll('.aya-book-form button')].find((x) => x.type === 'submit' || /تأكيد/.test(x.textContent || ''));
  if (btn) btn.click();
});
await new Promise((r) => setTimeout(r, 2200));
const alert5 = await p.evaluate(() => {
  const a = document.querySelector('.aya-book-form [role=alert], .aya-book-form .auth-alert, [role=alert]');
  return { text: a ? a.textContent.trim().slice(0, 140) : '(none)', native: document.querySelector('.aya-book-form input:invalid') ? 'has-invalid' : 'no-invalid' };
});
console.log('DEFECT5:', JSON.stringify(alert5));
await p.screenshot({ path: `${OUT}/live-defect5-bad-phone-390.png` });
// defect 7: leave and come back
await p.evaluate(() => { location.hash = '#/directory'; });
await new Promise((r) => setTimeout(r, 2500));
await p.goBack({ waitUntil: 'domcontentloaded' }).catch(() => {});
await new Promise((r) => setTimeout(r, 4000));
const alert7 = await p.evaluate(() => { const a = document.querySelector('[role=alert]'); return a ? a.textContent.trim().slice(0, 90) : '(none)'; });
console.log('DEFECT7 after navigating away and back:', alert7);
await p.screenshot({ path: `${OUT}/live-defect7-after-nav-390.png` });
// defect 9: landscape
await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto(`${BASE}/?demo=1${CLINIC}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 5000);
const land = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, txt: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 90) }));
console.log('LANDSCAPE:', JSON.stringify(land));
await p.screenshot({ path: `${OUT}/live-landscape-clinic-844.png` });
console.log('pageerrors:', errs.slice(0, 3));
await b.close();
