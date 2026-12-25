import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
await p.goto('https://ayadatihalan.com/next/?v=60&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
const before=await p.evaluate(()=>({fields:[...document.querySelectorAll('.polish-auth input,.polish-auth select')].map(e=>e.id||e.name)}));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.auth-mode button')];(bs.find(b=>/New account|حساب جديد/.test(b.textContent))||bs[1]).click();});
await new Promise(r=>setTimeout(r,1200));
const after=await p.evaluate(()=>({fields:[...document.querySelectorAll('.polish-auth input,.polish-auth select')].map(e=>e.id||e.name),
  mode:[...document.querySelectorAll('.auth-mode button')].map(b=>b.textContent.trim()+':'+b.getAttribute('aria-pressed'))}));
console.log('before',JSON.stringify(before)); console.log('after',JSON.stringify(after));
await b.close();
