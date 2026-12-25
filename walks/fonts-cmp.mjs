import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,3000));
const d=await p.evaluate(async()=>{
  const faces=[];
  for(const ss of document.styleSheets){
    let rules; try{rules=ss.cssRules}catch(e){continue}
    for(const r of rules||[]) if(r.type===5||r.constructor.name==='CSSFontFaceRule'){
      faces.push({fam:r.style.fontFamily, w:r.style.fontWeight, src:r.style.src});
    }
  }
  const links=[...document.querySelectorAll('link[rel=stylesheet],link[rel=preload]')].map(l=>l.href);
  return {faces, links};
});
console.log(JSON.stringify(d,null,1).slice(0,3000));
await b.close();
