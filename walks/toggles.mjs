import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('http://localhost:8084/index.html?demo=1#/directory', { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 2500);
const info = await p.evaluate(() => {
  const out = [];
  for (const sel of ['.theme-toggle', '.pf-lang-toggle']) {
    const el = document.querySelector(sel);
    if (!el) { out.push({ sel, missing: true }); continue; }
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out.push({ sel, cls: el.className, pos: cs.position, top: cs.top, left: cs.left, inset: cs.inset, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, parent: el.parentElement.className, parentDisplay: getComputedStyle(el.parentElement).display });
  }
  return out;
});
console.log(JSON.stringify(info, null, 1));
await b.close();
