import { launch, DEVICES } from './lib.mjs';
const email=process.argv[2], pass='QaTest!2345';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const fails=[]; p.on('response',async r=>{const u=r.url(); if(r.status()>=400&&/firestore|identitytoolkit/.test(u)){let t='';try{t=(await r.text()).slice(0,160)}catch{}; fails.push(r.status()+' '+u.split('?')[0].split('/').pop()+' '+t);}});
const rc=async(sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
await p.goto('https://ayadatihalan.com/next/?v=122&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(([em,pw])=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));}; set('#auth-email',em); set('#auth-password',pw);},[email,pass]);
await new Promise(r=>setTimeout(r,600));
await rc('.auth-submit');
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{location.hash='#/join';});
await new Promise(r=>setTimeout(r,3500));
await p.evaluate(()=>{
  const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  set('#clinic-name','عيادة اختبار الجودة'); set('#clinic-doctor','سامي اختبار');
  set('#clinic-address','١٢ شارع التحرير، القاهرة'); set('#clinic-maps','https://maps.app.goo.gl/QAtest123');
  set('#clinic-phone','01012345678'); set('#clinic-price','200');
  const spec=document.querySelector('#clinic-specialty'); if(spec&&spec.options.length>1){spec.value=spec.options[1].value;spec.dispatchEvent(new Event('change',{bubbles:true}));}
  const gov=document.querySelector('#clinic-governorate'); if(gov){const o=[...gov.options].filter(o=>o.value)[0];if(o){gov.value=o.value;gov.dispatchEvent(new Event('change',{bubbles:true}));}}
});
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{const c=document.querySelector('#clinic-center');if(c){const o=[...c.options].filter(o=>o.value)[0];if(o){c.value=o.value;c.dispatchEvent(new Event('change',{bubbles:true}));}}});
await new Promise(r=>setTimeout(r,700));
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/سجّل عيادتك/.test(x.textContent)); if(b) b.click();});
await new Promise(r=>setTimeout(r,12000));
const st=await p.evaluate(()=>({body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,300)}));
console.log('AFTER_SUBMIT',JSON.stringify(st));
console.log('FAILS',JSON.stringify(fails.slice(0,5)));
await p.screenshot({path:'/downloads/qa-clinic-submit-390.png'});
await b.close();
