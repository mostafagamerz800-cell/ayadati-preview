import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,3000));
const d=await p.evaluate(()=>{
  const out={};
  for(const sel of ['.marketing-hero','.marketing-motion','.marketing-identity']){
    const el=document.querySelector(sel); if(!el) continue;
    const cs=getComputedStyle(el,'::after');
    out[sel]={content:cs.content, border:cs.border, borderWidth:cs.borderWidth, borderColor:cs.borderColor, borderStyle:cs.borderStyle,
      w:cs.width,h:cs.height,top:cs.top,left:cs.left,right:cs.right,bottom:cs.bottom,pos:cs.position,br:cs.borderRadius,
      bg:cs.backgroundColor, bgImg:cs.backgroundImage.slice(0,60), z:cs.zIndex, op:cs.opacity, mask:cs.maskImage.slice(0,40)};
    const bs=getComputedStyle(el,'::before');
    if(bs.content!=='none') out[sel+'::before']={content:bs.content,w:bs.width,h:bs.height,pos:bs.position,bg:bs.backgroundColor,bgImg:bs.backgroundImage.slice(0,60),br:bs.borderRadius,top:bs.top,left:bs.left,right:bs.right,bottom:bs.bottom,op:bs.opacity};
    const own=getComputedStyle(el);
    out[sel+' own']={pos:own.position, of:own.overflow, iso:own.isolation};
  }
  return out;
});
console.log(JSON.stringify(d,null,1));
await b.close();
