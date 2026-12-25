import { launch } from './lib.mjs';
const b=await launch();
const grab=async(url,tag)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4500));
  const m=await p.evaluate(()=>({h:document.body.scrollHeight,
    heads:[...document.querySelectorAll('h1,h2')].map(h=>h.innerText.trim().slice(0,40)).slice(0,10),
    heroBg:(()=>{const e=document.querySelector('.marketing-hero');return e?getComputedStyle(e).backgroundImage.slice(0,60):''})(),
    font:getComputedStyle(document.body).fontFamily.slice(0,30)}));
  await p.screenshot({path:`/downloads/landing-${tag}.png`,fullPage:true});
  await p.close(); return m;
};
const root=await grab('https://ayadatihalan.com/','root');
const prev=await grab('https://ayadatihalan.com/next-preview/?v=1','preview');
console.log(JSON.stringify({root,prev}));
await b.close();
