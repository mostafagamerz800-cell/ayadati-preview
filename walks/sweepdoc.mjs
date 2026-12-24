import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('http://localhost:8056/index.html?demo=1#/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 3000);
await p.evaluate(() => {
  const set = (s, v) => { const e = document.querySelector(s); if (!e) return; const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
  set('#auth-email', 'cqqecs@mail.instinct.com'); set('#auth-password', 'AyadatiDemo2026!');
  const btn = [...document.querySelectorAll('button')].find((x) => /تسجيل الدخول|Sign in/.test(x.textContent || ''));
  if (btn) btn.click();
});
await new Promise((r) => setTimeout(r, 8000));
await p.evaluate(() => window.pfLang.set('en'));
await new Promise((r) => setTimeout(r, 1200));
const screens = ['#/doctor', '#/doctor/queue', '#/clinic/profile', '#/accounting', '#/messages'];
const out = {};
for (const h of screens) {
  await p.evaluate((x) => { location.hash = x; }, h);
  await new Promise((r) => setTimeout(r, 3200));
  out[h] = await p.evaluate(() => {
    const bad = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const t = (n.textContent || '').trim();
      if (!t || !/[\u0600-\u06FF]/.test(t)) continue;
      const el = n.parentElement; if (!el) continue;
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      bad.push((el.className ? '.' + String(el.className).split(' ')[0] : el.tagName) + ' :: ' + t.slice(0, 45));
    }
    return [...new Set(bad)].slice(0, 14);
  });
}
console.log(JSON.stringify(out, null, 1));
await b.close();
