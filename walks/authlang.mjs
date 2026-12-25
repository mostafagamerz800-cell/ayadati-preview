import { launch, DEVICES } from './lib.mjs';
const b=await launch();
for (const lang of ['en','ar']) {
  const p=await b.newPage();
  const d=DEVICES.phone;
  await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
  await p.evaluateOnNewDocument(l=>{try{localStorage.setItem('ayadati_ui_lang',l);}catch{}},lang);
  await p.goto(`https://ayadatihalan.com/next/?v=52&demo=1#/patient`,{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForFunction(()=>document.querySelector('.polish-auth'),{timeout:30000}).catch(()=>{});
  await new Promise(r=>setTimeout(r,1500));
  const info=await p.evaluate(()=>{
    const m=document.querySelector('.polish-auth');
    if(!m) return {found:false};
    const ar=(m.innerText.match(/[\u0600-\u06FF]+/g)||[]);
    return {found:true, dir:m.getAttribute('dir'), lang:m.getAttribute('lang'),
      htmlDir:document.documentElement.dir, htmlLang:document.documentElement.lang,
      arabicCount:ar.length, arabicWords:[...new Set(ar)].slice(0,10),
      text:(m.innerText||'').replace(/\s+/g,' ').slice(0,200)};
  });
  console.log(lang, JSON.stringify(info), 'errs', JSON.stringify(errs));
  await p.screenshot({path:`/downloads/auth-${lang}-390.png`});
  await p.close();
}
await b.close();
