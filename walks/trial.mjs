import { launch } from './lib.mjs';
const BASE = process.env.BASE || 'http://localhost:8099';
const out = [];
const b = await launch();
for (const name of ['palette-2', 'palette-3']) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${BASE}/trial/${name}/index.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1500));
  const info = await p.evaluate(() => {
    const lum = (c) => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map((v) => Number(v) / 255).map((v) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)); };
    const pick = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); let bg = cs.backgroundColor; let node = el; while (node && (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent')) { node = node.parentElement; if (!node) break; bg = getComputedStyle(node).backgroundColor; } return { sel, color: cs.color, bg: bg === 'rgba(0, 0, 0, 0)' ? 'rgb(255,255,255)' : bg, ratio: Math.round(ratio(cs.color, bg === 'rgba(0, 0, 0, 0)' ? 'rgb(255,255,255)' : bg) * 10) / 10 }; };
    const cta = Array.from(document.querySelectorAll('a,button')).find((el) => /ابدأ|جرّب|سجّل/.test(el.textContent || ''));
    let ctaInfo = null;
    if (cta) { const cs = getComputedStyle(cta); ctaInfo = { text: (cta.textContent || '').trim().slice(0, 20), color: cs.color, bg: cs.backgroundColor, ratio: Math.round(ratio(cs.color, cs.backgroundColor) * 10) / 10 }; }
    return {
      text: document.body.innerText.replace(/\s+/g, ' ').trim().length,
      h1: (document.querySelector('h1') || {}).innerText || '',
      pairs: [pick('h1'), pick('p'), pick('.m-btn-primary') || pick('a[href*="join"]')].filter(Boolean),
      cta: ctaInfo,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
    };
  });
  await p.screenshot({ path: `/downloads/trial-${name}-390-top.png` });
  out.push({ name, errs, ...info });
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
