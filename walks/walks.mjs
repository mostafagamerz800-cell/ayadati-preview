import { launch, openPage, shot, LINT } from './lib.mjs';
import fs from 'node:fs';

const BASE = process.env.WALK_BASE || 'http://localhost:8099';
const OUT = new URL('./shots/', import.meta.url).pathname;
const results = [];
function check(walk, name, ok, detail = '') {
  results.push({ walk, name, ok, detail });
}

const html = fs.readFileSync(new URL('../index.html', import.meta.url).pathname, 'utf8');
const styleStart = html.indexOf('<style>body{margin:0}');
const style = html.slice(styleStart, html.indexOf('</style>', styleStart) + 8);
const mainStart = html.indexOf('<main id="clinic-boot"');
const main = html.slice(mainStart, html.indexOf('</main>', mainStart) + 7);
const FIXTURE = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' + style + '</head><body>' + main + '</body></html>';

const browser = await launch();

// 1. loading page
{
  const page = await browser.newPage();
  const d = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true };
  await page.setViewport(d);
  await page.setContent(FIXTURE, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 350));
  const info = await page.evaluate(() => {
    const boot = document.getElementById('clinic-boot');
    const mark = document.getElementById('boot-mark');
    const cs = getComputedStyle(boot);
    const ms = getComputedStyle(mark);
    const visibleText = (boot.innerText || '').replace(/\s+/g, ' ').trim();
    return {
      visible: !boot.hidden && cs.display !== 'none',
      text: visibleText,
      markText: mark.textContent.trim(),
      anim: ms.animationName,
      bg: cs.backgroundImage,
      bgColor: cs.backgroundColor,
      imgs: boot.querySelectorAll('img').length,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  await shot(page, OUT, 'loading-phone');
  check('loading', 'the page shows', info.visible);
  // The owner asked for the logo screen back on Dec 20, so the shell carries the mark,
  // not the wordmark: cream page, the stethoscope-heart logo, reveal then breathe.
  check('loading', 'the logo is the only thing on it', info.imgs === 1 && info.text.trim() === '', JSON.stringify({ imgs: info.imgs, text: info.text }));
  check('loading', 'the logo reveals then pulses', /clinic-load-reveal/.test(info.anim) && /clinic-load-pulse/.test(info.anim), info.anim);
  check('loading', 'the page is the cream ground', /248, 246, 240/.test(info.bgColor || ''), info.bgColor);
  check('loading', 'no horizontal overflow', info.overflowX === 0, String(info.overflowX));
  await page.close();
}

async function lintPage(page, walk, label) {
  const lint = await page.evaluate(LINT);
  check(walk, `${label}: no dialect`, lint.dialect.length === 0, lint.dialect.slice(0, 3).join(' ; '));
  check(walk, `${label}: no Western digits in Arabic text`, lint.westernDigits.length === 0, lint.westernDigits.slice(0, 3).join(' ; '));
  check(walk, `${label}: brand spelled with tanween`, lint.brandMisspelled.length === 0, lint.brandMisspelled.join(' ; '));
  check(walk, `${label}: no horizontal overflow`, lint.overflowX === 0, String(lint.overflowX));
  return lint;
}

// 2. marketing root, phone + desktop
for (const device of ['phone', 'desktop']) {
  const walk = `marketing-${device}`;
  const { page, logs } = await openPage(browser, device, BASE, '/index.html');
  const info = await page.evaluate(() => ({
    title: document.title,
    h1: (document.querySelector('#marketing-site h1') || {}).textContent || '',
    cta: (document.querySelector('#marketing-enter') || {}).getAttribute ? document.querySelector('#marketing-enter').getAttribute('href') : '',
    faq: document.querySelectorAll('#marketing-site .faq-grid article').length,
    dir: document.documentElement.dir,
  }));
  await shot(page, OUT, `marketing-${device}`);
  check(walk, 'title names the product', info.title.includes('عيادتي حالًا'), info.title);
  check(walk, 'hero heading is present', /[\u0600-\u06FF]/.test(info.h1) && info.h1.length > 10, info.h1.slice(0, 40));
  check(walk, 'the CTA points at the app', /^(#\/|.*\?v=)/.test(info.cta), info.cta);
  check(walk, 'the FAQ renders', info.faq >= 6, String(info.faq));
  check(walk, 'page is RTL', info.dir === 'rtl', info.dir);
  check(walk, 'no page errors', logs.filter((l) => !l.includes('firestore') && !l.includes('ERR_ABORTED')).length === 0, logs.slice(0, 2).join(' | '));
  await lintPage(page, walk, 'marketing');
  await page.close();
}

// 3. app landing -> directory
{
  const walk = 'app-landing';
  const { page } = await openPage(browser, 'phone', BASE, '/index.html#/');
  const info = await page.evaluate(() => ({
    book: !!document.getElementById('landing-book'),
    register: !!document.getElementById('landing-register'),
    signin: !!document.getElementById('landing-signin'),
  }));
  await shot(page, OUT, 'app-landing-phone');
  check(walk, 'the book CTA is there', info.book);
  check(walk, 'the register CTA is there', info.register);
  check(walk, 'the sign-in link is there', info.signin);
  await lintPage(page, walk, 'app landing');
  await page.click('#landing-book');
  await new Promise((r) => setTimeout(r, 1200));
  check(walk, 'booking CTA opens the directory', (await page.evaluate(() => location.hash)) === '#/directory', await page.evaluate(() => location.hash));
  await page.close();
}

// 4. directory
{
  const walk = 'directory';
  const { page } = await openPage(browser, 'phone', BASE, '/index.html#/directory');
  const ok = await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => (b.textContent || '').includes('احجز مع الطبيب')), { timeout: 20000 }).catch(() => null);
  const emptyState = await page.evaluate(() => /لا توجد عيادات معروضة الآن/.test(document.body.innerText));
  check(walk, 'doctor cards load, or the directory says it is empty', !!ok || emptyState, emptyState ? 'empty directory' : '');
  const info = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')].filter((b) => (b.textContent || '').includes('احجز مع الطبيب'));
    const hours = [...document.querySelectorAll('span.ltr')].map((s) => s.textContent.trim()).slice(0, 3);
    const count = document.body.innerText.match(/[٠-٩]+ نتيجة/);
    return { cards: btns.length, hours, count: count && count[0], search: !!document.getElementById('directory-search') };
  });
  await shot(page, OUT, 'directory-phone');
  check(walk, 'the search field is there', info.search);
  check(walk, 'at least one doctor card, or none to show', info.cards > 0 || emptyState, String(info.cards));
  check(walk, 'clinic hours are Arabic-Indic', emptyState || (info.hours.every((h) => !/[0-9]/.test(h)) && info.hours.length > 0), info.hours.join(' / '));
  check(walk, 'the result count is Arabic-Indic', emptyState || !!info.count, String(info.count));
  const timeTokens = info.hours.flatMap((h) => h.match(/[٠-٩]+:[٠-٩]+/g) || []);
  check(walk, 'each clinic time is hh:mm with no extra digit',
    emptyState || (timeTokens.length > 0 && timeTokens.every((t) => /^[٠-٩]{1,2}:[٠-٩]{2}$/.test(t))),
    timeTokens.join(' / '));
  await lintPage(page, walk, 'directory');
  await page.close();
}

