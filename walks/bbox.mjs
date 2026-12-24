import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('http://localhost:8071/index.html?demo=1#/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 3000);
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('button svg, a svg')].map((s) => { let bb; try { bb = s.getBBox(); } catch (e) { bb = null; } return { cls: s.parentElement.className, w: bb ? Math.round(bb.width) : null, h: bb ? Math.round(bb.height) : null, vb: s.getAttribute('viewBox') }; }).slice(0, 10))));
await b.close();
