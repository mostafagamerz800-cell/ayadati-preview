import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,3000));
const d=await p.evaluate(()=>{
  const out=[];
  for(const ss of document.styleSheets){ let rs; try{rs=ss.cssRules}catch(e){continue}
    const walk=(rules)=>{ for(const r of rules||[]){
      if(r.cssRules) { walk(r.cssRules); continue; }
      if(r.selectorText && /::(before|after)/.test(r.selectorText) && /marketing/.test(r.selectorText)) out.push(r.cssText);
    }};
    walk(rs);
  }
  return out;
});
console.log(d.join('\n'));
await b.close();
