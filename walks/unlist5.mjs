import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://ayadatihalan.com/#/patient',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
await p.click('#auth-email'); await p.type('#auth-email','xjjkfykv@guerrillamailblock.com',{delay:10});
await p.click('#auth-password'); await p.type('#auth-password','QaTest!2345',{delay:10});
await p.evaluate(()=>{const f=document.querySelector('form');const btn=f&&f.querySelector('button');if(btn)btn.click();});
await new Promise(r=>setTimeout(r,8000));
const items=await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('a,button').forEach(e=>{const t=e.textContent.trim().slice(0,24); const h=e.getAttribute('href')||''; if(t) out.push(t+(h?' -> '+h:''));});
  return [...new Set(out)].slice(0,40);
});
console.log(JSON.stringify(items,null,0));
await b.close();
