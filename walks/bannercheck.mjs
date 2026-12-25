import { launch, DEVICES } from './lib.mjs';
const b=await launch();
for (const lang of ['en','ar']) {
  const p=await b.newPage(); const d=DEVICES.phone;
  await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
  await p.evaluateOnNewDocument(l=>{try{localStorage.setItem('ayadati_ui_lang',l);}catch{}},lang);
  await p.goto('https://ayadatihalan.com/next/?v=54&demo=1#/patient',{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForFunction(()=>document.querySelector('.polish-auth'),{timeout:30000});
  await new Promise(r=>setTimeout(r,1000));
  const info=await p.evaluate(()=>{const a=document.querySelector('aside');const m=document.querySelector('.polish-auth');
    return {banner:a?a.textContent.trim().slice(0,120):null, bannerDir:a?a.getAttribute('dir'):null,
      arabicInScreen:(m.innerText.match(/[\u0600-\u06FF]+/g)||[]).length};});
  console.log(lang, JSON.stringify(info));
  if(lang==='en') await p.screenshot({path:'/downloads/auth-en-login2-390.png'});
  await p.close();
}
await b.close();
