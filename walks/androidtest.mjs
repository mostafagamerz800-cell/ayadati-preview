import { launch } from './lib.mjs';
const b = await launch();
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
async function probe(url, shot) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setUserAgent(UA);
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
  const logs = [];
  p.on('console', (m) => { if (m.type() === 'error') logs.push('console: ' + m.text().slice(0, 140)); });
  p.on('pageerror', (e) => logs.push('pageerror: ' + e.message.slice(0, 140)));
  p.on('requestfailed', (r) => logs.push('failed: ' + r.url().slice(0, 110) + ' ' + (r.failure()?.errorText || '')));
  p.on('response', (r) => { if (r.status() >= 400) logs.push('http ' + r.status() + ' ' + r.url().slice(0, 110)); });
  const t0 = Date.now();
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 12000));
  const state = await p.evaluate(() => {
    const boot = document.getElementById('clinic-boot');
    const root = document.getElementById('root');
    return {
      url: location.href,
      title: document.title,
      bootHidden: boot ? (boot.hidden || getComputedStyle(boot).display === 'none') : null,
      rootKids: root ? root.children.length : null,
      text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 160),
      hasErrorScreen: /تعذر فتح الصفحة|أعد المحاولة|Something went wrong/.test(document.body.innerText || ''),
    };
  });
  await p.screenshot({ path: shot });
  await ctx.close();
  return { url, ms: Date.now() - t0, state, logs: logs.slice(0, 10) };
}
const a = await probe('https://ayadatihalan.com/preview/', '/downloads/android-preview-plain-390.png');
const c = await probe('https://ayadatihalan.com/preview/?demo=1#/', '/downloads/android-preview-demo-390.png');
console.log(JSON.stringify({ a, c }, null, 1));
await b.close();
