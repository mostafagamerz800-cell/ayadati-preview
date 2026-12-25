import { launch } from './lib.mjs';
const b=await launch();
const grab=async(url)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const out=[];
    const roots=[...document.querySelectorAll('section[class*=marketing-],footer[class*=marketing-],#pf-site-reviews')];
    for(const sec of roots){
      for(const e of [sec,...sec.querySelectorAll('*')]){
        for(const pe of ['::before','::after']){
          const cs=getComputedStyle(e,pe);
          if(cs.content==='none') continue;
          const w=parseFloat(cs.width),h=parseFloat(cs.height);
          if(!(w>0&&h>0)) continue;
          out.push([String(sec.className||sec.id).split(' ')[0], String(e.className||e.tagName).split(' ')[0], pe, Math.round(w), Math.round(h), cs.backgroundColor, cs.borderRadius, cs.borderWidth+' '+cs.borderColor, cs.position, cs.top+'/'+cs.left+'/'+cs.right+'/'+cs.bottom].join(' | '));
        }
      }
    }
    return out;
  });
  await p.close(); return d;
};
const root=await grab('https://ayadatihalan.com/');
const next=await grab('https://ayadatihalan.com/next/?v=456');
const rs=new Set(root), ns=new Set(next);
console.log('=== ONLY IN ROOT (missing in mine) ===');
[...rs].filter(x=>!ns.has(x)).forEach(x=>console.log(x));
console.log('=== ONLY IN MINE ===');
[...ns].filter(x=>!rs.has(x)).forEach(x=>console.log(x));
await b.close();
