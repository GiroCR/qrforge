import { buildSvg } from '../src/lib/qr.ts';
const s2 = await buildSvg({ url:'https://example.com', fg:'#ff3b5c', bg:'#ffffff', icon:'facebook', format:'svg', size:512 });
console.log('strokes:', s2.match(/stroke="[^"]*"/g));
console.log('fills:', [...s2.matchAll(/fill="([^"]*)"/g)].map(m=>m[1]));
console.log('tiene path del icono:', s2.includes('rgb(255,59,92)'));
// geometria del rect de limpieza + g
console.log('rect limpieza:', s2.match(/<rect x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*" fill="#ffffff"/));
console.log('g:', s2.match(/<g transform="[^"]*"/));
