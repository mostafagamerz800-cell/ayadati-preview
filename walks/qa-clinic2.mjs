import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,dpr:2}&&{width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const fails=[]; p.on('response',async r=>{const u=r.url(); if(r.status()>=400&&/firestore|identitytoolkit/.test(u)){let t='';try{t=(await r.text()).slice(0,140)}catch{}; fails.push(r.status()+' '+u.split('?')[0].split('/').pop()+' '+t);}});
const rc=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
await p.goto('https://ayadatihalan.com/next/?v=144&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate((em)=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const dd=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');dd.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));}; set('#auth-email',em); set('#auth-password','QaTest!2345');},process.argv[2]);
await new Promise(r=>setTimeout(r,500));
await rc('.auth-submit');
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{location.hash='#/join';});
await new Promise(r=>setTimeout(r,3500));
const banner=await p.evaluate(()=>!!document.querySelector('.verify-email-notice'));
await p.evaluate(()=>{
  const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const dd=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');dd.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  set('#clinic-name','عيادة اختبار الجودة'); set('#clinic-doctor','سامي اختبار'); set('#clinic-address','١٢ شارع التحرير، القاهرة'); set('#clinic-maps','https://maps.app.goo.gl/QAtest123'); set('#clinic-phone','01012345678'); set('#clinic-price','200');
  const s=document.querySelector('#clinic-specialty'); if(s&&s.options.length>1){s.value=s.options[1].value;s.dispatchEvent(new Event('change',{bubbles:true}));}
  const g=document.querySelector('#clinic-governorate'); if(g){const o=[...g.options].filter(o=>o.value)[0];if(o){g.value=o.value;g.dispatchEvent(new Event('change',{bubbles:true}));}}
});
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{const c=document.querySelector('#clinic-center');if(c){const o=[...c.options].filter(o=>o.value)[0];if(o){c.value=o.value;c.dispatchEvent(new Event('change',{bubbles:true}));}}});
await new Promise(r=>setTimeout(r,700));
await rc('.auth-submit');
await new Promise(r=>setTimeout(r,14000));
const st=await p.evaluate(()=>({hash:location.hash, body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,240),
  err:document.querySelector('.auth-alert,[role=alert]')?.textContent?.trim().slice(0,140)||null}));
console.log('BANNER_SHOWN',banner);
console.log('AFTER',JSON.stringify(st));
console.log('FAILS',JSON.stringify(fails.slice(0,5)));
await p.screenshot({path:'/downloads/qa-clinic-created-390.png'});
await b.close();
