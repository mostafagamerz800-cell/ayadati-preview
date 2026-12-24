import { launch, settle } from './lib.mjs';
const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto(`${BASE}/index.html?demo=1#/login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 2500);
// sign in as the demo patient
await p.evaluate(() => {
  const set = (sel, v) => { const e = document.querySelector(sel); if (!e) return; const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
  set('#auth-email', 'cqqecs@mail.instinct.com');
  set('#auth-password', 'AyadatiDemo2026!');
  const btn = [...document.querySelectorAll('button')].find((x) => /دخول/.test(x.textContent || ''));
  if (btn) btn.click();
});
await new Promise((r) => setTimeout(r, 6000));
console.log('hash after login:', await p.evaluate(() => location.hash));
for (const h of ['#/patient', '#/directory', '#/notices', '#/']) {
  await p.evaluate((x) => { location.hash = x; }, h);
  await new Promise((r) => setTimeout(r, 2500));
  const info = await p.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('#root *')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width > 40 && r.width < 620 && r.height > 120 && el.children.length >= 1) {
        const cls = String(el.className || '');
        if (/page|main|container|portal|shell|wrap|content|layout/.test(cls)) out.push({ cls: cls.slice(0, 46), w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right) });
      }
    }
    return { vw: innerWidth, top: out.slice(0, 6) };
  });
  console.log(h, JSON.stringify(info));
}
await p.screenshot({ path: '/downloads/land-patient.png' });
await b.close();
