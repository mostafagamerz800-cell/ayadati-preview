import { launch } from './lib.mjs';
const b=await launch();
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true});
await p.goto('https://ayadatihalan.com/next/#/directory',{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,6000));
const d=await p.evaluate(()=>{
  const t=document.body.innerText;
  const m=t.match(/[^\n]*شارع[^\n]*/);
  const line=m?m[0]:'';
  return {line, codes:[...line].slice(0,6).map(c=>c.charCodeAt(0)), arabicIndic:/[\u0660-\u0669]/.test(t), latin:/\d/.test(t)};
});
console.log(JSON.stringify(d));
await b.close();
