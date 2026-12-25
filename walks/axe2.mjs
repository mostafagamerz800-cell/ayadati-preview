import { launch } from './lib.mjs';
import fs from 'node:fs';
const axeSrc=fs.readFileSync(process.env.AXE,'utf8');
const b=await launch(); const p=await b.newPage();
for (const url of process.argv.slice(2)) {
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await new Promise(r=>setTimeout(r,1800));
  await p.evaluate(axeSrc);
  const r=await p.evaluate(async()=>await window.axe.run(document,{runOnly:['wcag2a','wcag2aa']}));
  console.log(url, 'violations', r.violations.length, JSON.stringify(r.violations.map(v=>v.id+':'+v.nodes.length)));
}
await b.close();
