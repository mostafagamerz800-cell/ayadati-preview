import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=465']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const out=[];
    for(const a of document.querySelectorAll('.marketing-directory a, .marketing-directory svg')){
      const cs=getComputedStyle(a); const r=a.getBoundingClientRect();
      out.push({t:a.tagName+'.'+String(a.className||'').split(' ')[0], txt:(a.textContent||'').trim().slice(0,22), col:cs.color, stroke:cs.stroke, w:Math.round(r.width)});
    }
    return out.slice(0,6);
  });
  console.log(tag, JSON.stringify(d));
  await p.close();
}
await b.close();
