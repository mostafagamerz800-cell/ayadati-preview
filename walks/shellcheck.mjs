import { launch } from './lib.mjs';
const b=await launch();
const run=async(url,label)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await p.evaluateOnNewDocument(()=>{
    window.__t=[]; const t0=performance.now();
    const iv=setInterval(()=>{
      const boot=document.getElementById('clinic-boot'); const root=document.getElementById('root');
      if(!boot||!root) return;
      const bv=!boot.hidden&&getComputedStyle(boot).display!=='none'&&getComputedStyle(boot).visibility!=='hidden';
      const rv=!root.hidden&&root.children.length>0;
      const last=window.__t[window.__t.length-1];
      if(!last||last.boot!==bv||last.root!==rv) window.__t.push({t:Math.round(performance.now()-t0),boot:bv,root:rv});
      if(performance.now()-t0>4000) clearInterval(iv);
    },25);
  });
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4500));
  const t=await p.evaluate(()=>window.__t);
  console.log(label, JSON.stringify(t));
  await p.close();
  return t;
};
const t=await run('https://ayadatihalan.com/next/?v=476','FAST');
// slow 3G
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const cdp=await p.target().createCDPSession();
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
await p.goto('https://ayadatihalan.com/next/?v=476',{waitUntil:'load',timeout:120000});
await new Promise(r=>setTimeout(r,9000));
console.log('SLOW', JSON.stringify(await p.evaluate(()=>window.__t.slice(0,8))));
await b.close();
