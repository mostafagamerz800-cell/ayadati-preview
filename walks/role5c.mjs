import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const email=`trial.patient.${Date.now()}@ayadati-test.example`;
const hits=new Set(); const proj=new Set();
p.on('request',r=>{const u=r.url();
  const m=u.match(/projects\/([a-z0-9-]+)/); if(m)proj.add(m[1]);
  if(/\/documents\/(users|members|patientProfiles|clinics)[^?]*/.test(u)) hits.add(decodeURIComponent(u.match(/documents\/([^?]+)/)[1]).slice(0,80));});
await p.goto('https://ayadatihalan.com/next/?v=61&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.auth-mode button')];(bs.find(b=>/New account|حساب جديد/.test(b.textContent))||bs[1]).click();});
await new Promise(r=>setTimeout(r,1400));
await p.waitForSelector('#auth-email',{timeout:15000});
await p.evaluate((em)=>{
  const set=(sel,val)=>{const el=document.querySelector(sel);if(!el)return false;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,val);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;};
  set('#auth-name','مريض تجريبي'); set('#auth-email',em); set('#auth-password','TrialPass12345');
  const g=document.querySelector('#auth-governorate'); if(g){const o=[...g.options].filter(o=>o.value)[0]; if(o){g.value=o.value;g.dispatchEvent(new Event('change',{bubbles:true}));}}
}, email);
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{const el=document.querySelector('#auth-center');if(!el)return;const o=[...el.options].filter(o=>o.value)[0];if(o){el.value=o.value;el.dispatchEvent(new Event('change',{bubbles:true}));}});
await new Promise(r=>setTimeout(r,500));
const filled=await p.evaluate(()=>({email:document.querySelector('#auth-email')?.value, gov:document.querySelector('#auth-governorate')?.value, ctr:document.querySelector('#auth-center')?.value, pw:(document.querySelector('#auth-password')?.value||'').length}));
console.log('FILLED',JSON.stringify(filled));
const tap=await p.evaluate(()=>{const b=document.querySelector('.auth-submit');const r=b.getBoundingClientRect();const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {cls:b.className, covered: top!==b && !b.contains(top), topEl: top?top.className||top.tagName:null};});
console.log('TAP',JSON.stringify(tap));
await p.evaluate(()=>{const f=document.querySelector('.auth-form');if(f) f.requestSubmit(); else document.querySelector('.auth-submit').click();});
await new Promise(r=>setTimeout(r,9000));
const s1=await p.evaluate(()=>({hash:location.hash, alert:document.querySelector('.auth-alert')?.textContent?.trim().slice(0,140)||null,
  notice:document.querySelector('.auth-notice')?.textContent?.trim().slice(0,120)||null,
  body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,200)}));
console.log('SIGNUP',JSON.stringify(s1),'email',email);
await p.reload({waitUntil:'networkidle2'}).catch(()=>{});
await new Promise(r=>setTimeout(r,8000));
const s2=await p.evaluate(()=>({hash:location.hash, auth:!!document.querySelector('.polish-auth'),
  body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,300)}));
console.log('RELOAD',JSON.stringify(s2));
console.log('PROJECTS',JSON.stringify([...proj]));
console.log('DOCS',JSON.stringify([...hits].slice(0,12)));
await p.screenshot({path:'/downloads/role5-reload-390.png'});
await b.close();
