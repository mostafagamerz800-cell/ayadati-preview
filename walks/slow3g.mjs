import { launch } from './lib.mjs';
const b = await launch();
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setUserAgent(UA);
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const cdp = await p.createCDPSession();
await cdp.send('Network.enable');
// Slow 3G: 400 kbps down, 400 ms RTT
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8 });
let bytes = 0;
p.on('response', async (r) => { try { const h = r.headers(); bytes += Number(h['content-length'] || 0); } catch (e) {} });
const t0 = Date.now();
await p.goto('https://ayadatihalan.com/preview/?v=3&demo=1#/', { waitUntil: 'domcontentloaded', timeout: 120000 });
const domMs = Date.now() - t0;
let interactive = null;
try {
  await p.waitForFunction(() => { const el = document.querySelector('.landing-lang, .landing-signin'); return !!el; }, { timeout: 120000 });
  interactive = Date.now() - t0;
} catch (e) { interactive = 'timeout'; }
await p.screenshot({ path: '/downloads/slow3g-preview-390.png' });
const perf = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0] || {}; const res = performance.getEntriesByType('resource').map((r) => ({ n: r.name.slice(-40), s: r.transferSize, d: Math.round(r.duration) })); return { domContentLoaded: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), transfer: n.transferSize, encoded: n.encodedBodySize, decoded: n.decodedBodySize, resources: res.filter((r) => r.s > 0).slice(0, 8) }; });
console.log(JSON.stringify({ domMs, interactive, bytes, perf }, null, 1));
await b.close();
