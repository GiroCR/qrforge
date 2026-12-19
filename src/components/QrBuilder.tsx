"use client";

import { useEffect, useMemo, useState } from "react";

type IconKind = "none" | "instagram" | "facebook";
type Format = "png" | "svg";

const COLORS = ["#0b1026", "#14c4a4", "#6d6aff", "#ff3b5c", "#ff4d9d", "#ffb020", "#2563eb", "#16a34a"];

function isValidUrl(v: string): boolean {
  try {
    const u = new URL(v.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function cn(...xs: (string | false | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function QrBuilder() {
  const [url, setUrl] = useState("");
  const [fg, setFg] = useState("#0b1026");
  const [format, setFormat] = useState<Format>("png");
  const [icon, setIcon] = useState<IconKind>("none");
  const [size, setSize] = useState(1024);
  const [debouncedPreviewUrl, setDebouncedPreviewUrl] = useState<string | null>(null);

  const valid = isValidUrl(url);

  // Derive the target URL during render (no setState in the effect); the effect only
  // debounces the update so typing doesn't hammer the API.
  const nextPreviewUrl = useMemo(() => {
    if (!valid) return null;
    const params = new URLSearchParams({
      url: url.trim(),
      fg: fg.replace("#", ""),
      bg: "ffffff",
      format,
      icon,
      size: String(size),
    });
    return `/api/qr?${params.toString()}`;
  }, [valid, url, fg, format, icon, size]);

  // The preview URL shown is debounced for valid inputs; invalid input shows the
  // empty state immediately (derived at render time, no setState in the effect).
  const effectivePreviewUrl = nextPreviewUrl ? debouncedPreviewUrl : null;

  useEffect(() => {
    if (!nextPreviewUrl) return;
    const t = setTimeout(() => setDebouncedPreviewUrl(nextPreviewUrl), 250);
    return () => clearTimeout(t);
  }, [nextPreviewUrl]);

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      {/* Preview — auto-fitting, front and center */}
      <section className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border-2 border-ink bg-white p-4 sm:p-8">
          {effectivePreviewUrl ? (
            <>
              {/* max-w-[min(...)] keeps the QR fitting the viewport on any screen */}
              <div className="w-full max-w-[min(72vw,60vh)] sm:max-w-[min(52vw,46vh)] lg:max-w-[420px]">
                {/* eslint-disable-next-line @next/next/no-img-element -- dynamic API URL preview; next/image adds an optimizer layer that breaks the raw QR bytes */}
                <img
                  src={effectivePreviewUrl}
                  alt={`Código QR para ${url}`}
                  className="mx-auto aspect-square w-full select-none [image-rendering:pixelated]"
                  draggable={false}
                />
              </div>
              <div className="mt-5 flex items-center justify-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                <span className="text-[13px] font-medium text-ink/60">
                  {icon === "none" ? "Listo para escanear" : "Con icono central"}
                </span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lav/20 text-3xl text-lav">
                ▦
              </div>
              <p className="max-w-[260px] text-sm leading-relaxed text-ink/45">
                Escribí una URL para ver tu código QR aquí.
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        {effectivePreviewUrl && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href={effectivePreviewUrl}
              download={`qr-${format}`}
              className="inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 text-sm font-bold text-white shadow-[0_2px_0_rgba(11,16,38,0.2)] transition-transform hover:scale-[1.03] active:translate-y-px"
            >
              Descargar {format.toUpperCase()}
              <span aria-hidden>↓</span>
            </a>
            <button
              onClick={() => navigator.clipboard?.writeText(effectivePreviewUrl)}
              className="rounded-full border-2 border-ink/20 bg-white px-5 py-3 text-sm font-bold text-ink/70 transition-colors hover:border-ink/40 hover:text-ink"
            >
              Copiar enlace
            </button>
          </div>
        )}
      </section>

      {/* Controls */}
      <aside className="w-full rounded-3xl border-2 border-ink bg-white p-5 sm:p-6 lg:max-w-sm">
        {/* URL */}
        <label className="text-xs font-bold uppercase tracking-wider text-ink/45">URL de destino</label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://tu-dominio.com"
          spellCheck={false}
          className={cn(
            "mt-2 w-full rounded-xl border-2 bg-white px-4 py-3 font-mono text-sm outline-none transition-colors",
            url && !valid
              ? "border-coral focus:border-coral"
              : "border-ink/15 focus:border-teal"
          )}
        />
        {url && !valid && <p className="mt-1.5 text-xs font-bold text-coral">Ingresá una URL http/https válida.</p>}

        {/* Format */}
        <div className="mt-6">
          <label className="text-xs font-bold uppercase tracking-wider text-ink/45">Formato</label>
          <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl border-2 border-ink/15 p-1">
            {(["png", "svg"] as Format[]).map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-bold transition-colors",
                  format === f ? "bg-teal text-white" : "text-ink/50 hover:bg-ink/5"
                )}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div className="mt-6">
          <label className="text-xs font-bold uppercase tracking-wider text-ink/45">Color del código</label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setFg(c)}
                aria-label={`Color ${c}`}
                className={cn(
                  "h-8 w-8 rounded-lg transition-all",
                  fg === c ? "ring-2 ring-ink ring-offset-2" : "hover:scale-110"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
            <label className="relative ml-1 flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-ink/15 bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]">
              <input
                type="color"
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="text-xs font-bold text-white mix-blend-difference">+</span>
            </label>
          </div>
        </div>

        {/* Icon */}
        <div className="mt-6">
          <label className="text-xs font-bold uppercase tracking-wider text-ink/45">Icono central</label>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border-2 border-ink/15 p-1">
            {(
              [
                { k: "none" as IconKind, label: "Ninguno" },
                { k: "instagram" as IconKind, label: "Instagram" },
                { k: "facebook" as IconKind, label: "Facebook" },
              ]
            ).map((o) => (
              <button
                key={o.k}
                onClick={() => setIcon(o.k)}
                className={cn(
                  "rounded-lg px-2 py-2 text-[13px] font-bold transition-colors",
                  icon === o.k ? "bg-lav text-white" : "text-ink/50 hover:bg-ink/5"
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-ink/45">Tamaño</label>
            <span className="text-xs font-mono font-bold text-ink/60">{size}px</span>
          </div>
          <input
            type="range"
            min={256}
            max={2048}
            step={256}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="mt-2 w-full accent-teal"
          />
          <div className="flex justify-between text-[10px] font-bold text-ink/35">
            <span>256</span>
            <span>2048</span>
          </div>
        </div>

        <p className="mt-6 border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/40">
          Corrección de error alta (H): el icono central no afecta el escaneo.
        </p>
      </aside>
    </div>
  );
}