import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
const out=await p.evaluate(()=>{
  const spans=[...document.querySelectorAll('span.ltr')];
  const s=spans.find(x=>/[-–]/.test(x.textContent||'')&&/[٠-٩0-9]/.test(x.textContent||''));
  if(!s) return {found:false};
  const r=s.getBoundingClientRect();
  const range=document.createRange();
  const first=r; // measure the first text node's glyph boxes
  const nodes=[];
  for(const n of s.childNodes){ if(n.nodeType===3){ range.selectNodeContents(n); for(const rect of range.getClientRects()) nodes.push({t:n.textContent.slice(0,8),x:Math.round(rect.x)}); } }
  return {found:true,text:s.textContent.trim(),dir:getComputedStyle(s).direction,rects:nodes};
});
console.log(JSON.stringify(out));
await b.close();
