import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
const d=await p.evaluate(()=>({
  heads:[...document.querySelectorAll('h1,h2')].map(h=>h.innerText.trim()).filter(Boolean).slice(0,20),
  btns:[...document.querySelectorAll('a.button,button')].map(x=>x.innerText.trim()).filter(Boolean).slice(0,10),
  imgs:[...document.querySelectorAll('img')].map(i=>i.currentSrc.split('/').pop()).slice(0,6),
  height:document.body.scrollHeight,
}));
await p.screenshot({path:'/downloads/root-landing-390.png',fullPage:true});
console.log(JSON.stringify(d));
await b.close();
