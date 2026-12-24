import { launch, settle } from './lib.mjs';
const b = await launch();
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const logs = [];
p.on('pageerror', (e) => logs.push('JSERR ' + e.message.slice(0, 100)));
p.on('response', (r) => { if (r.status() >= 400) logs.push(r.status() + ' ' + r.url().slice(0, 110)); });
// register the ROOT service worker exactly as the app does when notifications are enabled
await p.goto('https://ayadatihalan.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 5000);
const reg = await p.evaluate(async () => { try { const r = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; return { scope: r.scope, active: !!r.active }; } catch (e) { return { err: String(e).slice(0, 80) }; } });
// now open the preview in the same profile with that worker controlling the scope
await p.goto('https://ayadatihalan.com/preview/?demo=1#/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 7000);
const st = await p.evaluate(() => ({ url: location.href, controller: navigator.serviceWorker.controller?.scriptURL || 'none', bootHidden: document.getElementById('clinic-boot')?.hidden, rootKids: document.getElementById('root')?.children.length, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 90) }));
await p.screenshot({ path: '/downloads/swtest-preview-390.png' });
// and without the query, since a chat app may drop it
const p2 = await ctx.newPage();
await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p2.goto('https://ayadatihalan.com/preview/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p2, 6000);
const st2 = await p2.evaluate(() => ({ bootHidden: document.getElementById('clinic-boot')?.hidden, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 90) }));
console.log(JSON.stringify({ reg, st, st2, logs: logs.slice(0, 6) }, null, 1));
await b.close();
