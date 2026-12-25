import { launch } from './lib.mjs';
const url = process.argv[2];
const b = await launch();
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp = await p.target().createCDPSession();
await cdp.send('Network.enable');
// Lighthouse's mobile "Slow 4G": 1.6 Mbit/s down, 750 kbit/s up, 150 ms RTT, CPU x4.
await cdp.send('Network.emulateNetworkConditions', {offline:false, latency:150, downloadThroughput: 1.6*1024*1024/8, uploadThroughput: 750*1024/8});
await cdp.send('Emulation.setCPUThrottlingRate', {rate:4});
await p.evaluateOnNewDocument(() => {
  const w = window; w.__cwv = {lcp:[], cls:[], events:[], longtasks:[], paints:[]};
  new PerformanceObserver(l => { for (const e of l.getEntries()) w.__cwv.lcp.push({t:e.startTime, size:e.size, el:e.element? (e.element.tagName+'.'+String(e.element.className||'').split(' ')[0]) : null, url:e.url||null}); }).observe({type:'largest-contentful-paint', buffered:true});
  new PerformanceObserver(l => { for (const e of l.getEntries()) if(!e.hadRecentInput) w.__cwv.cls.push({t:e.startTime, v:e.value, sources:(e.sources||[]).map(s=>s.node? (s.node.tagName+'.'+String(s.node.className||'').split(' ')[0]) : '?')}); }).observe({type:'layout-shift', buffered:true});
  new PerformanceObserver(l => { for (const e of l.getEntries()) w.__cwv.events.push({name:e.name, start:e.startTime, dur:e.duration, proc:e.processingStart-e.startTime, present:e.processingEnd? (e.startTime+e.duration-e.processingEnd):null, interaction:e.interactionId||0}); }).observe({type:'event', durationThreshold:16, buffered:true});
  new PerformanceObserver(l => { for (const e of l.getEntries()) w.__cwv.longtasks.push({t:e.startTime, dur:e.duration}); }).observe({type:'longtask', buffered:true});
  new PerformanceObserver(l => { for (const e of l.getEntries()) w.__cwv.paints.push({name:e.name, t:e.startTime}); }).observe({type:'paint', buffered:true});
});
await p.goto(url, {waitUntil:'load', timeout:90000}).catch(()=>{});
await new Promise(r=>setTimeout(r,6000));
// real interactions: tap a control, type into a field, tap a tab
const tap = async (sel) => { const box = await p.evaluate(s=>{const e=document.querySelector(s); if(!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};}, sel); if(box) await p.mouse.click(box.x,box.y); return !!box; };
const did = { tap: await tap('button, a[href], .auth-mode button'), type: false, tab: false };
const input = await p.$('input');
if (input) { await input.click({clickCount:1}).catch(()=>{}); await p.keyboard.type('test', {delay:40}).catch(()=>{}); did.type = true; }
await new Promise(r=>setTimeout(r,2500));
did.tab = await tap('.auth-mode button, [role=tab], nav button');
await new Promise(r=>setTimeout(r,2500));
const m = await p.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const c = window.__cwv;
  const fcp = (c.paints.find(p=>p.name==='first-contentful-paint')||{}).t || null;
  const lcp = c.lcp.length ? c.lcp[c.lcp.length-1] : null;
  const cls = c.cls.reduce((s,x)=>s+x.v,0);
  const tbt = c.longtasks.filter(t=> fcp && t.t>fcp).reduce((s,t)=>s+Math.max(0,t.dur-50),0);
  const evs = c.events.filter(e=>e.interaction).sort((a,b)=>b.dur-a.dur).slice(0,5);
  return {ttfb: nav.responseStart? Math.round(nav.responseStart):null, fcp: fcp?Math.round(fcp):null,
    lcp: lcp?{ms:Math.round(lcp.t), el:lcp.el, size:Math.round(lcp.size)}:null, cls: Math.round(cls*1000)/1000,
    clsSources: c.cls.slice(0,4), tbt: Math.round(tbt), interactions: evs, longTasks: c.longtasks.length};
});
console.log(JSON.stringify({url, interactions: did, ...m}));
await b.close();
