import { launch } from './lib.mjs';
const b = await launch();
async function timeToBoot(url) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const t0 = Date.now();
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  let ok = false;
  try {
    await p.waitForFunction(() => { const boot = document.getElementById('clinic-boot'); return !boot || boot.hidden || getComputedStyle(boot).display === 'none'; }, { timeout: 40000 });
    ok = true;
  } catch (e) {}
  const ms = Date.now() - t0;
  const txt = await p.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 70));
  await p.close();
  return { url, ok, ms, txt };
}
const a = await timeToBoot('https://ayadatihalan.com/?demo=1#/');
const c = await timeToBoot('https://ayadatihalan.com/preview/?demo=1#/');
const d = await timeToBoot('https://ayadatihalan.com/preview/');
console.log(JSON.stringify([a, c, d], null, 1));
await b.close();
