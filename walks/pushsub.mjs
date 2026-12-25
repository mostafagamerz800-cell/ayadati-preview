import puppeteer from 'puppeteer-core';
import fs from 'fs';
const VAPID = fs.readFileSync('/home/sandbox/repo/worker/vapid-public.txt','utf8').trim();
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:true,
  args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const ctx = b.defaultBrowserContext();
await ctx.overridePermissions('http://127.0.0.1:8099', ['notifications']);
const p = await b.newPage();
p.on('console', m => console.log('[console]', m.type(), m.text().slice(0,200)));
p.on('pageerror', e => console.log('[err]', e.message.slice(0,200)));
await p.goto('http://127.0.0.1:8099/index.html', {waitUntil:'load'});
const res = await p.evaluate(async (v) => { try { return await window.subscribePush(v); } catch(e) { return {error: String(e)}; } }, VAPID);
console.log('SUB', JSON.stringify(res));
fs.writeFileSync('/tmp/push-sub.json', JSON.stringify(res));
await new Promise(r=>setTimeout(r,1500));
console.log('MSGS', JSON.stringify(await p.evaluate(()=>window.__msgs)));
await b.close();
