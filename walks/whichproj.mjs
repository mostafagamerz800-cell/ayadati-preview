import { launch, DEVICES } from './lib.mjs';
const b=await launch();
const targets=[['/','https://ayadatihalan.com/?v=97'],['/next/','https://ayadatihalan.com/next/?v=97&demo=1#/patient'],['/demo/','https://ayadatihalan.com/demo/?v=97']];
for(const [label,url] of targets){
  const p=await b.newPage(); const d=DEVICES.phone;
  await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
  const keys=new Set(), dbs=new Set(), hosts=new Set();
  p.on('request',r=>{const u=r.url();
    const k=u.match(/[?&]key=([A-Za-z0-9_-]+)/); if(k) keys.add(k[1]);
    const db=u.match(/database=projects%2F([a-z0-9-]+)%2Fdatabases%2F([^&%]+)/i) || u.match(/database=projects\/([a-z0-9-]+)\/databases\/([^&]+)/i);
    if(db) dbs.add(db[1]+' / '+decodeURIComponent(db[2]));
    try{hosts.add(new URL(u).host)}catch{}});
  await p.goto(url,{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
  await new Promise(r=>setTimeout(r,2500));
  // touch the page so the lazy auth/Firestore code loads
  await p.evaluate(()=>{window.dispatchEvent(new Event('pointerdown'));document.body.click();});
  await new Promise(r=>setTimeout(r,5000));
  const env=await p.evaluate(()=>window.PF_ENV?{project:window.PF_ENV.project,db:window.PF_ENV.db,demo:window.PF_ENV.demo}:null);
  console.log(JSON.stringify({label, url, PF_ENV:env, keys:[...keys], dbs:[...dbs], hosts:[...hosts].filter(h=>/google|firebase/.test(h))}));
  await p.close();
}
await b.close();
