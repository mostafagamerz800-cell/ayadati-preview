import { launch } from './lib.mjs';
const b=await launch();
const paths=['https://ayadatihalan.com/','https://ayadatihalan.com/next/','https://ayadatihalan.com/demo/','https://ayadatihalan.com/trial/accent/'];
for(const u of paths){
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  const seen=new Set();
  p.on('request',r=>{const x=r.url();
    const m=x.match(/projects%2F([^%&/]+)|projects\/([^/&?]+)/);
    if(/firestore|identitytoolkit/.test(x)) seen.add((m?(m[1]||m[2]):'')+' | '+x.split('?')[0].slice(0,70));
  });
  await p.goto(u,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,6000));
  const cfg=await p.evaluate(()=>window.PF_ENV?{project:PF_ENV.project,db:PF_ENV.db,auth:PF_ENV.auth,demo:PF_ENV.demo}:null);
  console.log(u);
  console.log('  PF_ENV:',JSON.stringify(cfg));
  console.log('  calls:',[...seen].slice(0,3).join(' ;; ')||'none');
  await p.close();
}
await b.close();
