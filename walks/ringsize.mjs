import { launch } from './lib.mjs';
const b=await launch();
for (const w of [360,390,430]) {
  const p=await b.newPage();
  await p.setViewport({width:w,height:844,deviceScaleFactor:1,isMobile:true});
  await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,2500));
  const d=await p.evaluate(()=>{
    const o={};
    for(const sel of ['.marketing-hero','.marketing-motion']){
      const el=document.querySelector(sel); const cs=getComputedStyle(el,'::after'); const r=el.getBoundingClientRect();
      o[sel]={ring:[cs.width,cs.height,cs.top,cs.left], sec:[Math.round(r.width),Math.round(r.height)]};
    }
    return o;
  });
  console.log(w, JSON.stringify(d));
  await p.close();
}
await b.close();
