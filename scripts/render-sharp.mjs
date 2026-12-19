import sharp from 'sharp';
import fs from 'fs';
const svg = fs.readFileSync('/tmp/qr-ig-oscuro.svg','utf8');
// render con sharp (librsvg)
const png = await sharp(Buffer.from(svg), { density: 300 }).png().toBuffer();
const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
const W=info.width,H=info.height;
function px(x,y){const i=(Math.round(y)*W+Math.round(x))*4;return [data[i],data[i+1],data[i+2]];}
console.log('dim', W, 'x', H);
// muestrear esquinas bien adentro del fondo blanco (entre modulos no hay, esquinas reales)
// en un QR los 4 bordes exteriores (zona quietud) son blancos
[['borde-sup',0.5,0.01],['borde-izq',0.01,0.5],['borde-der',0.99,0.5],['esquina',0.005,0.005]].forEach(([n,x,y])=>{
  console.log(n, px(x,y));
});
