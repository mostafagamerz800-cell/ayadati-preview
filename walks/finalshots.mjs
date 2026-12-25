import { launch } from './lib.mjs';
const b=await launch();
const shot=async(url,path,full)=>{
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,6000));
  await p.screenshot({path,fullPage:full});
  await p.close();
};
await shot('https://ayadatihalan.com/next/?v=475','/downloads/final-landing-475.png',true);
await shot('https://ayadatihalan.com/next/#/directory','/downloads/final-directory-475.png',true);
await b.close();
console.log('ok');
