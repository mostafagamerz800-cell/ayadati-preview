import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=448']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const el=document.querySelector('.marketing-price');
    const cs=getComputedStyle(el);
    const kids=[...el.children].map(c=>{const r=c.getBoundingClientRect(); const k=getComputedStyle(c);
      return {t:c.tagName+'.'+String(c.className||''), w:Math.round(r.width*100)/100, h:Math.round(r.height*100)/100, disp:k.display, flex:k.flex, txt:(c.textContent||'').trim().slice(0,30)};});
    return {disp:cs.display, gap:cs.gap, w:Math.round(el.getBoundingClientRect().width*100)/100, kids, html:el.innerHTML.slice(0,220)};
  });
  console.log(tag, JSON.stringify(d));
  await p.close();
}
await b.close();
