import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const f=p.frames().find(x=>x!==p.mainFrame());
const m=await f.evaluate(()=>{
  const body=document.body;
  const card=document.querySelector('[class*=card]')||document.body.firstElementChild;
  const li=document.querySelector('li');
  const cs=getComputedStyle(body);
  return {vw:innerWidth, bodyW:body.getBoundingClientRect().width, cardW:card?card.getBoundingClientRect().width:null,
    liW:li?li.getBoundingClientRect().width:null, fs:cs.fontSize, pad:cs.padding, docW:document.documentElement.scrollWidth};
});
console.log(JSON.stringify(m));
await b.close();
