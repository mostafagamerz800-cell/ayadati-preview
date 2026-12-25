import { launch } from './lib.mjs';
const url=process.argv[2];
const b=await launch();
for (const [w,h,name] of [[390,844,'f390'],[1280,900,'f1280']]) {
  const p=await b.newPage();
  await p.setViewport({width:w,height:h,deviceScaleFactor:1});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  const info=await p.evaluate(()=>({h:document.body.scrollHeight, txt:document.body.innerText.slice(0,180).replace(/\n+/g,' | ')}));
  await p.screenshot({path:`/downloads/qa-report-${name}.png`,fullPage:true});
  console.log(name, JSON.stringify(info).slice(0,240));
  await p.close();
}
await b.close();
