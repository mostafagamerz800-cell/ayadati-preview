import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
const t0=Date.now();
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const info=await p.evaluate(()=>{
  const r=document.querySelector('#pf-site-reviews');
  const rows=document.querySelectorAll('#pf-site-reviews .pf-rev-row, #pf-site-reviews [data-rev]');
  return {revText:(r?r.innerText:'').slice(0,300), rowCount:rows.length, notice:!!document.querySelector('#pilot-notice,.pilot-notice'),
    h:document.body.scrollHeight};
});
await p.screenshot({path:'/downloads/next-full-437.png',fullPage:true});
console.log(JSON.stringify({...info,ms:Date.now()-t0}));
await b.close();
