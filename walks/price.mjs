import { launch } from './lib.mjs';
const b=await launch();
const get=async(url)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4500));
  const d=await p.evaluate(()=>{
    const el=document.querySelector('.marketing-price');
    if(!el) return {none:true};
    const cs=getComputedStyle(el); const r=el.getBoundingClientRect();
    const chain=[]; let e=el;
    while(e && e.tagName!=='BODY'){ const c=getComputedStyle(e); chain.push(e.tagName+'.'+String(e.className||'').split(' ')[0]+' w='+Math.round(e.getBoundingClientRect().width)+' pad='+c.paddingLeft+'/'+c.paddingRight+' mw='+c.maxWidth); e=e.parentElement; }
    return {txt:el.textContent.trim(), w:Math.round(r.width), h:Math.round(r.height), ls:cs.letterSpacing, ws:cs.wordSpacing, fw:cs.fontWeight, fs:cs.fontSize, ff:cs.fontFamily, chain};
  });
  await p.close(); return d;
};
const root=await get('https://ayadatihalan.com/');
const mine=await get('https://ayadatihalan.com/next/?v=436');
for(const [k,v] of [['ROOT',root],['MINE',mine]]){
  console.log(k, 'w='+v.w,'h='+v.h,'ls='+v.ls,'ws='+v.ws,'fw='+v.fw,'fs='+v.fs);
  console.log('  ff:',v.ff);
  v.chain.forEach(c=>console.log('   ',c));
}
console.log('SAMETEXT', root.txt===mine.txt);
await b.close();
