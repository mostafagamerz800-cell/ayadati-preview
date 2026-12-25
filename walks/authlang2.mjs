import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('ayadati_ui_lang','en');}catch{}});
await p.goto('https://ayadatihalan.com/next/?v=53&demo=1#/patient',{waitUntil:'domcontentloaded',timeout:60000});
await p.waitForFunction(()=>document.querySelector('.polish-auth'),{timeout:30000});
await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:'/downloads/auth-en-login-390.png'});
// switch to the signup tab
await p.evaluate(()=>{const btns=[...document.querySelectorAll('.auth-mode button')];(btns.find(b=>/New account/.test(b.textContent))||btns[1]).click();});
await new Promise(r=>setTimeout(r,900));
const signup=await p.evaluate(()=>{const m=document.querySelector('.polish-auth');const ar=(m.innerText.match(/[\u0600-\u06FF]+/g)||[]);return {arabicWords:[...new Set(ar)], text:(m.innerText||'').replace(/\s+/g,' ').slice(0,300)};});
console.log(JSON.stringify(signup));
await p.screenshot({path:'/downloads/auth-en-signup-390.png',fullPage:false});
await b.close();
