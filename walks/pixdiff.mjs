import { launch } from './lib.mjs';
import fs from 'fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const SECTIONS = [
  ['header', 'header.marketing-brand'],
  ['hero', 'section.marketing-hero'],
  ['identity', 'section.marketing-identity'],
  ['motion', 'section.marketing-motion'],
  ['points', 'section.marketing-points'],
  ['directory', 'section.marketing-directory'],
  ['trust', 'section.marketing-trust'],
  ['faq', 'section.marketing-faq'],
  ['footer', 'footer.marketing-footer'],
  ['reviews', '#pf-site-reviews'],
];

const grab = async (url, tag) => {
  const b = await launch();
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await p.goto(url, { waitUntil: 'load', timeout: 90000 });
  await p.evaluate(async () => {
    const st = document.createElement('style');
    st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
    document.head.appendChild(st);
    document.querySelectorAll('section[class*=marketing-], footer[class*=marketing-]').forEach(e => e.classList.add('is-in'));
    const lis = document.querySelectorAll('.marketing-motion li');
    lis.forEach(x => x.classList.remove('is-on'));
    if (lis[0]) lis[0].classList.add('is-on');
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }
  });
  await new Promise(r => setTimeout(r, 1200));
  // Freeze the live page's step rotator right before the shot, so both pages are
  // captured on the same step instead of at random phases.
  await p.evaluate(() => {
    for (let i = 1; i < 5000; i++) { clearInterval(i); clearTimeout(i); }
    const lis = document.querySelectorAll('.marketing-motion li');
    lis.forEach(x => x.classList.remove('is-on'));
    if (lis[0]) lis[0].classList.add('is-on');
  });
  await new Promise(r => setTimeout(r, 250));
  const out = {};
  for (const [name, sel] of SECTIONS) {
    const el = await p.$(sel);
    if (!el) { out[name] = null; continue; }
    const path = `/downloads/diff-${tag}-${name}.png`;
    await el.screenshot({ path }).catch(() => {});
    out[name] = path;
  }
  await b.close();
  return out;
};

const a = await grab(process.argv[2], 'root');
const b2 = await grab(process.argv[3], 'next');
const result = {};
for (const [name] of SECTIONS) {
  const pa = a[name], pb = b2[name];
  if (!pa || !pb || !fs.existsSync(pa) || !fs.existsSync(pb)) { result[name] = 'missing'; continue; }
  const A = PNG.sync.read(fs.readFileSync(pa));
  const B = PNG.sync.read(fs.readFileSync(pb));
  const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
  if (Math.abs(A.width - B.width) > 2 || Math.abs(A.height - B.height) > 2) {
    result[name] = { sizeMismatch: [A.width + 'x' + A.height, B.width + 'x' + B.height] };
    continue;
  }
  const crop = (img) => {
    const outPng = new PNG({ width: w, height: h });
    PNG.bitblt(img, outPng, 0, 0, w, h, 0, 0);
    return outPng;
  };
  const A2 = crop(A), B2 = crop(B);
  const diff = new PNG({ width: w, height: h });
  const n = pixelmatch(A2.data, B2.data, diff.data, w, h, { threshold: 0.1 });
  fs.writeFileSync(`/downloads/diffmap-${name}.png`, PNG.sync.write(diff));
  result[name] = { match: +(100 * (1 - n / (w * h))).toFixed(2), pixels: n, size: `${A.width}x${A.height}` };
}
console.log(JSON.stringify(result, null, 1));
