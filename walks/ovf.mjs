import { launch, settle } from './lib.mjs';
const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const b = await launch();
for (const [w, h, tag] of [[390, 844, 'port'], [844, 390, 'land']]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  for (const hash of ['#/', '#/directory']) {
    await p.goto(`${BASE}/index.html?demo=1${hash}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle(p, 2000);
    const r = await p.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const b = el.getBoundingClientRect();
        if (b.width > 0 && (b.right > innerWidth + 2 || b.left < -2) && getComputedStyle(el).position !== 'fixed') {
          bad.push({ cls: String(el.className || el.tagName).slice(0, 40), l: Math.round(b.left), r: Math.round(b.right) });
          if (bad.length > 4) break;
        }
      }
      return { sw: document.documentElement.scrollWidth, iw: innerWidth, bad: bad.slice(0, 5) };
    });
    console.log(tag, hash, JSON.stringify(r));
  }
  await p.close();
}
await b.close();
