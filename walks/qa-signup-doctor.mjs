import { launch, DEVICES } from './lib.mjs';
import fs from 'node:fs';
const email=process.argv[2];
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const fails=[]; p.on('response',async r=>{const u=r.url(); if(r.status()>=400&&/firestore|identitytoolkit/.test(u)){let t='';try{t=(await r.text()).slice(0,120)}catch{}; fails.push(r.status()+' '+u.split('?')[0].split('/').pop()+' '+t);}});
const rc=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
await p.goto('https://ayadatihalan.com/next/?v=120&demo=1#/join',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,3000));
const form=await p.evaluate(()=>({fields:[...document.querySelectorAll('.polish-auth input,.polish-auth select')].map(e=>e.id||e.name), submit:(document.querySelector('.auth-submit')||{}).textContent}));
console.log('FORM',JSON.stringify(form));
await p.evaluate((em)=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  set('#auth-name','دكتور اختبار'); set('#auth-email',em); set('#auth-password','QaTest!2345');}, email);
await new Promise(r=>setTimeout(r,700));
await rc('.auth-submit');
await new Promise(r=>setTimeout(r,12000));
const st=await p.evaluate(()=>({alert:document.querySelector('.auth-alert')?.textContent?.trim().slice(0,140)||null,
  notice:document.querySelector('.auth-notice')?.textContent?.trim().slice(0,140)||null,
  body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,260)}));
console.log('STATE',JSON.stringify(st));
console.log('FAILS',JSON.stringify(fails.slice(0,5)));
await p.screenshot({path:'/downloads/qa-doctor-signup-390.png'});
await b.close();
