import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const rc=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
await p.goto('https://ayadatihalan.com/next/?v=142&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate((em)=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const dd=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');dd.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));}; set('#auth-email',em); set('#auth-password','QaTest!2345');},process.argv[2]);
await new Promise(r=>setTimeout(r,500));
await rc('.auth-submit');
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{location.hash='#/join';});
await new Promise(r=>setTimeout(r,3500));
const dom=await p.evaluate(()=>({
  forms:[...document.querySelectorAll('form')].map(f=>({cls:f.className, id:f.id, buttons:[...f.querySelectorAll('button')].map(b=>b.type+':'+b.textContent.trim().slice(0,20))})),
  allButtons:[...document.querySelectorAll('button')].map(b=>({cls:b.className.slice(0,30), type:b.type, txt:b.textContent.trim().slice(0,24), disabled:b.disabled}))}));
console.log(JSON.stringify(dom,null,0).slice(0,900));
await b.close();
