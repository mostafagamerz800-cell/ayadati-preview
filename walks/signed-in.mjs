import { launch, openPage, shot, LINT, verifyAccount } from './lib.mjs';
import fs from 'node:fs';

const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const OUT = new URL('./shots/', import.meta.url).pathname;
const results = [];
const check = (walk, name, ok, detail = '') => results.push({ walk, name, ok, detail });

const browser = await launch();
const page = await browser.newPage();
const errors = [];
const failed = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
page.on('requestfailed', (r) => failed.push(`${r.url().slice(0, 120)} :: ${r.failure() && r.failure().errorText}`));
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

const email = `walk${Date.now()}@example.com`;

// 1. create a throwaway account inside the emulator
await page.goto(`${BASE}/index.html?emu=1#/join`, { waitUntil: 'domcontentloaded' });
await new Promise((r) => setTimeout(r, 3500));
await page.evaluate((em) => {
  const set = (el, v) => {
    const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value');
    d.set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  set(document.getElementById('auth-name'), 'عيادة المشي');
  set(document.getElementById('auth-email'), em);
  set(document.getElementById('auth-password'), 'Walk123456!');
}, email);
await page.click('.auth-submit');
await new Promise((r) => setTimeout(r, 6000));
const afterSignup = await page.evaluate(() => ({ hash: location.hash, text: document.getElementById('root').innerText.slice(0, 300) }));
await shot(page, OUT, 'signed-in-after-signup');
check('signup', 'a throwaway account is created and the app leaves the auth screen', !afterSignup.text.includes('كلمة المرور'), afterSignup.hash);
check('signup', 'the clinic registration form opens', afterSignup.text.includes('سجّل عيادتك') || afterSignup.hash !== '#/join', afterSignup.text.replace(/\n+/g, ' | ').slice(0, 80));

// An account is created at signup but the app is gated until the address is confirmed.
const gate = await page.evaluate(() => {
  const g = document.getElementById('verify-gate');
  return g ? { shown: getComputedStyle(g).display !== 'none', text: g.innerText.replace(/\n+/g, ' | ').slice(0, 200) } : null;
});
check('signup', 'an unverified account is stopped at the confirmation screen',
  !!(gate && gate.shown && gate.text.includes('انتظار تأكيد البريد')), JSON.stringify(gate).slice(0, 140));
check('signup', 'the screen names the address the message went to',
  !!(gate && gate.text.includes(email)), (gate && gate.text) ? gate.text.slice(0, 90) : 'no gate');
await shot(page, OUT, 'signup-gate');

// The resend cannot be hammered: one click starts a cooldown that counts down in Arabic-Indic
// digits, and the message above it still reports what the send actually did.
await page.evaluate(() => { const b = document.getElementById('verify-gate-resend'); if (b) b.click(); });
await new Promise((r) => setTimeout(r, 1600));
const cooldown = await page.evaluate(() => {
  const b = document.getElementById('verify-gate-resend');
  const st = document.getElementById('verify-gate-state');
  return { text: b ? b.textContent.trim() : '', disabled: b ? b.disabled : null, state: st ? st.textContent.trim() : '' };
});
check('signup', 'the resend button counts down in Arabic-Indic digits and locks',
  /[٠-٩]/.test(cooldown.text) && cooldown.disabled === true && /ثانية/.test(cooldown.text), JSON.stringify(cooldown).slice(0, 120));
check('signup', 'the cooldown still reports what the send really did',
  cooldown.state.includes('أُرسلت') || cooldown.state.includes('تعذّر'), cooldown.state.slice(0, 90));
await shot(page, OUT, 'signup-gate-cooldown');

const verifiedNow = await verifyAccount(page, email);
check('signup', 'opening the confirmation link marks the account verified', verifiedNow === true, String(verifiedNow));
await new Promise((r) => setTimeout(r, 3000));
const afterVerify = await page.evaluate(() => {
  const g = document.getElementById('verify-gate');
  return { gated: !!(g && getComputedStyle(g).display !== 'none'), text: document.getElementById('root').innerText.replace(/\n+/g, ' | ').slice(0, 160) };
});
check('signup', 'a verified account passes the screen and reaches the clinic form', afterVerify.gated === false && afterVerify.text.includes('سجّل عيادتك'), afterVerify.text.slice(0, 90));

// 2. every signed-in route the account can reach
const routes = ['#/dashboard', '#/patient', '#/messages', '#/accounting', '#/notifications', '#/settings', '#/my-clinics', '#/reception-team'];
for (const hash of routes) {
  await page.evaluate((h) => { location.hash = h; }, hash);
  await new Promise((r) => setTimeout(r, 2200));
  const info = await page.evaluate(() => ({ text: document.getElementById('root').innerText.slice(0, 400), hash: location.hash }));
  const lint = await page.evaluate(LINT);
  await shot(page, OUT, 'signed-in-' + hash.replace(/[#/]/g, '') || 'root');
  check(hash, 'the screen renders', info.text.trim().length > 20, info.text.replace(/\n+/g, ' | ').slice(0, 70));
  check(hash, 'no dialect', lint.dialect.length === 0, lint.dialect.slice(0, 2).join(' ; '));
  check(hash, 'no Western digits in Arabic text', lint.westernDigits.length === 0, lint.westernDigits.slice(0, 2).join(' ; '));
  check(hash, 'brand spelled with tanween', lint.brandMisspelled.length === 0, lint.brandMisspelled.join(' ; '));
  check(hash, 'no horizontal overflow', lint.overflowX === 0, String(lint.overflowX));
}

// The Auth emulator has no mailer, so the verification send answers 400 there and the
// browser logs the failed request. That is the emulator, not the product.
check('console', 'no page errors while signed in',
  errors.filter((e) => !e.includes('favicon') && !(e.includes('400') && e.includes('Failed to load resource'))).length === 0,
  errors.slice(0, 3).join(' | '));

// The dashboard metric values must render a number, never a placeholder glyph.
// The inlined Tajawal webfont has no Arabic-Indic digits and draws its notdef
// (a diamond) for them, so a value alone can turn into a diamond on a device
// whose fallback fonts lack U+0660. This assertion pins that.
await page.evaluate(() => { location.hash = '#/dashboard'; });
await new Promise((r) => setTimeout(r, 2500));
const metrics = await page.evaluate(() => ['dash-visits', 'dash-cash', 'dash-owed', 'dash-noshow'].map((id) => {
  const el = document.getElementById(id);
  return el ? { id, text: el.textContent.trim(), codes: [...el.textContent.trim()].map((c) => c.codePointAt(0)) } : { id, text: 'MISSING', codes: [] };
}));
const hasDigit = (m) => m.codes.some((c) => (c >= 0x660 && c <= 0x669) || (c >= 0x30 && c <= 0x39));
check('dashboard', 'every metric card holds a digit character', metrics.every(hasDigit), JSON.stringify(metrics));
// The character being right is not enough: the resolved font has to have a glyph
// for it. The inlined Tajawal subset does not cover U+0660..U+0669 and draws its
// notdef (a diamond) instead, so this check is the one that catches the diamond.
const coverage = await page.evaluate(() => {
  const el = document.getElementById('dash-visits');
  if (!el) return { ok: false, why: 'no dash-visits element' };
  const cs = getComputedStyle(el);
  const width = (text) => {
    const s = document.createElement('span');
    s.style.cssText = `position:fixed;left:-9999px;top:0;font-family:${cs.fontFamily};font-weight:${cs.fontWeight};font-size:${cs.fontSize}`;
    s.textContent = text;
    document.body.appendChild(s);
    const w = s.getBoundingClientRect().width;
    s.remove();
    return w;
  };
  // A digit that the resolved font cannot draw falls back to its notdef glyph,
  // which is the same width as any other missing character. Equal widths mean a
  // diamond on screen, which is what a bare Tajawal digit used to do.
  const digit = width('\u0660');
  const missing = width('\uE000');
  return { ok: Math.abs(digit - missing) > 0.5, digit, missing, text: el.textContent.trim() };
});
check('dashboard', 'the metric digit draws as a digit, not a placeholder glyph', coverage.ok, JSON.stringify(coverage));

// The reception door, signed out. A secretary who has no invite yet must not be
// dropped into a patient account: the card offers sign-in only, and says where
// reception access comes from.
{
  const ctx = await browser.createBrowserContext();
  const rp = await ctx.newPage();
  await rp.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await rp.goto(`${BASE}/index.html?emu=1#/reception`, { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 4500));
  const door = await rp.evaluate(() => ({
    tabs: [...document.querySelectorAll('.auth-mode button')].map((x) => (x.textContent || '').trim()),
    text: (document.getElementById('root')?.innerText || '').replace(/\n+/g, ' | '),
    hash: location.hash,
  }));
  await shot(rp, OUT, 'reception-door');
  check('reception', 'the reception card opens the reception portal, not the patient one', door.hash === '#/reception' && /بوابة الاستقبال/.test(door.text), door.hash);
  check('reception', 'it offers no patient signup door', !door.tabs.some((t) => t === 'حساب جديد'), JSON.stringify(door.tabs));
  check('reception', 'it says reception access comes from an invite link', /برابط دعوة من العيادة/.test(door.text), door.text.slice(0, 120));
  await rp.close();
  await ctx.close();
}

// ---- the feedback screen: formal Arabic, no Latin digits, and it really writes
{
  const { page } = await openPage(browser, 'phone', BASE, '/index.html?emu=1#/feedback');
  await new Promise((r) => setTimeout(r, 2500));
  const fbText = await page.evaluate(() => document.body.innerText);
  await shot(page, OUT, 'feedback-screen');
  check('feedback', 'the feedback screen renders', /رأيك في الموقع/.test(fbText), fbText.slice(0, 60).replace(/\n/g, ' '));
  const fbl = await page.evaluate(LINT);
  check('feedback', 'feedback: no dialect', fbl.dialect.length === 0, fbl.dialect.slice(0, 3).join(' ; '));
  check('feedback', 'feedback: no Latin digits', fbl.latinDigits.length === 0, fbl.latinDigits.slice(0, 3).join(' ; '));
  await page.close();
}

await browser.close();
console.log('\nrequest failures:', JSON.stringify([...new Set(failed)], null, 1));
const failed2 = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.walk}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
console.log(`\n${results.length - failed2.length}/${results.length} passed, ${failed2.length} failed`);
process.exit(failed2.length ? 1 : 0);
