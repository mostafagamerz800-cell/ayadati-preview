import { launch, settle } from './lib.mjs';
const BASE = 'http://localhost:8057';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto(`${BASE}/index.html?demo=1#/directory`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 2500);
await p.evaluate(() => window.pfLang.set('en'));
await new Promise((r) => setTimeout(r, 1200));
const screens = ['#/directory', '#/directory/clinic-4rot386rvs?doctor=4ROt386rvshqJJyoxh7VBgxBLgz1', '#/login', '#/join', '#/patient'];
const out = {};
for (const h of screens) {
  await p.evaluate((x) => { location.hash = x; }, h);
  await new Promise((r) => setTimeout(r, 3000));
  out[h] = await p.evaluate(() => {
    const bad = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walk.nextNode())) {
      const t = (n.textContent || '').trim();
      if (!t || !/[\u0600-\u06FF]/.test(t)) continue;
      const el = n.parentElement;
      if (!el) continue;
      const cs = getComputedStyle(el);
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      bad.push((el.className ? '.' + String(el.className).split(' ')[0] : el.tagName) + ' :: ' + t.slice(0, 40));
    }
    return [...new Set(bad)].slice(0, 18);
  });
}
console.log(JSON.stringify(out, null, 1));
await b.close();
