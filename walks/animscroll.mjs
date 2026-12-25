import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=480']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:120000});
  await new Promise(r=>setTimeout(r,5000));
  await p.evaluate(()=>{
    const d=document.querySelector('[data-demo]');
    if(d) d.scrollIntoView({block:'center'});
  });
  await new Promise(r=>setTimeout(r,1500));
  const out=[];
  for(let i=0;i<5;i++){
    out.push(await p.evaluate(()=>{
      const on=[...document.querySelectorAll('.motion-steps li')].map((li,k)=>li.classList.contains('is-on')?k:-1).filter(k=>k>=0);
      const rows=[...document.querySelectorAll('.demo-row')].map(r=>r.getAttribute('data-state'));
      const foot=(document.querySelector('.demo-foot-text')||{}).textContent;
      return {on, rows, foot:(foot||'').slice(0,28)};
    }));
    await new Promise(r=>setTimeout(r,1400));
  }
  console.log(tag, JSON.stringify(out));
  await p.close();
}
await b.close();
