import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('https://ayadatihalan.com/?demo=1#/join', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 3500);
const email = `qa.land.${Date.now()}@example.com`;
await p.evaluate((em) => {
  const set = (s, v) => { const e = document.querySelector(s); if (!e) return; const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
  set('#auth-name', 'هدى سمير'); set('#auth-email', em); set('#auth-password', 'Walk123456!');
  const b2 = document.querySelector('.auth-submit'); if (b2) b2.click();
}, email);
await new Promise((r) => setTimeout(r, 9000));
await p.evaluate(() => { const btn = [...document.querySelectorAll('button')].find((x) => /متابعة من غير تأكيد/.test(x.textContent || '')); if (btn) btn.click(); });
await new Promise((r) => setTimeout(r, 3000));
await p.evaluate(() => { location.hash = '#/directory/clinic-4rot386rvs?doctor=4ROt386rvshqJJyoxh7VBgxBLgz1'; });
await new Promise((r) => setTimeout(r, 7000));
const m = await p.evaluate(() => {
  const nav = document.querySelector('.app-pill.aya-app-nav');
  const r = nav ? nav.getBoundingClientRect() : null;
  return { vh: innerHeight, nav: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) } : null, pad: getComputedStyle(document.body).paddingBottom, sw: document.documentElement.scrollWidth };
});
console.log(email, JSON.stringify(m));
await p.screenshot({ path: '/downloads/live-landscape-nav-fixed-844.png' });
await b.close();
