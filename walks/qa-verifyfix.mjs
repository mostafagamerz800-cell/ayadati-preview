import { launch, DEVICES } from './lib.mjs';
const b=await launch();
const email=process.argv[2];
const d=DEVICES.phone;
const rc=async(p,sel)=>{const box=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!box)throw Error('no '+sel); await p.mouse.click(box.x,box.y);};
// A) doctor: banner + clear error on submit
const p=await b.newPage();
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
await p.goto('https://ayadatihalan.com/next/?v=123&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate((em)=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const dd=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');dd.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));}; set('#auth-email',em); set('#auth-password','QaTest!2345');},email);
await new Promise(r=>setTimeout(r,500));
await rc(p,'.auth-submit');
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{location.hash='#/join';});
await new Promise(r=>setTimeout(r,3500));
const banner=await p.evaluate(()=>({text:(document.querySelector('.verify-email-notice')||{}).textContent?.trim().slice(0,120)||null,
  buttons:[...document.querySelectorAll('.verify-email-notice button')].map(b=>b.textContent.trim())}));
console.log('DOCTOR_BANNER',JSON.stringify(banner));
await p.evaluate(()=>{
  const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const dd=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');dd.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  set('#clinic-name','عيادة اختبار الجودة'); set('#clinic-doctor','سامي اختبار'); set('#clinic-address','١٢ شارع التحرير'); set('#clinic-maps','https://maps.app.goo.gl/QAtest123'); set('#clinic-phone','01012345678'); set('#clinic-price','200');
  const s=document.querySelector('#clinic-specialty'); if(s&&s.options.length>1){s.value=s.options[1].value;s.dispatchEvent(new Event('change',{bubbles:true}));}
  const g=document.querySelector('#clinic-governorate'); if(g){const o=[...g.options].filter(o=>o.value)[0];if(o){g.value=o.value;g.dispatchEvent(new Event('change',{bubbles:true}));}}
});
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{const c=document.querySelector('#clinic-center');if(c){const o=[...c.options].filter(o=>o.value)[0];if(o){c.value=o.value;c.dispatchEvent(new Event('change',{bubbles:true}));}}});
await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/سجّل عيادتك/.test(x.textContent)); if(b) b.click();});
await new Promise(r=>setTimeout(r,3000));
const err=await p.evaluate(()=>document.querySelector('.clinic-request [role=alert], .auth-alert, .portal-error')?.textContent?.trim().slice(0,160)||null);
const bodyHasReason=await p.evaluate(()=>(document.body.innerText||'').includes('لازم تأكد بريدك الإلكتروني الأول. اضغط'));
console.log('SUBMIT_ERROR',JSON.stringify({err, bodyHasReason}));
await p.screenshot({path:'/downloads/qa-verify-banner-390.png'});
await p.close();
// B) patient booking shows the banner too
const q=await b.newPage();
await q.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
await q.goto('https://ayadatihalan.com/next/?v=123&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await q.evaluate(()=>{const set=(s,v)=>{const el=document.querySelector(s);if(!el)return;const dd=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');dd.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));}; set('#auth-email','trial.live.1798191675191@ayadati-test.example'); set('#auth-password','TrialPass12345');});
await new Promise(r=>setTimeout(r,500));
await rc(q,'.auth-submit');
await new Promise(r=>setTimeout(r,9000));
await q.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/طلب جديد/.test(x.textContent)); if(b) b.click();});
await new Promise(r=>setTimeout(r,5000));
const pb=await q.evaluate(()=>({banner:(document.querySelector('.verify-email-notice')||{}).textContent?.trim().slice(0,100)||null}));
console.log('PATIENT_BOOKING_BANNER',JSON.stringify(pb));
await q.screenshot({path:'/downloads/qa-patient-verify-banner-390.png'});
await b.close();
