import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=469']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,3000));
  const snaps=[];
  for(let i=0;i<5;i++){
    const s=await p.evaluate(()=>{
      const on=[...document.querySelectorAll('.marketing-motion li')].map((li,idx)=>li.classList.contains('is-on')?idx:-1).filter(x=>x>=0);
      const q=[...document.querySelectorAll('.marketing-queue [class*=row], .queue-demo li')].map(e=>e.textContent.trim().replace(/\s+/g,' ').slice(0,26));
      return {on, q:q.slice(0,5)};
    });
    snaps.push(s);
    await new Promise(r=>setTimeout(r,2000));
  }
  console.log(tag, JSON.stringify(snaps));
  await p.close();
}
await b.close();
