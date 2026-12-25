import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/#/directory'],['next','https://ayadatihalan.com/next/#/directory']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:120000});
  await new Promise(r=>setTimeout(r,8000));
  const info=await p.evaluate(()=>({h1:(document.querySelector('h1')||{}).textContent, hash:location.hash, txt:document.body.innerText.replace(/\s+/g,' ').slice(0,120)}));
  console.log(tag, JSON.stringify(info));
  await p.screenshot({path:`/downloads/same-${tag}-directory.png`,fullPage:true});
  await p.close();
}
await b.close();
