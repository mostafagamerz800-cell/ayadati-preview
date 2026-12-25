import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
await p.goto('https://ayadatihalan.com/next/?v=66&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,2500));
const diag=await p.evaluate(()=>{
  const tab=[...document.querySelectorAll('.auth-mode button')].find(b=>/New account|حساب جديد/.test(b.textContent));
  tab.scrollIntoView({block:'center'});
  const r=tab.getBoundingClientRect();
  const x=r.x+r.width/2, y=r.y+r.height/2;
  const top=document.elementFromPoint(x,y);
  const chain=[]; let el=top; while(el&&chain.length<6){chain.push(el.id?('#'+el.id):(el.className?('.'+String(el.className).split(' ')[0]):el.tagName));el=el.parentElement;}
  const boot=document.getElementById('clinic-boot');
  const bootStyle=boot?{display:getComputedStyle(boot).display,hidden:boot.hidden,z:getComputedStyle(boot).zIndex,pos:getComputedStyle(boot).position,pe:getComputedStyle(boot).pointerEvents}:null;
  const shell=document.querySelector('.sh-hero')||document.querySelector('[class^=sh-]');
  return {rect:{x,y,w:r.width,h:r.height}, inViewport:y>0&&y<window.innerHeight, topEl:chain, bootStyle,
    shellParent: shell? (shell.closest('div,section')?.className||'').slice(0,60):null,
    viewportH:window.innerHeight, scrollY:window.scrollY};
});
console.log(JSON.stringify(diag));
await b.close();
