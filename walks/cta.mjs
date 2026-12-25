import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=460']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const btn=document.querySelector('.marketing-hero a[href*="app"], .marketing-hero .btn, .marketing-hero a');
    const all=[...document.querySelectorAll('.marketing-hero a,.marketing-hero button')].map(e=>{
      const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
      return {t:e.tagName+'.'+String(e.className||'').split(' ')[0], txt:(e.textContent||'').trim().slice(0,20), col:cs.color, bg:cs.backgroundColor, fs:cs.fontSize, fw:cs.fontWeight, ff:cs.fontFamily.split(',')[0], x:Math.round(r.x),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height)};});
    return all;
  });
  console.log(tag, JSON.stringify(d));
  await p.close();
}
await b.close();
