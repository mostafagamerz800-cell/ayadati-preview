import { launch } from './lib.mjs';
const b=await launch();
const measure = async (url, tag) => {
  const p=await b.newPage();
  await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  await p.goto(url,{waitUntil:'load',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  const m=await p.evaluate(()=>{
    const g=(sel,props)=>{const el=document.querySelector(sel); if(!el) return null; const cs=getComputedStyle(el); const r=el.getBoundingClientRect(); return {rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], ...Object.fromEntries(props.map(k=>[k,cs[k]]))};};
    return {
      body: g('body',['fontFamily','fontSize','backgroundColor']),
      main: g('.landing, main.landing',['paddingTop','paddingInline','maxWidth','marginInline','fontFamily']),
      h1: g('.landing h1, h1',['fontSize','fontWeight','lineHeight','marginTop','marginBottom','textAlign','fontFamily']),
      hero: g('.landing-hero',['paddingTop','paddingBottom','paddingInline','gap']),
      logo: g('img.landing-logo',['width','marginBottom']),
      actions: g('.landing-actions',['display','gap','flexDirection','marginTop']),
      btn: g('#landing-book',['fontSize','paddingTop','paddingBottom','paddingInline','borderRadius','backgroundColor']),
      notice: g('.pilot-app aside, aside[role=status], aside',['paddingTop','paddingInline','fontSize','backgroundColor']),
      cards: g('.landing-steps',['display','gap','gridTemplateColumns','marginTop']),
      html: {dir:document.documentElement.dir, lang:document.documentElement.lang, cls:document.documentElement.className, bodyCls:document.body.className},
    };
  });
  await p.screenshot({path:`/downloads/cmp-${tag}.png`,fullPage:true});
  await p.close();
  return m;
};
const oldM = await measure(process.argv[2],'before');
const newM = await measure(process.argv[3],'after');
console.log(JSON.stringify({oldM,newM}));
await b.close();
