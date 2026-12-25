import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await p.target().createCDPSession();
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.evaluateOnNewDocument(()=>{window.__lcp=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp.push({t:Math.round(e.startTime),el:e.element?e.element.tagName+'.'+String(e.element.className||'').split(' ')[0]:null,size:Math.round(e.size)})}).observe({type:'largest-contentful-paint',buffered:true});});
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000}).catch(()=>{});
await new Promise(r=>setTimeout(r,7000));
const m=await p.evaluate(()=>{
  const res=performance.getEntriesByType('resource').filter(r=>/logo-full-720|\.js$|\.css$/.test(r.name)).map(r=>({n:r.name.split('/').pop().slice(0,34),start:Math.round(r.startTime),end:Math.round(r.responseEnd),dur:Math.round(r.duration),size:r.transferSize}));
  const pre=[...document.querySelectorAll('link[rel=preload]')].map(l=>l.href.split('/').pop());
  return {lcp:window.__lcp, resources:res.sort((a,b)=>a.start-b.start).slice(0,10), preloads:pre};
});
console.log(JSON.stringify(m));
await b.close();
