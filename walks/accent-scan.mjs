import { launch } from './lib.mjs';
const b=await launch();
for (const url of ['https://ayadatihalan.com/trial/accent/?v=1&demo=1','https://ayadatihalan.com/trial/accent2/?v=1&demo=1']) {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,4000));
  const d=await p.evaluate(()=>{
    const cs=getComputedStyle(document.documentElement);
    const vars={};
    for(const sheet of document.styleSheets){ try{ for(const r of sheet.cssRules){ if(r.cssText && r.cssText.includes('--')){ const m=r.cssText.match(/--[a-z0-9-]+:\s*[^;}]+/gi); if(m) m.forEach(x=>{const [k,v]=x.split(':'); if(/turq|teal|accent|cyan|aqua/i.test(k)) vars[k.trim()]=v.trim();}); } } }catch{} }
    const counts={};
    document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e); [s.color,s.backgroundColor,s.borderTopColor,s.fill,s.stroke].forEach(c=>{ if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='rgb(0, 0, 0)') counts[c]=(counts[c]||0)+1; });});
    const top=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,14);
    return {vars, top, bodyBg:getComputedStyle(document.body).backgroundColor};
  });
  console.log(url.split('/trial/')[1].split('?')[0], JSON.stringify(d).slice(0,700));
  await p.screenshot({path:`/downloads/accent-${url.includes('accent2')?'2':'1'}.png`,fullPage:true});
  await p.close();
}
await b.close();
