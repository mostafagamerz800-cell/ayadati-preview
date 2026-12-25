import { launch } from './lib.mjs';
const b = await launch();
const shots = [['hybrid','http://localhost:8099/trial/hybrid/index.html'],['current','http://localhost:8099/landing.html']];
const out=[];
for (const [name,url] of shots) {
  const p = await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await new Promise(r=>setTimeout(r,1800));
  await p.screenshot({path:`/downloads/cmp-${name}-390.png`});
  await p.evaluate(()=>window.scrollTo(0, Math.round(document.body.scrollHeight*0.45)));
  await new Promise(r=>setTimeout(r,700));
  await p.screenshot({path:`/downloads/cmp-${name}-mid-390.png`});
  const info = await p.evaluate(()=>({text:document.body.innerText.replace(/\s+/g,' ').trim().length, bg:getComputedStyle(document.body).backgroundColor, overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth, height:document.body.scrollHeight}));
  out.push({name, errs, ...info});
  await p.close();
}
console.log(JSON.stringify(out));
await b.close();
