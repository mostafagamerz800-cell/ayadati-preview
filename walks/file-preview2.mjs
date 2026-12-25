import { launch } from './lib.mjs';
const url=process.argv[2];
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(url,{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const frames=p.frames().map(f=>f.url().slice(0,60));
await p.screenshot({path:'/downloads/qa-report-p390-top.png'});
// find the content frame and scroll it
const target=p.frames().find(f=>f!==p.mainFrame());
if(target){ await target.evaluate(()=>window.scrollBy(0,900)); await new Promise(r=>setTimeout(r,800)); await p.screenshot({path:'/downloads/qa-report-p390-mid.png'}); }
console.log(JSON.stringify({frames, size: await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight])}));
await b.close();
