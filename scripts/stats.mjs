import { buildSvg } from '../src/lib/qr.ts';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
async function stats(fg){
  const svg = buildSvg({ url: 'https://example.com/pagina', fg, bg: '#ffffff', icon: 'none', format: 'svg', size: 512 });
  const r = new Resvg(svg, { fitTo:{mode:'width',value:800} });
  const { data, info } = await sharp(r.render().asPng()).raw().toBuffer({ resolveWithObject: true });
  let white=0, colored=0, other=0;
  for(let i=0;i<data.length;i+=4){const R=data[i],G=data[i+1],B=data[i+2];
    if(R>245&&G>245&&B>245) white++;
    else if(R<130) colored++;
    else other++;
  }
  return {white, colored, other};
}
console.log('oscuro #0b1026:', await stats('#0b1026'));
console.log('rojo #ff3b5c:', await stats('#ff3b5c'));
