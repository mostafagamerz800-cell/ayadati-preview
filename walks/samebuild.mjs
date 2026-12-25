import { launch } from './lib.mjs';
const b=await launch();
const grab=async(url,tag)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await p.goto(url,{waitUntil:'load',timeout:120000});
  await new Promise(r=>setTimeout(r,7000));
  const anim=[];
  for(let i=0;i<4;i++){
    anim.push(await p.evaluate(()=>{
      const on=[...document.querySelectorAll('.marketing-motion li, .motion-steps li')].map((li,k)=>li.classList.contains('is-on')?k:-1).filter(k=>k>=0);
      const rows=[...document.querySelectorAll('.demo-row')].map(r=>r.getAttribute('data-state'));
      return {on, rows};
    }));
    await new Promise(r=>setTimeout(r,1300));
  }
  await p.screenshot({path:`/downloads/same-${tag}-landing.png`,fullPage:true});
  const h1=await p.evaluate(()=>(document.querySelector('h1')||{}).textContent);
  await p.close();
  return {anim,h1};
};
const r=await grab('https://ayadatihalan.com/','root');
const n=await grab('https://ayadatihalan.com/next/?v=479','next');
console.log('ROOT', JSON.stringify(r));
console.log('NEXT', JSON.stringify(n));
await b.close();
