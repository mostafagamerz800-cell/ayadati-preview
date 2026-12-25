import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
const list=await p.evaluate(()=>document.body.innerText.slice(0,700));
await p.screenshot({path:'/downloads/qa-dir-list-390.png'});
const card=await p.evaluate(()=>{const c=document.querySelector('[class*=card],article,li a,button');const el=document.querySelector('[class*=doctor-card],[class*=dir-card],article');const r=(el||c)?.getBoundingClientRect();return r?{x:r.x+r.width/2,y:r.y+20}:null;});
let opened=null;
if(card){ await p.mouse.click(card.x,card.y); await new Promise(r=>setTimeout(r,3000));
  opened=await p.evaluate(()=>({hash:location.hash,text:document.body.innerText.slice(0,500)}));
  await p.screenshot({path:'/downloads/qa-dir-card-390.png'}); }
console.log(JSON.stringify({list,opened}));
await b.close();
