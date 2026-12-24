import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('https://ayadatihalan.com/?demo=1#/directory/clinic-4rot386rvs?doctor=4ROt386rvshqJJyoxh7VBgxBLgz1', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 6000);
const m = await p.evaluate(() => {
  const nav = document.querySelector('.app-pill.aya-app-nav');
  const r = nav ? nav.getBoundingClientRect() : null;
  return { vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth, nav: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) } : null, bodyPad: getComputedStyle(document.body).paddingBottom };
});
console.log(JSON.stringify(m));
await p.screenshot({ path: '/downloads/live-landscape-fixed-844.png' });
await b.close();
