import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=458']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const li=document.querySelector('.marketing-motion li');
    const kids=[...li.querySelectorAll('*')].map(e=>{const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
      return {t:e.tagName+'.'+String(e.className||'').split(' ')[0], x:Math.round(r.x*10)/10, y:Math.round((r.y+scrollY)*10)/10, w:Math.round(r.width*10)/10, h:Math.round(r.height*10)/10, bg:cs.backgroundColor, bgi:cs.backgroundImage.slice(0,30), col:cs.color, br:cs.borderRadius, txt:(e.textContent||'').trim().slice(0,14)};});
    const badge=document.querySelector('.marketing-motion .motion-badge, .marketing-motion .motion-num, .marketing-motion span');
    return {cls:li.className, kids, badgeHTML:(badge?badge.outerHTML.slice(0,160):null)};
  });
  console.log(tag, JSON.stringify(d).slice(0,1200));
  await p.close();
}
await b.close();
