import { launch } from './lib.mjs';
import fs from 'fs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.goto('https://ayadatihalan.com/',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4000));
const spec=await p.evaluate(()=>{
  const root=document.querySelector('#marketing-site')||document.body;
  const secs=[...root.querySelectorAll('section, header, footer')].slice(0,20).map(el=>{
    const cs=getComputedStyle(el); const r=el.getBoundingClientRect();
    return {
      tag:el.tagName, id:el.id||'', cls:(el.className||'').toString().slice(0,80),
      rect:[Math.round(r.x),Math.round(r.y+window.scrollY),Math.round(r.width),Math.round(r.height)],
      bg:cs.backgroundColor, color:cs.color, pad:[cs.paddingTop,cs.paddingInline,cs.paddingBottom],
      h:el.querySelector('h1,h2,h3')?.innerText.trim().slice(0,120)||'',
      hSize:(()=>{const h=el.querySelector('h1,h2,h3'); if(!h)return ''; const c=getComputedStyle(h); return c.fontSize+'/'+c.fontWeight+'/'+c.fontFamily.split(',')[0];})(),
      text:el.innerText.replace(/\s+/g,' ').trim().slice(0,600),
      imgs:[...el.querySelectorAll('img')].map(i=>({src:i.currentSrc.slice(0,120),alt:i.alt.slice(0,40),w:Math.round(i.getBoundingClientRect().width)})).slice(0,4),
      btns:[...el.querySelectorAll('a,button')].map(x=>x.innerText.trim()).filter(Boolean).slice(0,6),
    };
  });
  const head=document.querySelector('header');
  return {sections:secs, font:getComputedStyle(document.body).fontFamily, bodyBg:getComputedStyle(document.body).backgroundColor,
    header:head?{rect:[Math.round(head.getBoundingClientRect().width),Math.round(head.getBoundingClientRect().height)],html:head.innerHTML.slice(0,600)}:null};
});
fs.writeFileSync('/tmp/landing-spec.json',JSON.stringify(spec,null,1));
console.log(JSON.stringify({sections:spec.sections.length,font:spec.font,names:spec.sections.map(s=>s.h||s.tag)}).slice(0,900));
await b.close();
