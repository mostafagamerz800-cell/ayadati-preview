import { launch } from './lib.mjs';
const EMU='http://127.0.0.1:8081/v1/projects/demo-ayadati/databases/(default)/documents';
for (let i=1;i<=27;i++){const id='p'+String(i).padStart(2,'0');
 await fetch(`${EMU}/clinics/c-pg/files?documentId=${id}`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({fields:{name:{stringValue:'مريض '+i},phone:{stringValue:'0100'+i},updatedAt:{integerValue:String(1700000000000+i*1000)}}})});}
const r = await fetch(`${EMU}/clinics/c-pg:runQuery`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'files'}],orderBy:[{field:{fieldPath:'updatedAt'},direction:'DESCENDING'},{field:{fieldPath:'__name__'},direction:'DESCENDING'}],limit:21}})});
console.log('status',r.status);
const j = await r.json();
console.log('rows', Array.isArray(j)? j.length : j, JSON.stringify(j).slice(0,300));
const b = await launch(); const p = await b.newPage();
await p.goto('http://localhost:8099/index.html?emu=1#/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,3500));
console.log(await p.evaluate(async ()=>({ has: typeof window.__pfPage, res: await window.__pfPage('clinics/c-pg/files',{limit:21,orderField:'updatedAt',orderDir:'desc'}).then(r=>({n:r.rows.length,more:r.more,first:r.rows[0]})) })));
await b.close();
