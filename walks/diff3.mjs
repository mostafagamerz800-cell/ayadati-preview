import fs from 'fs';
import {PNG} from 'pngjs';
for (const [a,b,label] of [
  ['/downloads/same-root-landing.png','/downloads/same-next-landing.png','landing'],
  ['/downloads/same-root-directory.png','/downloads/same-next-directory.png','directory'],
]) {
  const A=PNG.sync.read(fs.readFileSync(a)), B=PNG.sync.read(fs.readFileSync(b));
  if(A.width!==B.width||A.height!==B.height){ console.log(label,'SIZE DIFF',A.width+'x'+A.height,'vs',B.width+'x'+B.height); continue; }
  let diff=0;
  for(let i=0;i<A.data.length;i+=4){
    if(Math.abs(A.data[i]-B.data[i])>10||Math.abs(A.data[i+1]-B.data[i+1])>10||Math.abs(A.data[i+2]-B.data[i+2])>10) diff++;
  }
  const total=A.width*A.height;
  console.log(label,'match',((1-diff/total)*100).toFixed(2)+'%','pixels',diff,'size',A.width+'x'+A.height);
}
