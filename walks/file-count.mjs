import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844});
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const f=p.frames().find(x=>x!==p.mainFrame());
const m=await f.evaluate(()=>({head:document.body.innerText.split('\n').slice(0,3).join(' | '), items:document.querySelectorAll('ol li').length}));
console.log(JSON.stringify(m));
await b.close();
