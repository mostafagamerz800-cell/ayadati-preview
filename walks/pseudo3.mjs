import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,3000));
const d=await p.evaluate(()=>{
  const out=[];
  const targets=[...document.querySelectorAll('section,footer,div')];
  for(const ss of document.styleSheets){ let rs; try{rs=ss.cssRules}catch(e){continue}
    const walk=(rules)=>{ for(const r of rules||[]){
      if(r.cssRules){ walk(r.cssRules); continue; }
      const sel=r.selectorText||'';
      if(!/:{1,2}(before|after)/.test(sel)) continue;
      for(const part of sel.split(',')){
        const base=part.replace(/:{1,2}(before|after)/,'').trim();
        let m=false; try{ m=targets.some(t=>t.matches(base)); }catch(e){}
        if(m && /marketing|hero|motion|identity|ring|arc|dot/i.test(part)) out.push(r.cssText);
      }
    }};
    walk(rs);
  }
  return [...new Set(out)];
});
console.log(d.join('\n'));
await b.close();
