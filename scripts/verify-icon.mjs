import { buildSvg } from '../src/lib/qr.ts';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import jsQR from 'jsqr';

async function render(icon){
  const svg = buildSvg({ url: 'https://example.com/pagina', fg: '#0b1026', bg: '#ffffff', icon, format: 'svg', size: 512 });
  const r = new Resvg(svg, { fitTo:{mode:'width',value:1024} });
  const png = r.render().asPng();
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const dec = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  return { data, W: info.width, H: info.height, dec };
}

for (const icon of ['instagram','facebook']) {
  const { data, W, H, dec } = await render(icon);
  console.log(`\n=== ${icon} — escanea: ${dec ? dec.data : 'NO'} ===`);
  function px(x,y){const i=(Math.round(y)*W+Math.round(x))*4;return [data[i],data[i+1],data[i+2]];}
  // zoom centro 38%-62%
  let s='';
  for(let gy=0;gy<22;gy++){let row='';for(let gx=0;gx<22;gx++){const x=W*0.38+(W*0.24)*(gx/21),y=H*0.38+(H*0.24)*(gy/21);const c=px(x,y);const dark=c[0]<128;row+=dark?'#':'.';}s+=row+'\n';}
  console.log(s);
}
