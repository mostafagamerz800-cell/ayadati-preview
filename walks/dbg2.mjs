import { launch, settle } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
p.on('console', (m) => { if (m.type() === 'error') errs.push('c:' + m.text().slice(0, 120)); });
await p.goto('http://localhost:8073/index.html?demo=1#/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await settle(p, 4000);
console.log(JSON.stringify(await p.evaluate(() => ({ lang: typeof window.pfLang, landing: !!document.getElementById('landing-screen'), chip: !!document.querySelector('.landing-lang'), rootKids: document.getElementById('root')?.children.length })), null, 0), errs.slice(0, 3));
await b.close();
