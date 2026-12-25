import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
await p.goto('https://ayadatihalan.com/next/?v=446',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
const d=await p.evaluate(()=>{
  const el=document.querySelector('.marketing-price');
  const cs=getComputedStyle(el); const r=el.getBoundingClientRect();
  return {mw:cs.maxWidth, w:r.width, h:r.height, txt:el.textContent.trim().slice(0,50)};
});
console.log(JSON.stringify(d));
await b.close();
