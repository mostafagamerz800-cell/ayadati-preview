import { launch } from './lib.mjs';
const b=await launch(); const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
let total=0; const rows=[];
p.on('response', async (r)=>{
  try{ const h=r.headers(); const len=Number(h['content-length']||0); total+=len; rows.push([r.url().split('/').pop().slice(0,40), len, h['content-encoding']||'']); }catch{}
});
await p.goto(process.argv[2],{waitUntil:'networkidle2',timeout:90000});
await new Promise(r=>setTimeout(r,3000));
const perf=await p.evaluate(()=>{
  const res=performance.getEntriesByType('resource');
  return {count:res.length, transfer:Math.round(res.reduce((a,r)=>a+(r.transferSize||0),0))};
});
console.log(JSON.stringify({perf, total, rows:rows.filter(r=>r[1]>2000).slice(0,12)}));
await b.close();
