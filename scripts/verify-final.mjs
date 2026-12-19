import { buildSvg } from '../src/lib/qr.ts';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import jsQR from 'jsqr';

async function render(opts){
  const svg = await buildSvg(opts);
  const r = new Resvg(svg, { fitTo:{mode:'width',value:1024} });
  const { data, info } = await sharp(r.render().asPng()).raw().toBuffer({ resolveWithObject: true });
  return { data, W: info.width, H: info.height, dec: jsQR(new Uint8ClampedArray(data), info.width, info.height), svg };
}

for (const [icon, fg] of [['none','#000000'],['instagram','#000000'],['facebook','#ff3b5c']]) {
  const { data, W, H, dec, svg } = await render({ url:'https://example.com/pagina', fg, bg:'#ffffff', icon, format:'svg', size:512 });
  function px(x,y){const i=(Math.round(y)*W+Math.round(x))*4;return [data[i],data[i+1],data[i+2]];}
  const border = px(W*0.5, H*0.015);
  const isWhite = border[0]>245 && border[1]>245 && border[2]>245;
  console.log(`${icon} ${fg}: escanea=${dec?'SI':'NO'} | borde-sup=${border} ${isWhite?'(blanco ✓)':'(NO blanco ✗)'}`);
}
