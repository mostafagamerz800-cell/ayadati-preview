import { launch } from './lib.mjs';
const URL_ = process.env.URL || 'http://localhost:8099/preview/?v=5&demo=1#/';
const SHOT = process.env.SHOT || '/downloads/preview-first-screen-390.png';
const b = await launch();
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setUserAgent(UA);
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const cdp = await p.createCDPSession();
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8 });
const t0 = Date.now();
await p.goto(URL_, { waitUntil: 'domcontentloaded', timeout: 180000 });
const domMs = Date.now() - t0;
let interactive = null;
try {
  await p.waitForFunction(() => { const el = document.querySelector('.landing-lang, .landing-signin, #root main'); return !!el; }, { timeout: 180000 });
  interactive = Date.now() - t0;
} catch (e) { interactive = 'timeout'; }
await new Promise((r) => setTimeout(r, 1200));
await p.screenshot({ path: SHOT });
const perf = await p.evaluate(() => {
  const n = performance.getEntriesByType('navigation')[0] || {};
  const res = performance.getEntriesByType('resource').map((r) => ({ n: r.name.split('/').pop().slice(0, 30), s: r.transferSize, d: Math.round(r.duration) }));
  return { hash: location.hash, domContentLoaded: Math.round(n.domContentLoadedEventEnd || 0), transfer: n.transferSize, encoded: n.encodedBodySize, decoded: n.decodedBodySize, resources: res.filter((r) => r.s > 0), firstText: (document.getElementById('root') || document.body).innerText.replace(/\n+/g, ' | ').slice(0, 160) };
});
console.log(JSON.stringify({ domMs, interactive, perf }, null, 1));
await b.close();
