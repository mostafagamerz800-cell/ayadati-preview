import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
await p.goto('https://ayadatihalan.com/next/?v=145#/directory',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,5000));
const st=await p.evaluate(()=>({body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,400),
  cards:[...document.querySelectorAll('a,article,li')].map(e=>e.textContent.trim()).filter(t=>t.includes('اختبار')).slice(0,3)}));
console.log(JSON.stringify(st));
await p.screenshot({path:'/downloads/qa-directory-390.png'});
await b.close();
