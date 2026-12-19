import QRCode from "qrcode";
import sharp from "sharp";

export type IconKind = "none" | "instagram" | "facebook";
export type Format = "png" | "svg";

export interface QrOptions {
  url: string;
  fg: string; // dark color (modules)
  bg: string; // background color
  icon: IconKind;
  format: Format;
  size: number; // output px for PNG
}

/** Official brand glyphs (single-color, drawn to fit a ~40% of module box). */
const ICONS: Record<Exclude<IconKind, "none">, string> = {
  instagram: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%23000" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>`,
  facebook: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%23000" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`,
};

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function svgIcon(name: Exclude<IconKind, "none">, color: string): string {
  const [r, g, b] = hexToRgb(color);
  const tint = `rgb(${r},${g},${b})`;
  // Return only the inner <path> (NOT a nested <svg viewBox> — an SVG element with its
  // own viewBox creates a fresh coordinate system that breaks the parent <g transform>,
  // mis-positioning and mis-scaling the glyph). Fill with the chosen tint.
  const m = ICONS[name].match(/<path[^>]*d="[^"]*"\/>/);
  if (!m) return "";
  return m[0].replace(/%23000/g, tint);
}

/** Build a full SVG document (with optional centered logo + white quiet zone around it). */
export function buildSvg(opts: QrOptions): string {
  const qr = QRCode.create(opts.url, { errorCorrectionLevel: "H" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const cell = 10; // px per module
  const dim = size * cell;
  const hasIcon = opts.icon !== "none";

  // Logo box in modules — a centered square of ~22% of the QR, cleared to background.
  const iconMod = Math.max(3, Math.round(size * 0.22));
  const startMod = Math.floor((size - iconMod) / 2);
  const endMod = startMod + iconMod;
  const logoPx = iconMod * cell;

  let body = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (hasIcon && x >= startMod && x < endMod && y >= startMod && y < endMod) continue; // cleared
      const on = data[y * size + x];
      if (on) {
        body += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${opts.fg}"/>`;
      }
    }
  }

  let iconSvg = "";
  if (hasIcon) {
    const iconLeft = startMod * cell;
    const iconTop = startMod * cell;
    // White backing so the glyph stays legible even on dark QRs.
    iconSvg = `<rect x="${iconLeft}" y="${iconTop}" width="${logoPx}" height="${logoPx}" rx="${logoPx * 0.2}" fill="${opts.bg}"/>`;
    // Glyph is a <path> drawn in a 0..24 coordinate space. Scale it so it fills ~64%
    // of the logo box, then center it. IMPORTANT: apply translate FIRST and scale SECOND
    // in the attribute order isn't what matters — the transform maps the 0..24 space to
    // (iconLeft + inset)..(iconLeft + inset + 24*S), which centers the glyph.
    const inset = logoPx * 0.18;
    const S = (logoPx * 0.64) / 24;
    iconSvg += `<g transform="translate(${iconLeft + inset} ${iconTop + inset}) scale(${S})">${svgIcon(opts.icon as Exclude<IconKind, "none">, opts.fg)}</g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="${opts.bg}"/>${body}${iconSvg}</svg>`;
}

/**
 * Build a PNG Buffer. Without an icon we use qrcode's native renderer (fast).
 * With an icon we rasterize the base QR with qrcode, then composite the centered
 * logo (with a white backing plate) on top via sharp — reliable on Linux App Service.
 */
export async function buildPng(opts: QrOptions): Promise<Buffer> {
  const px = opts.size;
  const qrBuf = await QRCode.toBuffer(opts.url, {
    errorCorrectionLevel: "H",
    width: px,
    margin: 1,
    color: { dark: opts.fg, light: opts.bg },
    type: "png",
  });
  if (opts.icon === "none") return qrBuf;

  const [r, g, b] = hexToRgb(opts.fg);
  const logoPx = Math.round(px * 0.2); // 20% of output
  const pad = Math.round(logoPx * 0.08);
  const total = logoPx + pad * 2;
  const left = Math.round((px - total) / 2);
  const top = Math.round((px - total) / 2);

  // Backing plate (opaque background so the glyph reads on any QR).
  const plate = await sharp({
    create: {
      width: total,
      height: total,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .png()
    .toBuffer();

  // Icon glyph, recolored to the QR foreground color.
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${logoPx}" height="${logoPx}" viewBox="0 0 24 24">${svgIcon(opts.icon as Exclude<IconKind, "none">, opts.fg)}</svg>`;
  const glyph = await sharp(Buffer.from(iconSvg)).png().toBuffer();

  return sharp(qrBuf)
    .composite([
      { input: plate, left, top },
      { input: glyph, left: left + pad, top: top + pad },
    ])
    .png()
    .toBuffer();
}