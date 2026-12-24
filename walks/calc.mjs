import { launch, settle } from './lib.mjs';
const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const b = await launch();
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 90)));
await p.goto(`${BASE}/calculators.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await new Promise((r) => setTimeout(r, 900));
const out = {};
out.arDir = await p.evaluate(() => document.documentElement.dir);
out.arDisclaimer = await p.evaluate(() => document.getElementById('disclaimer').textContent.trim());
// reference values from the published equations
const fill = async (id, v) => p.evaluate((i, x) => { const e = document.getElementById(i); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, id, v);
await fill('bmi-w', '70'); await fill('bmi-h', '175');
await fill('bsa-w', '70'); await fill('bsa-h', '175');
await fill('cr-v', '1'); 
await fill('g-age', '60'); await fill('g-cr', '1.0');
out.arBmi = await p.evaluate(() => document.getElementById('bmi-out').textContent);
out.arBsa = await p.evaluate(() => document.getElementById('bsa-out').textContent);
out.arCr = await p.evaluate(() => document.getElementById('cr-out').textContent);
out.arEgfrMale = await p.evaluate(() => document.getElementById('g-out').textContent);
const nums = await p.evaluate(() => ({ bmi: window.__calc.bmi(70, 175), bsa: window.__calc.bsa(70, 175), egfrM: window.__calc.egfr(60, 1.0, 'm'), egfrF: window.__calc.egfr(60, 1.0, 'f') }));
out.nums = nums;
await p.evaluate(() => document.getElementById('lang').click());
await new Promise((r) => setTimeout(r, 500));
out.enDir = await p.evaluate(() => document.documentElement.dir);
out.enBmi = await p.evaluate(() => document.getElementById('bmi-out').textContent);
out.enEgfr = await p.evaluate(() => document.getElementById('g-out').textContent);
out.enTitle = await p.evaluate(() => document.getElementById('title').textContent);
await p.screenshot({ path: '/downloads/calc-en-390.png' });
const checks = [
  ['calculators: BMI of 70 kg at 175 cm is 22.9 (WHO)', Math.abs(nums.bmi - 22.857) < 0.01],
  ['calculators: BSA (Mosteller) of 70 kg at 175 cm is 1.84 m²', Math.abs(nums.bsa - 1.8447) < 0.005],
  ['calculators: CKD-EPI 2021 male 60y Scr 1.0 is 86 mL/min/1.73m²', Math.abs(nums.egfrM - 86.2) < 0.6],
  ['calculators: CKD-EPI 2021 female 60y Scr 1.0 is 65 mL/min/1.73m²', Math.abs(nums.egfrF - 64.5) < 0.8],
  ['calculators: 1 mg/dL creatinine converts to 88.4 µmol/L', /[٨8][.,٫][٤4]/.test(out.arCr) && /µmol/.test(out.arCr)],
  ['calculators: Arabic shows Arabic-Indic digits', /[٠-٩]/.test(out.arBmi)],
  ['calculators: English shows Latin digits', /^[0-9]/.test(out.enBmi)],
  ['calculators: direction follows the language', out.arDir === 'rtl' && out.enDir === 'ltr'],
  ['calculators: the clinical-judgement notice is present', /بديل عن الحكم السريري/.test(out.arDisclaimer)],
  ['calculators: no page errors', errs.length === 0],
];
let fail = 0;
for (const [name, ok] of checks) { console.log((ok ? 'PASS  ' : 'FAIL  ') + name); if (!ok) fail++; }
console.log(JSON.stringify(out, null, 1));
console.log(`${checks.length - fail}/${checks.length} passed`);
await b.close();
process.exit(fail ? 1 : 0);
