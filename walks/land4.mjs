import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 80)));
await p.goto('http://localhost:8070/index.html?demo=1#/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 3000);
await p.screenshot({ path: '/downloads/lang-ar-landing-chip-390.png' });
await p.evaluate(() => document.querySelector('.landing-lang').click());
await new Promise((r) => setTimeout(r, 2200));
const en = await p.evaluate(() => {
  const btn = document.getElementById('landing-book');
  const svg = btn ? btn.querySelector('svg') : null;
  return { dir: document.documentElement.dir, chip: document.querySelector('.landing-lang')?.textContent, bookText: btn?.textContent?.trim(), svgTransform: svg ? getComputedStyle(svg).transform : null };
});
await p.screenshot({ path: '/downloads/lang-en-landing-chip-390.png' });
console.log(JSON.stringify({ en, errs: errs.slice(0, 2) }, null, 1));
await b.close();
