import { launch } from './lib.mjs';
const b=await launch();
const get=async(url)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4500));
  const d=await p.evaluate(()=>{
    const out=[];
    for(const sec of document.querySelectorAll('.marketing-hero, .marketing-motion, .marketing-identity')){
      for(const e of sec.querySelectorAll('*')){
        const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
        if(r.width===0&&r.height===0) continue;
        out.push({s:sec.className.split(' ')[1]||sec.className, t:e.tagName+'.'+String(e.className||'').split(' ')[0]+':'+(e.textContent||'').trim().slice(0,18), x:Math.round(r.x),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height), fs:cs.fontSize, fw:cs.fontWeight, ff:cs.fontFamily.split(',')[0], lh:cs.lineHeight, bt:cs.borderTopWidth, br:cs.borderRadius});
      }
    }
    return out;
  });
  await p.close(); return d;
};
const root=await get('https://ayadatihalan.com/');
const mine=await get('https://ayadatihalan.com/next/?v=432');
console.log('ROOTN',root.length,'MINEN',mine.length);
const key=e=>e.s+'|'+e.t;
const rm=new Map(root.map(e=>[key(e),e]));
const mm=new Map(mine.map(e=>[key(e),e]));
let n=0;
for(const [k,a] of rm){ const b=mm.get(k); if(!b){console.log('MISSING',k); continue;}
  const d=Object.keys(a).filter(f=>a[f]!==b[f]);
  if(d.length){ n++; if(n<16) console.log(k, JSON.stringify(Object.fromEntries(d.map(f=>[f,[a[f],b[f]]])))); }
}
for(const k of mm.keys()) if(!rm.has(k)) console.log('EXTRA',k);
console.log('DIFFCOUNT',n);
await b.close();
