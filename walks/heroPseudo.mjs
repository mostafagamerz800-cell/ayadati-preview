import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=454']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const out=[];
    const hero=document.querySelector('.marketing-hero');
    for(const e of [hero, ...hero.querySelectorAll('*')]){
      for(const pe of ['::before','::after']){
        const cs=getComputedStyle(e,pe);
        if(cs.content==='none') continue;
        const w=parseFloat(cs.width), h=parseFloat(cs.height);
        if(!(w>0&&h>0)) continue;
        out.push({el:String(e.className||e.tagName).slice(0,30), pe, w, h, bg:cs.backgroundColor, br:cs.borderRadius, pos:cs.position, top:cs.top, left:cs.left, right:cs.right, bottom:cs.bottom, border:cs.borderWidth+' '+cs.borderColor});
      }
    }
    return out;
  });
  console.log(tag, JSON.stringify(d,null,1).slice(0,1600));
  await p.close();
}
await b.close();
