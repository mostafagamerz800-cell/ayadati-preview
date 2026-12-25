import { launch } from './lib.mjs';
const b=await launch();
const get=async(url)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4500));
  const d=await p.evaluate(()=>{
    const hero=document.querySelector('.marketing-hero');
    const kids=[...hero.querySelectorAll('*')].slice(0,12).map(e=>{
      const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
      return {t:e.tagName+'.'+(e.className||'').toString().split(' ')[0], x:Math.round(r.x),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height), fs:cs.fontSize, lh:cs.lineHeight, m:cs.margin};
    });
    return {kids, heroPad:getComputedStyle(hero).padding, gap:getComputedStyle(hero).gap, grid:getComputedStyle(hero).gridTemplateColumns};
  });
  await p.close(); return d;
};
const root=await get('https://ayadatihalan.com/');
const mine=await get('https://ayadatihalan.com/next/?v=432');
console.log(JSON.stringify({root,mine},null,0));
await b.close();
