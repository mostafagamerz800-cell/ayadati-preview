import { launch, settle } from './lib.mjs';
const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto(`${BASE}/index.html?demo=1#/directory`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 2500);
await p.evaluate(() => { const x = [...document.querySelectorAll('button')].filter((y) => (y.textContent || '').includes('احجز مع الطبيب')); if (x[0]) x[0].click(); });
await settle(p, 4000);
await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
await new Promise((r) => setTimeout(r, 2000));
const info = await p.evaluate(() => ({
  btns: [...document.querySelectorAll('button')].map((x) => (x.textContent || '').trim().slice(0, 22)).filter(Boolean).slice(0, 40),
  bars: [...document.querySelectorAll('.app-bottom-bar,.mobile-book-bar')].map((x) => ({ cls: x.className, r: Math.round(x.getBoundingClientRect().top) })),
  hash: location.hash,
  tail: (document.body.innerText || '').replace(/\s+/g, ' ').slice(-260),
}));
console.log(JSON.stringify(info, null, 1));
await p.screenshot({ path: '/downloads/probe-clinic-bottom.png' });
await b.close();
