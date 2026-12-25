import { launch } from './lib.mjs';
const b = await launch();
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8099/trial/hybrid/index.html',{waitUntil:'domcontentloaded',timeout:60000});
await new Promise(r=>setTimeout(r,1500));
const res = await p.evaluate(() => {
  const L = (c) => { const m = c.match(/[\d.]+/g).map(Number); const a = m.length > 3 ? m[3] : 1; const f = (v) => v/255 <= 0.03928 ? v/255/12.92 : Math.pow((v/255+0.055)/1.055,2.4); return { l: 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2]), a }; };
  const bgOf = (el) => { let n = el; while (n) { const cs = getComputedStyle(n); const c = cs.backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; n = n.parentElement; } return 'rgb(255,255,255)'; };
  const ratio = (el) => { const cs = getComputedStyle(el); const fg = L(cs.color), bg = L(bgOf(el)); const r = (Math.max(fg.l,bg.l)+0.05)/(Math.min(fg.l,bg.l)+0.05); return { text: (el.innerText||'').trim().slice(0,22), color: cs.color, bg: bgOf(el), ratio: Math.round(r*10)/10 }; };
  const pick = (sel) => { const el = document.querySelector(sel); return el ? ratio(el) : null; };
  return {
    h1: pick('.marketing-hero h1'),
    intro: pick('.marketing-intro'),
    price: pick('.marketing-price'),
    cta: pick('.marketing-cta'),
    kicker: pick('.marketing-kicker'),
    cardTitle: pick('.marketing-identity b'),
    cardBody: pick('.marketing-identity p'),
    h2: pick('h2'),
    afterDecoration: getComputedStyle(document.querySelector('.marketing-hero'),'::after').display,
  };
});
await p.screenshot({path:'/downloads/cmp-hybrid-390.png'});
await p.evaluate(()=>window.scrollTo(0, Math.round(document.body.scrollHeight*0.45)));
await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/downloads/cmp-hybrid-mid-390.png'});
console.log(JSON.stringify(res,null,1));
await b.close();
