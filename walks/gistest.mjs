import { launch, DEVICES } from './lib.mjs';
const b=await launch(); const p=await b.newPage(); const d=DEVICES.phone;
await p.setViewport({width:d.width,height:d.height,deviceScaleFactor:d.dpr,isMobile:d.isMobile,hasTouch:d.hasTouch});
const reqs=[]; const errs=[];
p.on('request',r=>{const u=r.url(); if(/gsi\/client|accounts\.google/.test(u)) reqs.push(u.slice(0,120));});
p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,120));});
await p.goto('https://ayadatihalan.com/trial/gis/?v=1&demo=1#/patient',{waitUntil:'networkidle2',timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,5000));
const info=await p.evaluate(()=>({
  gisSlot: !!document.querySelector('.auth-google-gis'),
  slotHtml: (document.querySelector('.auth-google-gis')?.innerHTML || '').slice(0,160),
  iframes: document.querySelectorAll('.auth-google-gis iframe').length,
  oldButton: !!document.querySelector('.auth-google'),
  alert: document.querySelector('.auth-alert')?.textContent?.trim().slice(0,120) || null,
  hasGoogleApi: !!(window.google && window.google.accounts && window.google.accounts.id),
}));
console.log('INFO', JSON.stringify(info));
console.log('REQS', JSON.stringify(reqs.slice(0,5)));
console.log('ERRS', JSON.stringify(errs.slice(0,5)));
await p.screenshot({path:'/downloads/gis-trial-390.png'});
await b.close();
