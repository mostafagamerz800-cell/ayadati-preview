import { launch } from './lib.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8099/trial/hybrid2/index.html',{waitUntil:'domcontentloaded',timeout:60000});
await new Promise(r=>setTimeout(r,1500));
const res = await p.evaluate(()=>{
  const L=(c)=>{const m=c.match(/[\d.]+/g).map(Number);const f=(v)=>v/255<=0.03928?v/255/12.92:Math.pow((v/255+0.055)/1.055,2.4);return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2]);};
  const ratio=(a,b)=>{const l1=L(a),l2=L(b);return Math.round(((Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05))*10)/10;};
  const cta=document.querySelector('.marketing-cta'); const cs=getComputedStyle(cta);
  const layers=[];
  document.querySelectorAll('*').forEach((el)=>{const c=getComputedStyle(el); const bi=c.backgroundImage; if(bi&&bi!=='none'){layers.push({cls:(el.className||'').toString().split(' ')[0]||el.tagName, kind: bi.includes('url(')?'image':'gradient', detail: bi.slice(0,80)});} });
  const imgs=[...document.images].map(i=>({src:i.src.startsWith('data:')?'data-uri '+Math.round(i.src.length/1024)+'KB':i.src.split('/').pop(), w:Math.round(i.getBoundingClientRect().width)}));
  const heroAfter=getComputedStyle(document.querySelector('.marketing-hero'),'::after');
  return {cta:{color:cs.color,bg:cs.backgroundColor,ratio:ratio(cs.color,cs.backgroundColor)}, layers: layers.slice(0,14), layerCount: layers.length, imgs, ring: heroAfter.display+' '+heroAfter.content};
});
await p.screenshot({path:'/downloads/hybrid2-390.png'});
console.log(JSON.stringify(res,null,1));
await b.close();
