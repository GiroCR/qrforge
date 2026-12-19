// Verify generated QRs are scannable: fetch each combo from the running server, decode with jsQR.
// Usage: node scripts/verify-scan.mjs   (run `npm start` first, then point BASE at it)
import sharp from "sharp";
import jsQR from "jsqr";

const BASE = process.env.QR_BASE || "http://localhost:3000";
const url = "https://example.com/pagina-de-prueba";
const enc = encodeURIComponent(url);

const cases = [
  { name: "png none", q: `url=${enc}&format=png&size=1024&fg=000000&bg=ffffff` },
  { name: "png instagram", q: `url=${enc}&format=png&size=1024&fg=000000&bg=ffffff&icon=instagram` },
  { name: "png facebook", q: `url=${enc}&format=png&size=1024&fg=000000&bg=ffffff&icon=facebook` },
  { name: "png instagram color", q: `url=${enc}&format=png&size=1024&fg=dc2626&bg=ffffff&icon=instagram` },
  { name: "png facebook dark-bg", q: `url=${enc}&format=png&size=1024&fg=ffffff&bg=000000&icon=facebook` },
];

for (const c of cases) {
  try {
    const res = await fetch(`${BASE}/api/qr?${c.q}`);
    if (!res.ok) { console.log(`❌ ${c.name}: HTTP ${res.status}`); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
    const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height);
    const ok = decoded && decoded.data === url;
    console.log(`${ok ? "✅" : "❌"} ${c.name.padEnd(22)} ${ok ? decoded.data : decoded ? "MISMATCH: " + decoded.data : "NO ESCANEADO"}`);
  } catch (e) {
    console.log(`❌ ${c.name}: error ${e.message}`);
  }
}