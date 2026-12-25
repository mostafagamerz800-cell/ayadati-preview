import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=438']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(async()=>{
    await document.fonts.ready;
    const faces=[...document.fonts].filter(f=>f.family.includes('Tajawal')).map(f=>f.family+'|'+f.weight+'|'+f.status);
    // find @font-face rules and their src prefix
    const rules=[];
    for(const ss of document.styleSheets){ let rs; try{rs=ss.cssRules}catch(e){continue}
      for(const r of rs||[]) if(r.constructor.name==='CSSFontFaceRule' && /Tajawal/.test(r.style.fontFamily)){
        const s=r.style.src; rules.push(r.style.fontWeight+' '+(s.includes('data:')?'DATA':s.slice(0,40)));
      }}
    return {faces, rules};
  });
  console.log(tag, JSON.stringify(d));
  await p.close();
}
await b.close();
