import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160))); p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text().slice(0,160));});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
const dump=()=>p.evaluate(()=>({hash:location.hash,
  ids:[...document.querySelectorAll('[id]')].map(e=>e.id).filter(x=>!/^(sh|boot)-/.test(x)).slice(0,40),
  buttons:[...document.querySelectorAll('button,a[role=button],a.portal-button')].map(e=>e.innerText.trim()).filter(Boolean).slice(0,20),
  inputs:[...document.querySelectorAll('input,select,textarea')].map(e=>e.id||e.name||e.type).slice(0,15),
  txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,400)}));
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
// open the doctor card
const hit=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/احجز مع الدكتور/.test(x.textContent||''));if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
if(hit) await p.mouse.click(hit.x,hit.y);
await new Promise(r=>setTimeout(r,3500));
const s1=await dump();
// sign in if the form is there
const login=await p.evaluate(async()=>{
  const set=(sel,v)=>{const el=document.querySelector(sel);if(!el)return false;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));return true;};
  const e=set('#auth-email','asxdgtrc@guerrillamailblock.com');
  const pw=set('#auth-password','QaTest!2345');
  return {e,pw};
});
if(login.e&&login.pw){
  const btn=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^(دخول|ادخل|تسجيل الدخول)/.test(x.innerText.trim()));if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,t:b.innerText.trim()};});
  if(btn) await p.mouse.click(btn.x,btn.y);
  await new Promise(r=>setTimeout(r,6000));
}
const s2=await dump();
await p.screenshot({path:'/downloads/live-book-step1-390.png'});
console.log(JSON.stringify({hit:!!hit,s1,s2,errs:errs.slice(0,6)}));
await b.close();
