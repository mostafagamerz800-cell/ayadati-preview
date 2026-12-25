import { launch } from './lib.mjs';
const BASE = process.env.BASE || 'http://localhost:8099';
const b = await launch();
const shots = [
  ['landing', '#/'],
  ['booking', '#/directory/clinic-4rot386rvs'],
];
for (const [name, hash] of shots) {
  const p = await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(`${BASE}/trial/accent/index.html?demo=1${hash}`,{waitUntil:'domcontentloaded',timeout:60000});
  await new Promise(r=>setTimeout(r,4000));
  if (name === 'booking') { await p.evaluate(()=>{const el=document.querySelector('[class*="stepper"],[class*="book"],main'); if(el) el.scrollIntoView({block:'start'});}); await new Promise(r=>setTimeout(r,900)); }
  await p.screenshot({path:`/downloads/accent-${name}-390.png`});
  const acc = await p.evaluate(()=>{
    const out=[]; document.querySelectorAll('a,button,[class*="badge"],[class*="chip"],[class*="progress"]').forEach(el=>{const c=getComputedStyle(el); if(/rgb\(23, 195, 178\)|rgb\(11, 124, 113\)/.test(c.color+c.borderColor+c.backgroundColor)) out.push({cls:(el.className||'').toString().slice(0,24), color:c.color, bg:c.backgroundColor});});
    return out.slice(0,6);
  });
  console.log(name, JSON.stringify(acc));
  await p.close();
}
await b.close();
