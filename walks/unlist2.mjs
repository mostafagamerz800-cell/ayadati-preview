import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://ayadatihalan.com/#/patient',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
const info=await p.evaluate(()=>({
  inputs:[...document.querySelectorAll('input')].map(i=>({type:i.type,name:i.name,ph:i.placeholder,id:i.id})),
  buttons:[...document.querySelectorAll('button')].map(b=>b.textContent.trim().slice(0,30)).filter(Boolean)
}));
console.log(JSON.stringify(info));
await b.close();
