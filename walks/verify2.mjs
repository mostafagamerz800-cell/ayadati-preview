import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const fails=[]; p.on('response',async r=>{const u=r.url(); if(r.status()>=400&&/firestore|identitytoolkit/.test(u)){let t='';try{t=(await r.text()).slice(0,100)}catch{}; fails.push(r.status()+' '+u.split('?')[0].split('/').pop()+' '+t);}});
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,90)));
const rc=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
// landing renders with the WebP logo
await p.goto('https://ayadatihalan.com/next/?v=112',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,3000));
const landing=await p.evaluate(()=>({logo:(document.querySelector('.landing-logo')||{}).currentSrc||null,
  natural:(()=>{const i=document.querySelector('.landing-logo');return i?i.naturalWidth+'x'+i.naturalHeight:null})(),
  head:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,90)}));
console.log('LANDING',JSON.stringify(landing));
// sign in with the live account created earlier
await p.goto('https://ayadatihalan.com/next/?v=112&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));}; set('#auth-email','trial.live.1798191675191@ayadati-test.example'); set('#auth-password','TrialPass12345');});
await new Promise(r=>setTimeout(r,600));
await rc('.auth-submit');
await new Promise(r=>setTimeout(r,11000));
const after=await p.evaluate(()=>({onAuth:!!document.querySelector('.polish-auth'), head:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,110)}));
console.log('SIGNIN',JSON.stringify(after));
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/طلب جديد/.test(x.textContent)); if(b) b.click();});
await new Promise(r=>setTimeout(r,6000));
const book=await p.evaluate(()=>(document.body.innerText||'').replace(/\s+/g,' ').slice(0,150));
console.log('BOOKING',JSON.stringify(book));
console.log('FAILS',JSON.stringify(fails.slice(0,4)),'ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();
