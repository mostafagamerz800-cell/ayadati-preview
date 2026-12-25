import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const email=`trial.patient.${Date.now()}@ayadati-test.example`;
const out=[];
p.on('response',async r=>{const u=r.url(); if(/identitytoolkit/.test(u)){let body='';try{body=(await r.text()).slice(0,300)}catch{}; out.push({url:u.split('?')[0].split('/').pop(), status:r.status(), body});}});
const realClick=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
await p.goto('https://ayadatihalan.com/next/?v=70&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.auth-mode button')];const t=bs.find(b=>/New account|حساب جديد/.test(b.textContent));t.id='signup-tab';});
await realClick('#signup-tab');
await new Promise(r=>setTimeout(r,1600));
await p.waitForSelector('#auth-email',{timeout:15000});
await p.evaluate((em)=>{
  const set=(sel,val)=>{const el=document.querySelector(sel);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,val);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  set('#auth-name','مريض تجريبي'); set('#auth-email',em); set('#auth-password','TrialPass12345');
  const g=document.querySelector('#auth-governorate'); if(g){const o=[...g.options].filter(o=>o.value)[0]; if(o){g.value=o.value;g.dispatchEvent(new Event('change',{bubbles:true}));}}
}, email);
await new Promise(r=>setTimeout(r,1400));
await p.evaluate(()=>{const el=document.querySelector('#auth-center');if(!el)return;const o=[...el.options].filter(o=>o.value)[0];if(o){el.value=o.value;el.dispatchEvent(new Event('change',{bubbles:true}));}});
await new Promise(r=>setTimeout(r,600));
await realClick('.auth-submit');
await new Promise(r=>setTimeout(r,14000));
const s1=await p.evaluate(()=>({hash:location.hash,onAuth:!!document.querySelector('.polish-auth'),
 notice:document.querySelector('.auth-notice')?.textContent?.trim().slice(0,90)||null,
 alert:document.querySelector('.auth-alert')?.textContent?.trim().slice(0,90)||null,
 head:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,200)}));
console.log('EMAIL',email);
console.log('RESP',JSON.stringify(out));
console.log('AFTER_SIGNUP',JSON.stringify(s1));
await p.reload({waitUntil:'networkidle2'}).catch(()=>{});
await new Promise(r=>setTimeout(r,14000));
const s2=await p.evaluate(()=>({hash:location.hash,onAuth:!!document.querySelector('.polish-auth'),
 head:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,260),
 tail:(document.body.innerText||'').replace(/\s+/g,' ').slice(-160)}));
console.log('AFTER_RELOAD',JSON.stringify(s2));
await p.screenshot({path:'/downloads/role5-final-390.png'});
await b.close();
