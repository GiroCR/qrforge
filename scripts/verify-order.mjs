import { buildSvg } from '../src/lib/qr.ts';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import jsQR from 'jsqr';
for (const [icon, fg] of [['none','#000000'],['instagram','#000000'],['facebook','#ff3b5c']]) {
  const svg = await buildSvg({ url:'https://example.com/pagina', fg, bg:'#ffffff', icon, format:'svg', size:512 });
  const r = new Resvg(svg, { fitTo:{mode:'width',value:1024} });
  const { data, info } = await sharp(r.render().asPng()).raw().toBuffer({ resolveWithObject: true });
  const dec = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  const i = (Math.round(info.height*0.5)*info.width + Math.round(info.width*0.5))*4;
  console.log(`${icon} ${fg}: escanea=${dec?'SI':'NO'} | centro=${[data[i],data[i+1],data[i+2]]}`);
}
