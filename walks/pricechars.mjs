import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=442']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const el=document.querySelector('.marketing-price');
    const cs=getComputedStyle(el);
    const t=el.textContent;
    const ranges=[]; const r=document.createRange();
    // measure each word box
    const words=t.trim().split(/\s+/);
    let idx=0; const boxes=[];
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[]; let n; while(n=walker.nextNode()) nodes.push(n);
    for(const node of nodes){ const s=node.nodeValue; let off=0;
      const re=/\S+/g; let m;
      while((m=re.exec(s))){ r.setStart(node,m.index); r.setEnd(node,m.index+m[0].length);
        const bb=r.getBoundingClientRect(); boxes.push([m[0], Math.round(bb.width*100)/100]); }
    }
    return {words:boxes, feat:cs.fontFeatureSettings, kern:cs.fontKerning, stretch:cs.fontStretch, tr:cs.textRendering, ws:cs.whiteSpace, dir:cs.direction, lang:cs.getPropertyValue('font-variant')};
  });
  console.log(tag, JSON.stringify(d).slice(0,900));
  await p.close();
}
await b.close();
