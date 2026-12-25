import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('console',m=>{if(m.type()==='error')console.log('[err]',m.text().slice(0,160));});
await p.goto('https://ayadatihalan.com/#/patient',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
await p.click('#auth-email'); await p.type('#auth-email','xjjkfykv@guerrillamailblock.com',{delay:15});
await p.click('#auth-password'); await p.type('#auth-password','QaTest!2345',{delay:15});
await new Promise(r=>setTimeout(r,500));
const sub=await p.evaluate(()=>{
  const form=document.querySelector('form');
  const btn=form?form.querySelector('button[type=submit],button:not([type])'):null;
  if(btn){btn.click(); return btn.textContent.trim();}
  return 'no-form';
});
console.log('submit:',sub);
await new Promise(r=>setTimeout(r,9000));
const st=await p.evaluate(()=>({url:location.href,text:document.body.innerText.replace(/\s+/g,' ').slice(0,160)}));
console.log(JSON.stringify(st));
await b.close();
