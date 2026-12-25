import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:1280,height:1000,deviceScaleFactor:1});
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const el=await p.$('iframe');
const box=await el.boundingBox();
const f=p.frames().find(x=>x!==p.mainFrame());
const m=await f.evaluate(()=>({w:document.documentElement.scrollWidth,ovf:document.documentElement.scrollWidth>innerWidth}));
if(f){ await f.evaluate(()=>window.scrollBy(0,600)); await new Promise(r=>setTimeout(r,600)); }
await p.screenshot({path:'/downloads/qa-report-shell1280.png'});
console.log(JSON.stringify({box,m}));
await b.close();
