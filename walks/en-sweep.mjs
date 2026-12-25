import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
const set=(sel,v)=>p.evaluate((s,val)=>{const el=document.querySelector(s);if(!el)return false;const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');d.set.call(el,val);el.dispatchEvent(new Event('input',{bubbles:true}));return true;},sel,v);
await p.goto('https://ayadatihalan.com/next/?v=390#/patient',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
await set('#auth-email','asxdgtrc@guerrillamailblock.com'); await set('#auth-password','QaTest!2345');
await p.evaluate(()=>document.querySelector('button[type=submit]')?.click());
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{const b=document.getElementById('portal-lang'); const r=b.getBoundingClientRect(); window.__b={x:r.x+r.width/2,y:r.y+r.height/2};});
const c=await p.evaluate(()=>window.__b); await p.mouse.click(c.x,c.y);
await new Promise(r=>setTimeout(r,3000));
const scan=()=>p.evaluate(()=>{
  const out=[]; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){ const t=(w.currentNode.textContent||'').trim(); if(/[\u0600-\u06FF]/.test(t) && t.length>1){
    const el=w.currentNode.parentElement;
    out.push({t:t.slice(0,60), tag:el.tagName, cls:(el.className||'').toString().slice(0,40)});
  }}
  return out;
});
const follow=await scan();
// after tab + prescriptions
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/After the visit/.test(x.innerText)); b&&b.click();});
await new Promise(r=>setTimeout(r,4500));
const after=await scan();
await p.screenshot({path:'/downloads/en-sweep-after.png',fullPage:true});
// booking tab
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/New request/.test(x.innerText)); b&&b.click();});
await new Promise(r=>setTimeout(r,4000));
const book=await scan();
await p.screenshot({path:'/downloads/en-sweep-book.png',fullPage:true});
console.log(JSON.stringify({follow,after,book}));
await b.close();
