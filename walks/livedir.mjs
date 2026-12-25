import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://ayadatihalan.com/#/directory',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,8000));
const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,400));
console.log(t);
await b.close();
