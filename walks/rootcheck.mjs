import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const out = {};
for (const url of ['https://ayadatihalan.com/', 'https://ayadatihalan.com/preview/']) {
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await settle(p, 7000);
  out[url] = await p.evaluate(() => { const boot = document.getElementById('clinic-boot'); const cs = boot ? getComputedStyle(boot) : null; return { hidden: boot?.hidden, display: cs?.display, opacity: cs?.opacity, z: cs?.zIndex, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 60) }; });
}
console.log(JSON.stringify(out, null, 1));
await b.close();
