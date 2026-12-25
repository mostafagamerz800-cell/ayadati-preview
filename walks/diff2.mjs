import fs from 'fs';
import {PNG} from 'pngjs';
import pixelmatch from 'pixelmatch';
for (const [a,b,label] of [
  ['/downloads/same-root-landing.png','/downloads/same-next-landing.png','landing'],
  ['/downloads/same-root-directory.png','/downloads/same-next-directory.png','directory'],
]) {
  const A=PNG.sync.read(fs.readFileSync(a)), B=PNG.sync.read(fs.readFileSync(b));
  if(A.width!==B.width||A.height!==B.height){ console.log(label,'SIZE DIFF',A.width+'x'+A.height,'vs',B.width+'x'+B.height); continue; }
  const d=pixelmatch(A.data,B.data,null,{threshold:0.1,width:A.width,height:A.height});
  console.log(label,'match',((1-d/(A.width*A.height))*100).toFixed(2)+'%','pixels',d,'size',A.width+'x'+A.height);
}
