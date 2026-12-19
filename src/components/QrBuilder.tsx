"use client";

import { useEffect, useMemo, useState } from "react";

type IconKind = "none" | "instagram" | "facebook";
type Format = "png" | "svg";

const COLORS = ["#0f172a", "#0d9488", "#2563eb", "#dc2626", "#7c3aed", "#db2777", "#ea580c"];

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
  const [fg, setFg] = useState("#0f172a");
  const [format, setFormat] = useState<Format>("png");
  const [icon, setIcon] = useState<IconKind>("none");
  const [size, setSize] = useState(1024);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const valid = isValidUrl(url);
  const buildable = useMemo(() => valid, [valid]);

  useEffect(() => {
    if (!buildable) {
      setPreviewUrl(null);
      return;
    }
    const params = new URLSearchParams({
      url: url.trim(),
      fg: fg.replace("#", ""),
      bg: "ffffff",
      format,
      icon,
      size: String(size),
    });
    const t = setTimeout(() => {
      setPreviewUrl(`/api/qr?${params.toString()}`);
    }, 250);
    return () => clearTimeout(t);
  }, [buildable, url, fg, format, icon, size]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
      {/* Preview — the product, front and center */}
      <section className="flex flex-col">
        <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-ink/10 bg-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-12">
          {previewUrl ? (
            <>
              <div className="w-full max-w-[420px]">
                <img
                  src={previewUrl}
                  alt={`Código QR para ${url}`}
                  className="mx-auto aspect-square w-full select-none rounded-xl"
                  draggable={false}
                />
              </div>
              <div className="mt-6 flex w-full items-center justify-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="text-[13px] text-ink/50">
                  {icon === "none" ? "Listo para escanear" : "Con icono central"}
                </span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink/5 text-2xl">
                ▦
              </div>
              <p className="max-w-[240px] text-sm leading-relaxed text-ink/40">
                Escribí una URL para ver tu código QR aquí.
              </p>
            </div>
          )}
        </div>

        {previewUrl && (
          <div className="mt-4 flex items-center justify-center gap-3">
            <a
              href={previewUrl}
              download={`qr-${format}`}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-all hover:bg-ink/85 hover:shadow-lg"
            >
              Descargar {format.toUpperCase()}
              <span aria-hidden>→</span>
            </a>
            <button
              onClick={() => navigator.clipboard?.writeText(previewUrl)}
              className="rounded-full border border-ink/15 px-5 py-3 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/5"
            >
              Copiar enlace
            </button>
          </div>
        )}
      </section>

      {/* Controls — clean side panel */}
      <aside className="rounded-3xl border border-ink/10 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <label className="block text-xs font-semibold uppercase tracking-wider text-ink/45">
          URL de destino
        </label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://tu-dominio.com"
          spellCheck={false}
          className={cn(
            "mt-2 w-full rounded-xl border bg-white px-4 py-3 font-mono text-sm outline-none transition-colors",
            url && !valid
              ? "border-red-300 focus:border-red-400"
              : "border-ink/10 focus:border-ink/30"
          )}
        />
        {url && !valid && (
          <p className="mt-1.5 text-xs text-red-500">Ingresá una URL http/https válida.</p>
        )}

        {/* Format */}
        <div className="mt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink/45">
            Formato
          </label>
          <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-ink/5 p-1">
            {(["png", "svg"] as Format[]).map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  format === f ? "bg-white text-ink shadow-sm" : "text-ink/50 hover:text-ink/70"
                )}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div className="mt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink/45">
            Color del código
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setFg(c)}
                aria-label={`Color ${c}`}
                className={cn(
                  "h-7 w-7 rounded-full transition-all",
                  fg === c
                    ? "ring-2 ring-ink/30 ring-offset-2"
                    : "hover:scale-110"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
            <label className="relative ml-1 flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-ink/10 bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]">
              <input
                type="color"
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="text-[10px] text-white mix-blend-difference">+</span>
            </label>
          </div>
        </div>

        {/* Icon */}
        <div className="mt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink/45">
            Icono central
          </label>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-ink/5 p-1">
            {(
              [
                { k: "none" as IconKind, label: "Sin icono" },
                { k: "instagram" as IconKind, label: "Instagram" },
                { k: "facebook" as IconKind, label: "Facebook" },
              ]
            ).map((o) => (
              <button
                key={o.k}
                onClick={() => setIcon(o.k)}
                className={cn(
                  "rounded-lg px-2 py-2 text-[13px] font-medium transition-colors",
                  icon === o.k ? "bg-white text-ink shadow-sm" : "text-ink/50 hover:text-ink/70"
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
            <label className="text-xs font-semibold uppercase tracking-wider text-ink/45">
              Tamaño
            </label>
            <span className="text-xs font-mono text-ink/50">{size}px</span>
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
          <div className="flex justify-between text-[10px] text-ink/35">
            <span>256</span>
            <span>2048</span>
          </div>
        </div>

        <p className="mt-6 border-t border-ink/8 pt-4 text-[11px] leading-relaxed text-ink/40">
          El QR usa corrección de error alta (H): el icono central no afecta el escaneo.
        </p>
      </aside>
    </div>
  );
}