import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://ayadatihalan.com/#/patient',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
// sign in
const email=await p.$('input[type=email]') || await p.$('input[name=email]');
if(email){ await email.type('xjjkfykv@guerrillamailblock.com'); }
const pw=await p.$('input[type=password]');
if(pw){ await pw.type('QaTest!2345'); }
const btns=await p.$$('button');
for(const bt of btns){ const t=(await p.evaluate(e=>e.textContent.trim(),bt)); if(t==='تسجيل الدخول'){ await bt.click(); break; } }
await new Promise(r=>setTimeout(r,8000));
const st=await p.evaluate(()=>({url:location.href, text:document.body.innerText.replace(/\s+/g,' ').slice(0,200)}));
console.log(JSON.stringify(st));
await b.close();
