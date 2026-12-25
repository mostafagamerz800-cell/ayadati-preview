import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=449']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const el=document.querySelector('.marketing-price');
    const node=el.firstChild;
    const t=node.nodeValue;
    const r=document.createRange();
    const cut=t.indexOf('حضورها');
    r.setStart(node,0); r.setEnd(node,cut);
    const w1=r.getBoundingClientRect().width;
    r.setStart(node,0); r.setEnd(node,t.length);
    const wAll=r.getBoundingClientRect().width;
    // space width
    const sp=t.indexOf(' ');
    r.setStart(node,sp); r.setEnd(node,sp+1);
    const wSp=r.getBoundingClientRect().width;
    // which font actually renders
    const f=document.fonts.check('500 14.08px Tajawal');
    return {w1:Math.round(w1*100)/100, wAll:Math.round(wAll*100)/100, wSp:Math.round(wSp*100)/100, cut, len:t.length, check:f};
  });
  console.log(tag, JSON.stringify(d));
  await p.close();
}
await b.close();
