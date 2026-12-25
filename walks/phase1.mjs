import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const keys=new Set(), hosts=new Set(), fails=[];
p.on('request',r=>{const u=r.url(); const k=u.match(/[?&]key=([A-Za-z0-9_-]+)/); if(k) keys.add(k[1]); try{const h=new URL(u).host; if(/firebase|googleapis/.test(h)) hosts.add(h)}catch{}});
p.on('response',async r=>{const u=r.url(); if(r.status()>=400 && /firestore|identitytoolkit/.test(u)){let t='';try{t=(await r.text()).slice(0,120)}catch{}; fails.push(r.status()+' '+u.split('?')[0].split('/').slice(-1)[0]+' '+t);}});
const realClick=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
const email=`trial.live.${Date.now()}@ayadati-test.example`;
await p.goto('https://ayadatihalan.com/next/?v=113&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.auth-mode button')];const t=bs.find(b=>/New account|حساب جديد/.test(b.textContent));t.id='su';});
await realClick('#su');
await new Promise(r=>setTimeout(r,1500));
await p.evaluate((em)=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
 set('#auth-name','مريض لايف'); set('#auth-email',em); set('#auth-password','TrialPass12345');
 const g=document.querySelector('#auth-governorate'); if(g){const o=[...g.options].filter(o=>o.value)[0]; if(o){g.value=o.value;g.dispatchEvent(new Event('change',{bubbles:true}));}}}, email);
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{const el=document.querySelector('#auth-center');const o=el?[...el.options].filter(o=>o.value)[0]:null;if(o){el.value=o.value;el.dispatchEvent(new Event('change',{bubbles:true}));}});
await new Promise(r=>setTimeout(r,500));
await realClick('.auth-submit');
await new Promise(r=>setTimeout(r,14000));
const st=await p.evaluate(()=>({onAuth:!!document.querySelector('.polish-auth'),
 alert:document.querySelector('.auth-alert')?.textContent?.trim().slice(0,140)||null,
 notice:document.querySelector('.auth-notice')?.textContent?.trim().slice(0,120)||null,
 body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,220)}));
console.log('EMAIL',email);
console.log('STATE',JSON.stringify(st));
console.log('KEYS',JSON.stringify([...keys]));
console.log('HOSTS',JSON.stringify([...hosts]));
console.log('FAILS',JSON.stringify(fails.slice(0,6)));
await p.screenshot({path:'/downloads/phase1-signup-390.png'});
await b.close();
