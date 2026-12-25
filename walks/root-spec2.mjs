import { launch } from './lib.mjs';
import fs from 'fs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
const out=await p.evaluate(()=>{
  const root=document.querySelector('#marketing-site')||document.body;
  const secs=[...root.querySelectorAll('section, header, footer')].map(el=>({
    tag:el.tagName, cls:(el.className||'').toString(),
    text:el.innerText.replace(/\s+\n/g,'\n').trim(),
    lists:[...el.querySelectorAll('li')].map(li=>li.innerText.replace(/\s+/g,' ').trim()).slice(0,12),
  }));
  const fonts=[...document.fonts].map(f=>({family:f.family,weight:f.weight,status:f.status}));
  const colors=new Set();
  document.querySelectorAll('#marketing-site *').forEach(e=>{const c=getComputedStyle(e); colors.add(c.backgroundColor); colors.add(c.color);});
  return {secs, fonts:fonts.slice(0,8), colors:[...colors].filter(c=>c!=='rgba(0, 0, 0, 0)').slice(0,25)};
});
fs.writeFileSync('/tmp/landing-text.json',JSON.stringify(out,null,1));
console.log(JSON.stringify({sections:out.secs.length,fonts:out.fonts,colors:out.colors.slice(0,12)}));
await b.close();
