import { launch } from './lib.mjs';
const url=process.argv[2];
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(url,{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const f=p.frames().find(x=>x!==p.mainFrame());
await p.screenshot({path:'/downloads/qa-report-v2-top.png'});
if(f){ await f.evaluate(()=>window.scrollBy(0,700)); await new Promise(r=>setTimeout(r,700)); await p.screenshot({path:'/downloads/qa-report-v2-list.png'}); }
// desktop
const p2=await b.newPage();
await p2.setViewport({width:1280,height:900,deviceScaleFactor:1});
await p2.goto(url,{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
await p2.screenshot({path:'/downloads/qa-report-v2-1280.png'});
console.log('ok');
await b.close();
