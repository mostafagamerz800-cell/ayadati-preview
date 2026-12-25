import { launch } from './lib.mjs';
const b=await launch();
const get=async(url)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  const d=await p.evaluate(()=>{
    const secs=[...document.querySelectorAll('[class*=marketing-]')].filter(e=>e.className.match(/marketing-(hero|identity|motion|points|directory|trust|faq|footer)/));
    const cls=secs.map(e=>e.tagName+':'+e.className.replace(/\s+/g,'.'));
    const fx=[];
    for(const e of document.querySelectorAll('.marketing-hero *')){
      const cs=getComputedStyle(e);
      if(cs.opacity!=='1'||cs.transform!=='none'||cs.filter!=='none')
        fx.push({t:e.tagName+'.'+String(e.className||'').split(' ')[0], op:cs.opacity, tr:cs.transform, fl:cs.filter, col:cs.color});
    }
    const foot=document.querySelector('.marketing-hero .hero-note, .marketing-hero p:last-of-type');
    const fcs=foot?getComputedStyle(foot):null;
    return {cls, fx, foot: foot?{t:foot.className, op:fcs.opacity, col:fcs.color, tr:fcs.transform, fs:fcs.fontSize, ff:fcs.fontFamily}:null};
  });
  await p.close(); return d;
};
const root=await get('https://ayadatihalan.com/');
const mine=await get('https://ayadatihalan.com/next/?v=432');
console.log('ROOT CLS'); root.cls.forEach(c=>console.log('  '+c));
console.log('MINE CLS'); mine.cls.forEach(c=>console.log('  '+c));
console.log('ROOT FX', JSON.stringify(root.fx));
console.log('MINE FX', JSON.stringify(mine.fx));
console.log('ROOT FOOT', JSON.stringify(root.foot));
console.log('MINE FOOT', JSON.stringify(mine.foot));
await b.close();
