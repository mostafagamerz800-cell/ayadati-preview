import { launch, settle } from './lib.mjs';
const BASE = 'http://localhost:8086';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const out = {};
for (const h of ['#/directory', '#/login', '#/join']) {
  await p.goto(`${BASE}/index.html?demo=1${h}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(p, 2500);
  out[h] = await p.evaluate(() => ({ chip: !!document.querySelector('.pf-lang-toggle'), dir: document.documentElement.dir, head: (document.querySelector('h1,h2,h3')?.textContent || '').trim().slice(0, 30) }));
}
// flip on the directory and see whether the text changes
await p.goto(`${BASE}/index.html?demo=1#/directory`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 2500);
const ar = await p.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 90));
await p.evaluate(() => window.pfLang.set('en'));
await new Promise((r) => setTimeout(r, 1500));
const en = await p.evaluate(() => ({ dir: document.documentElement.dir, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 90) }));
await p.screenshot({ path: '/downloads/lang-en-directory-390.png' });
console.log(JSON.stringify({ out, ar, en }, null, 1));
await b.close();
