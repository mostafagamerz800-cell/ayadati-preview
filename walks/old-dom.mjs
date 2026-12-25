import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
const d=await p.evaluate(()=>({
  rootKids:[...document.getElementById('root').children].map(e=>e.tagName+'.'+(e.className||'').toString().split(' ')[0]),
  themeToggle:!!document.getElementById('theme-toggle')||!!document.querySelector('[class*=theme-toggle],[aria-label*=الوضع],[aria-label*=theme]'),
  headerBtns:[...document.querySelectorAll('button')].map(e=>({id:e.id,cls:(e.className||'').toString().slice(0,26),al:e.getAttribute('aria-label')||'',t:e.innerText.trim().slice(0,20)})).slice(0,8),
  css:[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href.split('/').pop()),
}));
console.log(JSON.stringify(d));
await b.close();
