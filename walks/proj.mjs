import { launch, DEVICES } from './lib.mjs';
const b=await launch();
for (const q of ['?v=55&demo=1','?v=55']) {
  const p=await b.newPage(); const d=DEVICES.phone;
  await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
  const hosts=new Set();
  p.on('request',r=>{const u=r.url();const m=u.match(/projects\/([a-z0-9-]+)|https:\/\/([a-z0-9-]+)\.firebaseapp\.com|https:\/\/([a-z0-9-]+)\.firestore\.googleapis\.com/);if(m)hosts.add(m[1]||m[2]||m[3]);});
  await p.goto('https://ayadatihalan.com/next/'+q+'#/patient',{waitUntil:'domcontentloaded',timeout:60000});
  await new Promise(r=>setTimeout(r,3500));
  console.log(q, JSON.stringify([...hosts]));
  await p.close();
}
await b.close();
