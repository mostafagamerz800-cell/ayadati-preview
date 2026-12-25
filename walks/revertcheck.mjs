import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.goto('https://ayadatihalan.com/next/?v=472',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
const head=await p.evaluate(()=>({h1:(document.querySelector('h1')||{}).textContent, boot:!!document.querySelector('#clinic-boot'), bootHidden:(document.getElementById('clinic-boot')||{}).hidden}));
console.log('PAGE', JSON.stringify(head));
await p.screenshot({path:'/downloads/revert-landing-472.png',fullPage:true});
// watch the queue area for changes
const snaps=[];
for(let i=0;i<5;i++){
  snaps.push(await p.evaluate(()=>{
    const demo=document.querySelector('[data-demo], .queue-demo, .demo-rows');
    return demo?demo.innerHTML.replace(/\s+/g,' ').slice(0,120):'NO-DEMO';
  }));
  await new Promise(r=>setTimeout(r,1500));
}
console.log('QUEUE', JSON.stringify(snaps.map(s=>s.slice(0,60))));
await p.goto('https://ayadatihalan.com/next/?v=472#/directory',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,5000));
await p.screenshot({path:'/downloads/revert-directory-472.png',fullPage:false});
const dir=await p.evaluate(()=>({h1:(document.querySelector('h1')||{}).textContent, cards:document.querySelectorAll('[class*=card],[class*=doctor]').length}));
console.log('DIR', JSON.stringify(dir));
await b.close();
