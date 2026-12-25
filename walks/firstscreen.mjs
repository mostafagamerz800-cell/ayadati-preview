import { launch } from './lib.mjs';
const b = await launch();
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
async function run(url, shot, reloadShot) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setUserAgent(UA);
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 8000));
  const s1 = await p.evaluate(() => ({ hash: location.hash, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 90) }));
  await p.screenshot({ path: shot });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 8000));
  const s2 = await p.evaluate(() => ({ hash: location.hash, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 90) }));
  await p.screenshot({ path: reloadShot });
  await ctx.close();
  return { url, s1, s2 };
}
const a = await run('https://ayadatihalan.com/preview/?v=2&demo=1#/', '/downloads/first-a-390.png', '/downloads/first-a-reload-390.png');
console.log(JSON.stringify(a, null, 1));
await b.close();
