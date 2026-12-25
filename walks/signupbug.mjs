import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const email=`trial.patient.${Date.now()}@ayadati-test.example`;
const logs=[]; p.on('console',m=>logs.push(m.type()+': '+m.text().slice(0,200)));
p.on('pageerror',e=>logs.push('pageerror: '+String(e).slice(0,200)));
const resp=[]; p.on('response',async r=>{const u=r.url(); if(/identitytoolkit|firestore/.test(u)&&r.status()>=400){let t='';try{t=(await r.text()).slice(0,200)}catch{}; resp.push(r.status()+' '+u.split('?')[0].split('/').pop()+' '+t);}});
const realClick=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
await p.goto('https://ayadatihalan.com/next/?v=90&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.auth-mode button')];const t=bs.find(b=>/New account|حساب جديد/.test(b.textContent));t.id='su';});
await realClick('#su');
await new Promise(r=>setTimeout(r,1500));
await p.evaluate((em)=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
 set('#auth-name','مريض اختبار'); set('#auth-email',em); set('#auth-password','TrialPass12345');
 const g=document.querySelector('#auth-governorate'); if(g){const o=[...g.options].filter(o=>o.value)[0]; if(o){g.value=o.value;g.dispatchEvent(new Event('change',{bubbles:true}));}}}, email);
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{const el=document.querySelector('#auth-center');const o=el?[...el.options].filter(o=>o.value)[0]:null;if(o){el.value=o.value;el.dispatchEvent(new Event('change',{bubbles:true}));}});
await new Promise(r=>setTimeout(r,600));
await realClick('.auth-submit');
await new Promise(r=>setTimeout(r,12000));
const st=await p.evaluate(()=>({alert:document.querySelector('.auth-alert')?.textContent?.trim().slice(0,160)||null,
 notice:document.querySelector('.auth-notice')?.textContent?.trim().slice(0,160)||null,
 onAuth:!!document.querySelector('.polish-auth'), hash:location.hash}));
console.log('EMAIL',email);
console.log('STATE',JSON.stringify(st));
console.log('HTTPFAIL',JSON.stringify(resp.slice(0,5)));
console.log('LOGS',JSON.stringify(logs.slice(0,12)));
await b.close();
