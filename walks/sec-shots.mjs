import { launch } from './lib.mjs';
const b=await launch();
const shot=async(url,tag,offsets)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4500));
  for(const [i,y] of offsets.entries()){
    await p.evaluate((yy)=>window.scrollTo(0,yy),y);
    await new Promise(r=>setTimeout(r,500));
    await p.screenshot({path:`/downloads/sec-${tag}-${i}.png`});
  }
  await p.close();
};
await shot('https://ayadatihalan.com/', 'root', [0,900,2000,3300]);
await shot('https://ayadatihalan.com/next-preview/?v=2', 'prev', [0,900,2000,3300]);
console.log('done');
await b.close();
