import { launch, settle } from './lib.mjs';
const b = await launch();
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');
await p.goto('https://ayadatihalan.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 4000);
await p.evaluate(async () => { try { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; } catch (e) {} });
const out = {};
for (const url of ['https://ayadatihalan.com/preview/', 'https://ayadatihalan.com/preview/?demo=1#/', 'https://ayadatihalan.com/preview/#/directory']) {
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await settle(p, 6000);
  out[url] = await p.evaluate(() => ({ boot: document.getElementById('clinic-boot')?.hidden, ctrl: !!navigator.serviceWorker.controller, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 70) }));
}
await p.screenshot({ path: '/downloads/swtest2-preview-390.png' });
console.log(JSON.stringify(out, null, 1));
await b.close();
