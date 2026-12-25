import { launch } from './lib.mjs';
import fs from 'fs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
const css=await p.evaluate(()=>{
  const scope=document.querySelector('#marketing-site');
  if(!scope) return '/* no scope */';
  const used=[];
  const seen=new Set();
  const matches=(sel)=>{ try{ return [...scope.querySelectorAll(sel)].length>0 || scope.matches(sel); }catch{ return false; } };
  const walk=(rules)=>{
    for(const r of rules){
      if(r.type===1){ // style rule
        const sel=r.selectorText;
        if(!sel) continue;
        // keep a rule if any of its selectors matches something inside the marketing page
        const parts=sel.split(',').map(x=>x.trim());
        const hit=parts.some(matches);
        if(hit && !seen.has(r.cssText)){ seen.add(r.cssText); used.push(r.cssText); }
      } else if(r.type===4){ // media
        const inner=walk(r.cssRules);
        if(inner.length) used.push(`@media ${r.conditionText}{${inner.join('\n')}}`);
      }
    }
    return used;
  };
  // walk each sheet separately to keep media queries
  const out=[];
  for(const sheet of document.styleSheets){
    let rules; try{ rules=sheet.cssRules; }catch{ continue; }
    for(const r of rules){
      if(r.type===1){ const parts=r.selectorText.split(',').map(x=>x.trim()); if(parts.some(matches) && !seen.has(r.cssText)){ seen.add(r.cssText); const sc=parts.map(x=>/^(html|body|:root|\.doctor-marketing|\*)/.test(x)||x.includes('#marketing-site')?x.replace('#marketing-site','.doctor-marketing'):'.doctor-marketing '+x).join(','); out.push(sc+'{'+r.style.cssText+'}'); } }
      else if(r.type===4){ const inner=[]; for(const rr of r.cssRules){ if(rr.type===1){ const parts=rr.selectorText.split(',').map(x=>x.trim()); if(parts.some(matches) && !seen.has(rr.cssText)){ seen.add(rr.cssText); const sc=parts.map(x=>/^(html|body|:root|\.doctor-marketing|\*)/.test(x)||x.includes('#marketing-site')?x.replace('#marketing-site','.doctor-marketing'):'.doctor-marketing '+x).join(','); inner.push(sc+'{'+rr.style.cssText+'}'); } } } if(inner.length) out.push(`@media ${r.conditionText}{${inner.join('\n')}}`); }
      else if(r.type===5){ out.push(r.cssText); } // font-face
      else if(r.type===7){ out.push(r.cssText); } // keyframes
    }
  }
  return out.join('\n');
});
fs.writeFileSync('/tmp/marketing-full.css', css);
console.log(JSON.stringify({bytes:css.length, rules:css.split('\n').length}));
await b.close();
