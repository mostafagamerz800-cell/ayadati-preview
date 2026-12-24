import { launch, settle } from './lib.mjs';
const b = await launch();
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const logs = [];
p.on('console', (m) => { if (m.type() === 'error') logs.push('console: ' + m.text().slice(0, 160)); });
p.on('pageerror', (e) => logs.push('pageerror: ' + e.message.slice(0, 160)));
p.on('requestfailed', (r) => logs.push('reqfail: ' + r.url().slice(0, 120) + ' ' + (r.failure()?.errorText || '')));
p.on('response', (r) => { if (r.status() >= 400) logs.push('http ' + r.status() + ': ' + r.url().slice(0, 120)); });
// 1. visit the live root first, let the service worker register
await p.goto('https://ayadatihalan.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 6000);
const swRoot = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistrations(); return r.map((x) => ({ scope: x.scope, active: !!x.active })); });
logs.push('SW after root: ' + JSON.stringify(swRoot));
// 2. now the preview in the same profile
await p.goto('https://ayadatihalan.com/preview/?demo=1#/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 7000);
const st = await p.evaluate(() => ({ url: location.href, rootKids: document.getElementById('root')?.children.length, boot: !document.getElementById('clinic-boot')?.hidden, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 120) }));
await p.screenshot({ path: '/downloads/repro-preview-390.png' });
// 3. without the trailing slash
const p2 = await ctx.newPage();
await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const r2 = await p2.goto('https://ayadatihalan.com/preview', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch((e) => ({ status: () => 'ERR ' + e.message.slice(0, 60) }));
const st2 = await p2.evaluate(() => ({ url: location.href, title: document.title, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 100) }));
console.log(JSON.stringify({ st, st2, noSlashStatus: typeof r2.status === 'function' ? r2.status() : null, logs: logs.slice(-14) }, null, 1));
await b.close();
