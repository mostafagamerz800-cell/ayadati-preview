import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const logs = [];
p.on('pageerror', (e) => logs.push('JSERR ' + e.message.slice(0, 100)));
p.on('response', (r) => { if (r.status() >= 400) logs.push(r.status() + ' ' + r.url().slice(0, 100)); });
await p.goto('https://ayadatihalan.com/preview/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p, 9000);
const st = await p.evaluate(() => ({ url: location.href, bootHidden: document.getElementById('clinic-boot')?.hidden, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 140) }));
await p.screenshot({ path: '/downloads/repro3-nodemo-390.png' });
// and the redirect case
const p2 = await b.newPage();
await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p2.goto('https://ayadatihalan.com/preview?demo=1', { waitUntil: 'domcontentloaded', timeout: 90000 });
await settle(p2, 8000);
const st2 = await p2.evaluate(() => ({ url: location.href, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 100) }));
console.log(JSON.stringify({ st, st2, logs: logs.slice(0, 8) }, null, 1));
await b.close();
