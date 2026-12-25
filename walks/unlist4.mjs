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
// go to settings / clinic profile
for (const hash of ['#/settings','#/clinic','#/clinic-profile','#/profile']) {
  await p.goto('https://ayadatihalan.com/'+hash,{waitUntil:'load',timeout:60000});
  await new Promise(r=>setTimeout(r,4000));
  const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
  const hasList=/الدليل|مدرج|إظهار|نشر/.test(t);
  console.log(hash, hasList?'LIST-TEXT':'', t.slice(0,140));
}
await b.close();
