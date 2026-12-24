import { launch, settle } from './lib.mjs';
const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const OUT = process.env.OUT || '/downloads';
const b = await launch();
const clinic = 'clinic-8xvuxmrvez';

async function shot(name, w, h, hash, mobile) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  await p.goto(`${BASE}/index.html?demo=1${hash}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(p, 1800);
  const info = await p.evaluate(() => {
    const root = document.getElementById('root');
    const nav = document.querySelector('nav, [class*=bottom], [class*=tabbar]');
    return {
      bodyText: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 140),
      rootH: root ? root.offsetHeight : 0,
      scrollH: document.documentElement.scrollHeight,
      winH: innerHeight,
      canScroll: document.documentElement.scrollHeight > innerHeight + 4,
      navRect: nav ? { top: Math.round(nav.getBoundingClientRect().top), h: Math.round(nav.getBoundingClientRect().height), cls: String(nav.className).slice(0,40) } : null,
    };
  });
  await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  console.log(name, JSON.stringify(info));
  await p.close();
}

await shot('diag-land-dir', 844, 390, '#/directory', true);
await shot('diag-land-clinic', 844, 390, `#/clinic/${clinic}`, true);
await shot('diag-land-home', 844, 390, '#/', true);
await shot('diag-port-clinic', 390, 844, `#/clinic/${clinic}`, true);
await b.close();
