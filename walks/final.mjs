import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const [hash, name] of [['#/join', 'final-auth-en-390'], ['#/directory', 'final-directory-en-390'], ['#/', 'final-landing-en-390']]) {
  await p.goto(`http://localhost:8061/index.html?demo=1${hash}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(p, 2800);
  await p.evaluate(() => window.pfLang.set('en'));
  await new Promise((r) => setTimeout(r, 1400));
  await p.screenshot({ path: `/downloads/${name}.png` });
}
console.log('done');
await b.close();
