import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await p.target().createCDPSession();
await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:400*1024/8,uploadThroughput:400*1024/8});
await p.evaluateOnNewDocument(()=>{
  window.__t=[]; const t0=performance.now();
  const iv=setInterval(()=>{
    const boot=document.getElementById('clinic-boot'); const root=document.getElementById('root');
    if(!boot||!root) return;
    const bv=!boot.hidden&&getComputedStyle(boot).display!=='none';
    const rv=!root.hidden&&root.children.length>0;
    const last=window.__t[window.__t.length-1];
    if(!last||last.boot!==bv||last.root!==rv) window.__t.push({t:Math.round(performance.now()-t0),boot:bv,root:rv});
  },25);
});
await p.goto('https://ayadatihalan.com/next/?v=475',{waitUntil:'load',timeout:120000});
await new Promise(r=>setTimeout(r,12000));
console.log('SLOW-COLD', JSON.stringify(await p.evaluate(()=>window.__t.slice(0,8))));
await p.screenshot({path:'/downloads/slow-shell.png'});
await b.close();