// 5. auth screens
for (const [hash, walk] of [['#/join', 'auth-join'], ['#/patient', 'auth-signin']]) {
  const { page } = await openPage(browser, 'phone', BASE, '/index.html' + hash);
  const info = await page.evaluate(() => ({
    submit: !!document.querySelector('.auth-submit'),
    google: !!document.querySelector('.auth-google'),
    pass: !!document.querySelector('input[type=password]'),
    heading: (document.querySelector('h1') || {}).textContent || '',
  }));
  await shot(page, OUT, `${walk}-phone`);
  check(walk, 'the form renders', info.submit && info.pass, JSON.stringify(info));
  check(walk, 'Google sign-in is offered', info.google);
  await lintPage(page, walk, 'auth');
  // empty submit must show a formal Arabic message, not a crash
  await page.click('.auth-submit').catch(() => {});
  await new Promise((r) => setTimeout(r, 900));
  const err = await page.evaluate(() => (document.querySelector('.auth-alert') || {}).textContent || '');
  check(walk, 'empty submit shows an Arabic message', /[\u0600-\u06FF]/.test(err) && !/[0-9]{2,}/.test(err), err.slice(0, 60));
  await page.close();
}

// 6. messages without an account
{
  const walk = 'messages-anon';
  const { page } = await openPage(browser, 'phone', BASE, '/index.html#/messages');
  const txt = await page.evaluate(() => document.getElementById('root').innerText);
  await shot(page, OUT, 'messages-anon-phone');
  check(walk, 'asks for sign-in instead of failing', txt.includes('الرسائل تحتاج حساب'), txt.slice(0, 60));
  await lintPage(page, walk, 'messages');
  await page.close();
}

// 7. landing.html and the two standalone previews
for (const [path, walk, needle] of [['/landing.html', 'landing-page', 'عيادتي حالًا'], ['/admin.html', 'admin-preview', 'محاسبة المنصة'], ['/accounting.html', 'accounting-preview', 'محاسبة العيادة']]) {
  const { page } = await openPage(browser, 'phone', BASE, path);
  const txt = await page.evaluate(() => document.body.innerText);
  await shot(page, OUT, `${walk}-phone`);
  check(walk, 'the page renders its heading', txt.includes(needle), txt.slice(0, 60).replace(/\n/g, ' '));
  await lintPage(page, walk, walk);
  await page.close();
}

await browser.close();

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.walk}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
