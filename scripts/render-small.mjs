import sharp from 'sharp';
import fs from 'fs';
// Simular el preview pequeño del celular: render SVG a 280px (tamaño del preview)
const svg = fs.readFileSync('/tmp/qr-ig-oscuro.svg','utf8');
const png = await sharp(Buffer.from(svg), { density: 100 }).resize(280,280).png().toBuffer();
const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
const W=info.width,H=info.height;
function px(x,y){const i=(Math.round(y)*W+Math.round(x))*4;return [data[i],data[i+1],data[i+2]];}
console.log('preview 280px:', W, 'x', H);
// un modulo oscuro del QR y una zona blanca
[['borde-sup (quietud, blanco)',0.5,0.02],['borde-izq (quietud, blanco)',0.02,0.5],['centro-icono',0.5,0.5],['zona-modulo',0.5,0.15]].forEach(([n,x,y])=>{
  console.log(n, px(x,y));
});
