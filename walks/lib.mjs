import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

export const CHROME = '/usr/bin/google-chrome';

export const DEVICES = {
  phone: { width: 390, height: 844, dpr: 2, isMobile: true, hasTouch: true },
  desktop: { width: 1440, height: 900, dpr: 1, isMobile: false, hasTouch: false },
};

export async function launch() {
  return puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--disable-dev-shm-usage'],
  });
}

export async function openPage(browser, device, base, hashPath = '') {
  const page = await browser.newPage();
  const d = DEVICES[device];
  await page.setViewport({ width: d.width, height: d.height, deviceScaleFactor: d.dpr, isMobile: d.isMobile, hasTouch: d.hasTouch });
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error') logs.push(`[console] ${m.text()}`); });
  page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
  page.on('requestfailed', (r) => logs.push(`[reqfail] ${r.url()} ${r.failure() && r.failure().errorText}`));
  await page.goto(base + hashPath, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page);
  return { page, logs };
}

export async function settle(page, ms = 900) {
  try {
    await page.waitForFunction(() => {
      const boot = document.getElementById('clinic-boot');
      const root = document.getElementById('root');
      if (!root) return true;
      const bootHidden = !boot || boot.hidden || getComputedStyle(boot).display === 'none';
      return bootHidden && root.children.length > 0 && root.offsetHeight > 0;
    }, { timeout: 15000 });
  } catch (e) { /* the walk assertion reports it */ }
  await new Promise((r) => setTimeout(r, ms));
}

export async function shot(page, dir, name, full = false) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: full });
  return file;
}

export const LINT = () => {
  const dialect = ['إيه', 'ازاي', 'إزاي', 'عايز', 'بتاع', 'كده', 'كدا', 'عشان', 'لسه', 'دلوقتي', 'بيدير', 'بيشتغل', 'مفيش', 'أوي', 'برضه', 'امتى', 'امتي', 'أيوه', 'مجاش', 'هيظهر', 'اتبعتت', 'تبعتلهم', 'ملوش', 'ابعت', 'ابعتها', 'بيتبعت'];
  const out = { westernDigits: [], latinDigits: [], dialect: [], brandMisspelled: [], overflowX: 0, dir: document.documentElement.dir, title: document.title, visibleText: 0 };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    if (!el) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden]')) continue;
    const t = (node.textContent || '').trim();
    if (!t) continue;
    out.visibleText += 1;
    const key = t + '|' + (el.className || '');
    if (seen.has(key)) continue;
    seen.add(key);
    if (/[\u0600-\u06FF]/.test(t) && /[0-9]/.test(t)) out.westernDigits.push(t.slice(0, 120));
    // Latin digits anywhere they are visible, not just next to Arabic: dates, times,
    // step numbers and counts all shipped as 2026-12-19 and 09:00 before.
    if (/[0-9]/.test(t) && !/^https?:|www\.|^\+?\d{10,}$|^01\d{9}$/.test(t.trim())) out.latinDigits.push(t.slice(0, 120));
    for (const d of dialect) if (t.includes(d)) out.dialect.push(d + ' :: ' + t.slice(0, 100));
    if (t.includes('عيادتي حالا')) out.brandMisspelled.push(t.slice(0, 80));
  }
  out.overflowX = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
  return out;
};

// The Auth emulator has no mailer: a verification send lands as an oobCode under the
// emulator's own project id. Applying it is the same step a person takes from the email,
// so a walk that needs a verified account walks the same path a person does.
export async function verifyAccount(page, email) {
  const list = await (await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-ayadati/oobCodes')).json();
  const codes = (list.oobCodes || []).filter((c) => c.email === email && c.requestType === 'VERIFY_EMAIL');
  const hit = codes[codes.length - 1];
  if (!hit) return false;
  const r = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:update?key=walk', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ oobCode: hit.oobCode }),
  });
  const j = await r.json().catch(() => ({}));
  if (j.emailVerified !== true) return false;
  // The app holds the token it signed in with. Reloading the user and forcing a fresh token
  // is what the person's own «تحقّقت من بريدي» does, so the walk does the same instead of
  // reloading the page and losing the state the flow is in.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 6000));
  const refreshed = await page.evaluate(() => {
    const g = document.getElementById('verify-gate');
    return !(g && getComputedStyle(g).display !== 'none');
  });
  return refreshed === true;
}
