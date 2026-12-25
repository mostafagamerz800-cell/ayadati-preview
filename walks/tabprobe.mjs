import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
await p.goto('https://ayadatihalan.com/next/?v=65&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
const before=await p.evaluate(()=>[...document.querySelectorAll('.auth-mode button')].map(b=>b.textContent.trim()+'|'+b.getAttribute('aria-pressed')));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.auth-mode button')];const t=bs.find(b=>/New account|حساب جديد/.test(b.textContent));if(t)t.id='signup-tab';});
const box=await p.evaluate(()=>{const e=document.querySelector('#signup-tab');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width};});
await p.mouse.click(box.x,box.y);
await new Promise(r=>setTimeout(r,1500));
const after=await p.evaluate(()=>({mode:[...document.querySelectorAll('.auth-mode button')].map(b=>b.textContent.trim()+'|'+b.getAttribute('aria-pressed')),
  hasName:!!document.querySelector('#auth-name'), submit:document.querySelector('.auth-submit')?.textContent.trim(), hash:location.hash}));
console.log('BEFORE',JSON.stringify(before)); console.log('AFTER',JSON.stringify(after));
await b.close();
