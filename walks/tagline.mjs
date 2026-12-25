import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=462']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const el=document.querySelector('.identity-tagline');
    const cs=getComputedStyle(el); const r=el.getBoundingClientRect();
    const bs=getComputedStyle(el,'::before');
    const rng=document.createRange(); rng.selectNodeContents(el);
    const tr=rng.getBoundingClientRect();
    return {disp:cs.display, gap:cs.gap, jc:cs.justifyContent, ta:cs.textAlign, box:[Math.round(r.x*10)/10,Math.round(r.width*10)/10],
      text:[Math.round(tr.x*10)/10, Math.round(tr.width*10)/10], before:[bs.width,bs.height,bs.marginRight,bs.marginLeft,bs.position,bs.content]};
  });
  console.log(tag, JSON.stringify(d));
  await p.close();
}
await b.close();
