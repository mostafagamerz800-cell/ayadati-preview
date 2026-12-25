import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const email=`trial.patient.${Date.now()}@ayadati-test.example`;
await p.goto('https://ayadatihalan.com/next/?v=59&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2000));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.auth-mode button')];(bs.find(b=>/New account|حساب جديد/.test(b.textContent))||bs[1]).click();});
await new Promise(r=>setTimeout(r,700));
await p.type('#auth-email',email);
await p.type('#auth-password','TrialPass12345');
await p.evaluate(()=>{
  const set=(sel,idx)=>{const el=document.querySelector(sel);if(!el)return;const opts=[...el.options].filter(o=>o.value);if(opts[idx||0]){el.value=opts[idx||0].value;el.dispatchEvent(new Event('change',{bubbles:true}));}};
  set('#auth-governorate');
});
await new Promise(r=>setTimeout(r,500));
await p.evaluate(()=>{const el=document.querySelector('#auth-center');if(!el)return;const opts=[...el.options].filter(o=>o.value);if(opts[0]){el.value=opts[0].value;el.dispatchEvent(new Event('change',{bubbles:true}));}});
await new Promise(r=>setTimeout(r,300));
await p.click('.auth-submit');
await new Promise(r=>setTimeout(r,7000));
const after=await p.evaluate(()=>({url:location.hash,notice:document.querySelector('.auth-notice,.auth-alert')?.textContent?.trim().slice(0,140)||null,
  roleText:(document.body.innerText.match(/بوابة [^\n]{0,20}|Patient portal|Doctor portal|طابور|دوري/g)||[]).slice(0,4)}));
console.log('afterSignup',JSON.stringify(after),'email',email);
await p.reload({waitUntil:'networkidle2'}).catch(()=>{});
await new Promise(r=>setTimeout(r,6000));
const afterReload=await p.evaluate(()=>({url:location.hash, auth:!!document.querySelector('.polish-auth'),
  text:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,240)}));
console.log('afterReload',JSON.stringify(afterReload));
await p.screenshot({path:'/downloads/role5-after-reload-390.png'});
await b.close();
