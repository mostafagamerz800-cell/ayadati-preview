import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const stamp = process.env.STAMP;
for (const [hash, name] of [['#/join', 'v2-auth-en'], ['#/directory/clinic-4rot386rvs?doctor=4ROt386rvshqJJyoxh7VBgxBLgz1', 'v2-clinic-en'], ['#/directory', 'v2-directory-en']]) {
  await p.goto(`http://localhost:8052/index.html?demo=1${hash}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(p, 3000);
  await p.evaluate(() => window.pfLang.set('en'));
  await new Promise((r) => setTimeout(r, 1600));
  await p.screenshot({ path: `/downloads/${name}-${stamp}-390.png` });
}
const arrow = await p.evaluate(() => { const b2 = document.querySelector('.aya-back svg'); return b2 ? getComputedStyle(b2).transform : 'none'; });
console.log('back arrow transform:', arrow);
await b.close();
