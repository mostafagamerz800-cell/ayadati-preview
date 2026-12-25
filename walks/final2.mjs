import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
let bytes=0, reqs=0;
p.on('response', async (r)=>{ try{ const h=r.headers()['content-length']; if(h) bytes+=parseInt(h); else { const buf=await r.buffer().catch(()=>null); if(buf) bytes+=buf.length; } reqs++; }catch(e){} });
await p.evaluateOnNewDocument(()=>{
  window.__lcp=0;
  new PerformanceObserver((l)=>{for(const e of l.getEntries()) window.__lcp=Math.max(window.__lcp,e.startTime)}).observe({type:'largest-contentful-paint',buffered:true});
});
const t0=Date.now();
await p.goto('https://ayadatihalan.com/next/?v=466',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const lcp=await p.evaluate(()=>window.__lcp);
const rev=await p.evaluate(()=>{
  const el=document.querySelector('#pf-site-reviews');
  const rows=el?el.querySelectorAll('[class*=rev-item],[class*=review]'):[];
  return {text:(el?el.innerText:'').slice(0,200), rows:rows.length, h:document.body.scrollHeight};
});
await p.screenshot({path:'/downloads/next-final-466.png',fullPage:true});
console.log(JSON.stringify({kb:Math.round(bytes/1024), reqs, lcp:Math.round(lcp), ms:Date.now()-t0, ...rev}));
await b.close();
