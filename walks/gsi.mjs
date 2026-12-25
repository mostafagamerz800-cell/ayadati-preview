import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const urls=[];
b.on('targetcreated',async(t)=>{ if(t.type()==='page'){ const np=await t.page(); if(np){ np.on('request',r=>urls.push(r.url().slice(0,300))); } } });
p.on('request',r=>{const u=r.url(); if(/__\/auth|accounts\.google|identitytoolkit/.test(u)) urls.push(u.slice(0,300));});
await p.goto('https://ayadatihalan.com/next/?v=80&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
const box=await p.evaluate(()=>{const e=document.querySelector('.auth-google');if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
await p.mouse.click(box.x,box.y);
await new Promise(r=>setTimeout(r,9000));
console.log(JSON.stringify(urls.slice(0,8),null,0));
const pages=await b.pages(); console.log('pages',pages.length);
for(const pg of pages.slice(1)){ const u=pg.url(); console.log('POPUP', u.slice(0,260)); }
await b.close();
