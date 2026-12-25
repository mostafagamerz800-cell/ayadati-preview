import { launch } from './lib.mjs';
import fs from 'node:fs';
const target = process.argv[2];
const out = process.argv[3];
const b = await launch();
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
const seen=new Map();
p.on('response',async r=>{
  const u=r.url();
  if(!/^https?:\/\/ayadatihalan\.com/.test(u)) return;
  const h=r.headers()||{};
  const type=(h['content-type']||'').split(';')[0];
  if(seen.has(u)) return;
  seen.set(u,{url:u,type,status:r.status(),cl:h['content-length']||null});
});
await p.goto(target,{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,4000));
// scroll to trigger lazy images
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
await new Promise(r=>setTimeout(r,2500));
const rows=[...seen.values()];
fs.writeFileSync(out, JSON.stringify(rows,null,1));
console.log('resources',rows.length);
await b.close();
