import { launch, settle } from './lib.mjs';
const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const OUT = process.env.OUT || '/downloads';
const b = await launch();

async function openBooking(w, h, tag) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(`${BASE}/index.html?demo=1#/directory`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(p, 2500);
  const clicked = await p.evaluate(() => {
    const btns = [...document.querySelectorAll('button')].filter((x) => (x.textContent || '').includes('احجز مع الطبيب'));
    if (!btns.length) return false;
    btns[0].click(); return true;
  });
  await settle(p, 3000);
  return { p, clicked };
}

// ---- portrait: pick a day + a slot, then measure the review section against the nav
{
  const { p, clicked } = await openBooking(390, 844, 'port');
  console.log('portrait clicked card:', clicked);
  const day = await p.evaluate(() => {
    const chips = [...document.querySelectorAll('button')].filter((x) => /(السبت|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة)/.test(x.textContent || '') && (x.textContent || '').length < 24);
    const pick = chips.length > 1 ? chips[1] : chips[0]; if (!pick) return '';
    pick.click(); return pick.textContent.trim();
  });
  await new Promise((r) => setTimeout(r, 2500));
  const slot = await p.evaluate(() => {
    const cand = [...document.querySelectorAll('button')].filter((x) => /[٠-٩]{1,2}:[٠-٩]{2}/.test(x.textContent || ''));
    if (!cand.length) return '';
    cand[0].click(); return cand[0].textContent.trim();
  });
  await new Promise((r) => setTimeout(r, 2000));
  const m = await p.evaluate(() => {
    const y = scrollY;
    const rev = [...document.querySelectorAll('h3')].find((h) => /راجع بيانات الحجز/.test(h.textContent || ''));
    const sel = document.querySelector('.aya-selected-time');
    const nav = document.querySelector('nav') || document.querySelector('[class*=bottom]');
    const r = (el) => el ? { top: Math.round(el.getBoundingClientRect().top), bottom: Math.round(el.getBoundingClientRect().bottom) } : null;
    return { scrollY: y, docH: document.documentElement.scrollHeight, winH: innerHeight, review: r(rev), selectedTime: r(sel), nav: r(nav), navCls: nav ? String(nav.className).slice(0, 30) : null };
  });
  console.log('PORTRAIT day:', day, 'slot:', slot, JSON.stringify(m));
  await p.screenshot({ path: `${OUT}/diag8-port-after-slot.png` });

  // ---- defect 5: bad phone
  const bad = await p.evaluate(() => {
    const set = (sel, v) => { const e = document.querySelector(sel); if (!e) return false; const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); proto.set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); return true; };
    const name = document.querySelector('input[id*=name], input[autocomplete=name]');
    const phone = document.querySelector('input[type=tel], input[id*=phone]');
    if (name) { const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); proto.set.call(name, 'مريم أحمد'); name.dispatchEvent(new Event('input', { bubbles: true })); }
    if (phone) { const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); proto.set.call(phone, 'abc'); phone.dispatchEvent(new Event('input', { bubbles: true })); }
    const form = document.querySelector('.aya-book-form');
    const btn = form ? [...form.querySelectorAll('button')].find((x) => x.type === 'submit' || /تأكيد|احجز/.test(x.textContent || '')) : null;
    if (btn) btn.click();
    return { name: !!name, phone: !!phone, submitted: !!btn };
  });
  await new Promise((r) => setTimeout(r, 1800));
  const alert = await p.evaluate(() => { const a = document.querySelector('[role=alert]'); return a ? a.textContent.trim().slice(0, 120) : '(none)'; });
  console.log('DEFECT5 fields:', JSON.stringify(bad), 'alert:', alert);
  await p.screenshot({ path: `${OUT}/diag5-bad-phone.png` });

  // ---- defect 7: navigate away and back
  await p.evaluate(() => { location.hash = '#/directory'; });
  await new Promise((r) => setTimeout(r, 1500));
  await p.evaluate(() => { history.back(); });
  await new Promise((r) => setTimeout(r, 2500));
  const after = await p.evaluate(() => { const a = document.querySelector('[role=alert]'); return a ? a.textContent.trim().slice(0, 80) : '(none)'; });
  console.log('DEFECT7 alert after back:', after);
  await p.close();
}

// ---- landscape booking page
{
  const { p, clicked } = await openBooking(844, 390, 'land');
  console.log('landscape clicked card:', clicked);
  const info = await p.evaluate(() => ({ txt: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 120), rootH: document.getElementById('root')?.offsetHeight, docH: document.documentElement.scrollHeight, winH: innerHeight }));
  console.log('LANDSCAPE booking:', JSON.stringify(info));
  await p.screenshot({ path: `${OUT}/diag9-land-booking.png` });
  await p.close();
}
await b.close();
