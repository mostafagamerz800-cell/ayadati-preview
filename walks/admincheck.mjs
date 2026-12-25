import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const realClick=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
await p.goto('https://ayadatihalan.com/next/?v=96&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));};
 set('#auth-email','trial.patient.1798146689029@ayadati-test.example'); set('#auth-password','TrialPass12345');});
await new Promise(r=>setTimeout(r,600));
await realClick('.auth-submit');
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{location.hash='#/admin';});
await new Promise(r=>setTimeout(r,5000));
const st=await p.evaluate(()=>({text:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,260),
  uidLine:[...document.querySelectorAll('code')].map(c=>c.textContent.trim()).slice(0,2)}));
console.log('ADMIN_SCREEN',JSON.stringify(st));
await p.screenshot({path:'/downloads/admin-gate-390.png'});
await b.close();
