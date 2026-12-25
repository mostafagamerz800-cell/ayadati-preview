import { launch } from './lib.mjs';
const b = await launch();
for (const name of ['palette-2','palette-3']) {
  const p = await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.goto(`http://localhost:8099/trial/${name}/index.html`,{waitUntil:'domcontentloaded',timeout:60000});
  await new Promise(r=>setTimeout(r,1200));
  await p.evaluate(()=>window.scrollTo(0, Math.round(document.body.scrollHeight*0.45)));
  await new Promise(r=>setTimeout(r,600));
  await p.screenshot({path:`/downloads/trial-${name}-mid-390.png`});
  await p.close();
}
await b.close();
