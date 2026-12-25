import { launch } from './lib.mjs';
const url=process.argv[2];
const b=await launch(); const p=await b.newPage();
const errs=[]; const reqs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,160));});
p.on('pageerror',e=>errs.push('pageerror: '+String(e).slice(0,160)));
p.on('request',r=>reqs.push(r.url()));
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(url,{waitUntil:'load',timeout:90000});
await new Promise(r=>setTimeout(r,2500));
const before=reqs.filter(u=>/firebase-firestore/.test(u)).length;
const land=await p.evaluate(()=>({
  notice:/نسخة تجربة على عيادة واحدة/.test(document.body.innerText),
  h1:document.querySelector('h1')?.innerText||'',
  logo:(()=>{const i=document.querySelector('img.landing-logo');return i?{w:i.getBoundingClientRect().width,complete:i.complete,src:i.currentSrc.split('/').pop()}:null;})(),
  buttons:[...document.querySelectorAll('#landing-book,#landing-register,#landing-signin')].map(b=>b.innerText.trim()),
  overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,
}));
await p.screenshot({path:'/downloads/qa-entry-landing-390.png'});
const box=await p.evaluate(()=>{const b=document.getElementById('landing-book');const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
await p.mouse.click(box.x,box.y);
await new Promise(r=>setTimeout(r,4000));
const after=await p.evaluate(()=>({hash:location.hash,text:document.body.innerText.slice(0,300),cards:document.querySelectorAll('[class*=doctor-card],article').length}));
const fsAfter=reqs.filter(u=>/firebase-firestore/.test(u)).length;
await p.screenshot({path:'/downloads/qa-entry-directory-390.png'});
console.log(JSON.stringify({land,before,after,fsAfter,errs:errs.slice(0,5)}));
await b.close();
