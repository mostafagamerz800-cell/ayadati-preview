import { launch } from './lib.mjs';
const b = await launch();
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
async function run(url) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setUserAgent(UA);
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 7000));
  const s = await p.evaluate(() => ({ hash: location.hash, text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 80) }));
  await ctx.close();
  return { url, s };
}
const out = [];
out.push(await run('https://ayadatihalan.com/preview/?v=2&demo=1'));
out.push(await run('https://ayadatihalan.com/preview/'));
out.push(await run('https://ayadatihalan.com/?demo=1'));
console.log(JSON.stringify(out, null, 1));
await b.close();
