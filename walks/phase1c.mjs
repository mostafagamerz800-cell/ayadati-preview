import { launch, DEVICES } from './lib.mjs';
const b=await launch();
// A) booking screen for the new live account
const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const fails=[]; p.on('response',async r=>{const u=r.url(); if(r.status()>=400&&/firestore|identitytoolkit/.test(u)){let t='';try{t=(await r.text()).slice(0,110)}catch{}; fails.push(r.status()+' '+u.split('?')[0].split('/').pop()+' '+t);}});
await p.goto('https://ayadatihalan.com/next/?v=103&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));}; set('#auth-email','trial.live.1798191675191@ayadati-test.example'); set('#auth-password','TrialPass12345');});
await new Promise(r=>setTimeout(r,500));
await p.evaluate(()=>document.querySelector('.auth-form').requestSubmit());
await new Promise(r=>setTimeout(r,10000));
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/طلب جديد/.test(x.textContent)); if(b) b.click();});
await new Promise(r=>setTimeout(r,7000));
const book=await p.evaluate(()=>({body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,400)}));
console.log('BOOKING',JSON.stringify(book));
console.log('FAILS',JSON.stringify(fails.slice(0,6)));
await p.screenshot({path:'/downloads/phase1-booking2-390.png'});
await p.close();
// B) the live root, unchanged
const q=await b.newPage();
await q.setViewport({width:d.width,height:d.height,deviceScaleFactor:1,isMobile:d.isMobile,hasTouch:d.hasTouch});
const errs=[]; q.on('pageerror',e=>errs.push(String(e).slice(0,80)));
await q.goto('https://ayadatihalan.com/?v=104',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,4000));
const root=await q.evaluate(()=>({env:window.PF_ENV?{project:window.PF_ENV.project,db:window.PF_ENV.db}:null,
  text:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,120)}));
console.log('ROOT',JSON.stringify(root),'errs',JSON.stringify(errs.slice(0,3)));
await b.close();
