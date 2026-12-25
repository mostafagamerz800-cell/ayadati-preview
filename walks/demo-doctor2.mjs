import { launch } from './lib.mjs';
import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync(new URL('./demo-doctor.local.json', import.meta.url)));
const b = await launch(); const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://ayadatihalan.com/trial/accent2/?v=1&demo=1#/patient',{waitUntil:'domcontentloaded',timeout:60000});
await new Promise(r=>setTimeout(r,3000));
await p.evaluate((e, pw)=>{const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value'); d.set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));};
  const em=document.getElementById('auth-email'), ps=document.getElementById('auth-password'); if(em&&ps){set(em,e); set(ps,pw);} 
  const btn=[...document.querySelectorAll('button')].find(x=>/دخول|تسجيل الدخول/.test(x.textContent||'')); if(btn) btn.click();}, cfg.email, cfg.password);
await new Promise(r=>setTimeout(r,7000));
const st = await p.evaluate(()=>({hash:location.hash, txt:(document.getElementById('root')||document.body).innerText.replace(/\s+/g,' ').slice(0,200)}));
await p.screenshot({path:'/downloads/demo-doctor-after-signin.png'});
console.log(JSON.stringify(st));
await b.close();
