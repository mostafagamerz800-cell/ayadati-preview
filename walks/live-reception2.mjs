import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160))); p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text().slice(0,160));});
const fails=[]; p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url().split('/').pop().slice(0,40));});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
const set=(sel,v)=>p.evaluate((s,val)=>{const el=document.querySelector(s);if(!el)return false;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,val);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;},sel,v);
const tap=async(re)=>{const c=await p.evaluate((r)=>{const rx=new RegExp(r);const b=[...document.querySelectorAll('button,a')].find(x=>rx.test((x.innerText||'').trim()));if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2,t:b.innerText.trim()};},re);if(!c)return false;await p.mouse.click(c.x,c.y);return c.t;};
const txt=()=>p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '));
const login=async(email)=>{await set('#auth-email',email);await set('#auth-password','QaTest!2345');await p.evaluate(()=>document.querySelector('button[type=submit]')?.click());await new Promise(r=>setTimeout(r,9000));};
const out={};
// 1) patient books 16:40
await p.goto('https://ayadatihalan.com/next/?v=350#/patient',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
await login('asxdgtrc@guerrillamailblock.com');
await p.goto('https://ayadatihalan.com/next/?v=350#/directory/clinic-usa0xdgsg0',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
await tap('احجز في العيادة'); await new Promise(r=>setTimeout(r,2500));
out.slot=await tap('^16:40$'); await new Promise(r=>setTimeout(r,1000));
await set('#booking-name','مريض اختبار'); await set('#booking-phone','01012345678'); await new Promise(r=>setTimeout(r,600));
out.book=await tap('أكد الحجز'); await new Promise(r=>setTimeout(r,7000));
const t1=await txt(); out.booked=t1.slice(t1.indexOf('تم حفظ'),t1.indexOf('تم حفظ')+90);
// 2) reception signs in and cancels
await p.goto('https://ayadatihalan.com/next/?v=350#/reception',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
out.needLogin=await p.evaluate(()=>!!document.querySelector('#auth-email'));
if(out.needLogin) await login('qa.reception.2512@guerrillamailblock.com');
else { await tap('تسجيل الخروج'); await new Promise(r=>setTimeout(r,4000)); if(await p.evaluate(()=>!!document.querySelector('#auth-email'))) await login('qa.reception.2512@guerrillamailblock.com'); }
await new Promise(r=>setTimeout(r,4000));
const t2=await txt(); out.reception=t2.slice(0,420);
out.cancelTap=await tap('^إلغاء$');
await new Promise(r=>setTimeout(r,2500));
out.confirmTap=await tap('أيوه');
await new Promise(r=>setTimeout(r,6000));
const t3=await txt(); out.after=t3.slice(0,420);
await p.screenshot({path:'/downloads/live-reception-cancel-390.png',fullPage:true});
// 3) the slot is back for the patient
await p.goto('https://ayadatihalan.com/next/?v=350#/directory/clinic-usa0xdgsg0',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
await tap('احجز في العيادة'); await new Promise(r=>setTimeout(r,3000));
out.slots=await p.evaluate(()=>[...document.querySelectorAll('button')].map(e=>e.innerText.trim()).filter(t=>/^\d{2}:\d{2}$/.test(t)));
console.log(JSON.stringify({out,errs:errs.slice(0,5),fails:fails.slice(0,6)}));
await b.close();
