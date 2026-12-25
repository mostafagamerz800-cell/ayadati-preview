import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=453']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const hero=document.querySelector('.marketing-hero');
    const hr=hero.getBoundingClientRect();
    const pr=document.querySelector('.marketing-price').getBoundingClientRect();
    const dots=[...hero.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
      return r.width>0 && r.width<20 && r.height<20 && cs.backgroundColor!=='rgba(0, 0, 0, 0)';})
      .map(e=>{const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
        return {c:String(e.className||e.tagName).slice(0,24), x:Math.round(r.x*10)/10, y:Math.round((r.y+scrollY)*10)/10, w:Math.round(r.width*10)/10, h:Math.round(r.height*10)/10, bg:cs.backgroundColor, br:cs.borderRadius};});
    const pr2=hero.querySelector('.marketing-price');
    return {hero:[Math.round(hr.x*10)/10, Math.round((hr.y+scrollY)*10)/10, Math.round(hr.width*10)/10, Math.round(hr.height*10)/10],
      price:[Math.round(pr.x*10)/10, Math.round((pr.y+scrollY)*10)/10, Math.round(pr.width*10)/10, Math.round(pr.height*10)/10],
      dots, after:(()=>{const cs=getComputedStyle(hero,'::after');return [cs.width,cs.top,cs.left,cs.right,cs.bottom,cs.borderColor];})()};
  });
  console.log(tag, JSON.stringify(d));
  await p.close();
}
await b.close();
