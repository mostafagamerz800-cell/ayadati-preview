import { launch } from './lib.mjs';
const b=await launch();
for (const [tag,url] of [['root','https://ayadatihalan.com/'],['next','https://ayadatihalan.com/next/?v=478']]) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
  const urls=new Set();
  p.on('request',r=>{const u=r.url(); if(/firestore|identitytoolkit|firebaseio/.test(u)) urls.add(u.slice(0,120));});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,6000));
  console.log(tag, JSON.stringify([...urls].slice(0,4)));
  await p.close();
}
await b.close();
