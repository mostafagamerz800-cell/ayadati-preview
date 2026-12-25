import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.evaluateOnNewDocument(()=>{
  window.__trace=[];
  const t0=performance.now();
  const iv=setInterval(()=>{
    const boot=document.getElementById('clinic-boot');
    const root=document.getElementById('root');
    if(!boot||!root) return;
    const bv=!boot.hidden&&getComputedStyle(boot).display!=='none';
    const rv=!root.hidden&&root.children.length>0;
    const last=window.__trace[window.__trace.length-1];
    if(!last||last.boot!==bv||last.root!==rv){ window.__trace.push({t:Math.round(performance.now()-t0),boot:bv,root:rv}); }
    if(performance.now()-t0>4000) clearInterval(iv);
  },40);
});
await p.goto('https://ayadatihalan.com/next/?v=470',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,4500));
const trace=await p.evaluate(()=>window.__trace);
console.log('BOOT TRACE', JSON.stringify(trace));
const anim=[];
for(let i=0;i<5;i++){
  anim.push(await p.evaluate(()=>({
    on:[...document.querySelectorAll('.marketing-motion li')].map((li,k)=>li.classList.contains('is-on')?k:-1).filter(k=>k>=0),
    foot:(document.querySelector('.demo-foot-text')||{}).textContent,
    states:[...document.querySelectorAll('.demo-row')].map(r=>r.getAttribute('data-state'))
  })));
  await new Promise(r=>setTimeout(r,1400));
}
console.log('ANIM', JSON.stringify(anim));
await b.close();
