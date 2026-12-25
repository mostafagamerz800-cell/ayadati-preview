import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=451']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const out=[];
    const secs=[...document.querySelectorAll('section,footer')].slice(0,6);
    for(const s of secs){
      for(const pe of ['::before','::after']){
        const cs=getComputedStyle(s,pe);
        if(cs.content==='none') continue;
        out.push({sec:String(s.className).slice(0,30), pe, content:cs.content, w:cs.width,h:cs.height, top:cs.top, right:cs.right, left:cs.left, bottom:cs.bottom, br:cs.borderRadius, bg:cs.backgroundImage.slice(0,40), bgc:cs.backgroundColor, pos:cs.position, tr:cs.transform});
      }
    }
    return out;
  });
  console.log(tag, JSON.stringify(d,null,1));
  await p.close();
}
await b.close();
