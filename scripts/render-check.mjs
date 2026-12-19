import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import fs from 'fs';
const svg = fs.readFileSync('/tmp/qr-ig-oscuro.svg','utf8');
// render igual que el navegador
const r = new Resvg(svg, { fitTo:{mode:'width',value:900} });
const png = r.render().asPng();
const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
const W=info.width,H=info.height;
function px(x,y){const i=(Math.round(y)*W+Math.round(x))*4;return [data[i],data[i+1],data[i+2]];}
console.log('dim', W, 'x', H);
// muestrear: esquinas (fondo debe ser blanco), centro icono, y un modulo
[['esq-sup-izq',0.02,0.02],['esq-sup-der',0.98,0.02],['centro',0.5,0.5],['modulo(centro arriba)',0.5,0.1]].forEach(([n,x,y])=>{
  console.log(n, px(x,y));
});
// guardar render para comparar con lo que envie
await sharp(png).png().toFile('/tmp/render-actual.png');
console.log('guardado render-actual.png');
