import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160))); p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text().slice(0,160));});
const fails=[]; p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url().split('/').pop().slice(0,40));});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
const set=(sel,v)=>p.evaluate((s,val)=>{const el=document.querySelector(s);if(!el)return false;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,val);el.dispatchEvent(new Event('input',{bubbles:true}));return true;},sel,v);
const tap=async(re)=>{const c=await p.evaluate((r)=>{const rx=new RegExp(r);const b=[...document.querySelectorAll('button,a')].find(x=>rx.test((x.innerText||'').trim()));if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2,t:b.innerText.trim()};},re);if(!c)return false;await p.mouse.click(c.x,c.y);return c.t;};
const dump=()=>p.evaluate(()=>({hash:location.hash,btns:[...document.querySelectorAll('button')].map(e=>e.innerText.trim()).filter(Boolean).slice(0,24),txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,900)}));
const out={};
await p.goto('https://ayadatihalan.com/next/?v=272#/reception',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
out.before=await dump();
if(!out.before.hash.includes('patient')){
  await set('#auth-email','xjjkfykv@guerrillamailblock.com'); await set('#auth-password','QaTest!2345');
  await p.evaluate(()=>document.querySelector('button[type=submit]')?.click());
  await new Promise(r=>setTimeout(r,9000));
}
out.after=await dump();
await p.screenshot({path:'/downloads/live-reception-390.png',fullPage:true});
console.log(JSON.stringify({out,errs:errs.slice(0,4),fails:fails.slice(0,6)}));
await b.close();
