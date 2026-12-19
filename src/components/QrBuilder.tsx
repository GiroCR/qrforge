"use client";

import { useEffect, useMemo, useState } from "react";

type IconKind = "none" | "instagram" | "facebook";
type Format = "png" | "svg";

const PRESETS: { name: string; value: string }[] = [
  { name: "Negro", value: "#000000" },
  { name: "Azul", value: "#2563eb" },
  { name: "Verde", value: "#16a34a" },
  { name: "Rojo", value: "#dc2626" },
  { name: "Morado", value: "#7c3aed" },
  { name: "Naranja", value: "#ea580c" },
  { name: "Rosa", value: "#db2777" },
];

function isValidUrl(v: string): boolean {
  try {
    const u = new URL(v.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function QrBuilder() {
  const [url, setUrl] = useState("");
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#ffffff");
  const [format, setFormat] = useState<Format>("svg");
  const [icon, setIcon] = useState<IconKind>("none");
  const [size, setSize] = useState(1024);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const valid = isValidUrl(url);
  const buildable = useMemo(
    () => valid && fg !== bg,
    [valid, fg, bg]
  );

  // Live preview (debounced) once a valid URL + contrasting colors are set.
  useEffect(() => {
    if (!buildable) {
      setPreviewUrl(null);
      return;
    }
    const params = new URLSearchParams({
      url: url.trim(),
      fg: fg.replace("#", ""),
      bg: bg.replace("#", ""),
      format,
      icon,
      size: String(size),
    });
    const t = setTimeout(() => {
      setError(null);
      setPreviewUrl(`/api/qr?${params.toString()}`);
    }, 300);
    return () => clearTimeout(t);
  }, [buildable, url, fg, bg, format, icon, size]);

  // For the endpoint to be shareable/downloadable we use GET via the same handler.
  const downloadUrl = previewUrl;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Controls */}
      <section className="rounded-3xl border-2 border-ink bg-white p-5">
        <label className="block text-sm font-bold text-ink/70">URL de destino</label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://tudominio.com/pagina"
          className="mt-2 w-full rounded-xl border-2 border-ink/15 bg-paper px-4 py-3 font-mono text-sm outline-none focus:border-teal"
        />
        {url && !valid && <p className="mt-1 text-xs font-bold text-coral">Ingresá una URL válida (http/https).</p>}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-ink/70">Formato</label>
            <div className="mt-2 flex gap-1 rounded-xl border-2 border-ink/15 p-1">
              {(["svg", "png"] as Format[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={`flex-1 rounded-lg px-2 py-1.5 text-sm font-bold uppercase transition-colors ${
                    format === f ? "bg-teal text-paper" : "text-ink/50 hover:bg-ink/5"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-ink/70">Tamaño (px)</label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border-2 border-ink/15 bg-paper px-3 py-2 text-sm outline-none focus:border-teal"
            >
              <option value={512}>512</option>
              <option value={1024}>1024</option>
              <option value={2048}>2048</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-bold text-ink/70">Color del código</label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.value}
                onClick={() => setFg(p.value)}
                title={p.name}
                className={`h-8 w-8 rounded-lg border-2 ${fg === p.value ? "border-teal ring-2 ring-teal/30" : "border-ink/10"}`}
                style={{ backgroundColor: p.value }}
              />
            ))}
            <label className="flex cursor-pointer items-center gap-1 text-xs font-bold text-ink/50">
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-8 w-8 cursor-pointer rounded border-2 border-ink/10" />
              personalizado
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-bold text-ink/70">Fondo</label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {["#ffffff", "#fef9c3", "#dbeafe", "#fce7f3", "#ffffff"].slice(0, 4).map((c) => (
              <button
                key={c}
                onClick={() => setBg(c)}
                className={`h-8 w-8 rounded-lg border-2 ${bg === c ? "border-teal ring-2 ring-teal/30" : "border-ink/10"}`}
                style={{ backgroundColor: c }}
              />
            ))}
            <label className="flex cursor-pointer items-center gap-1 text-xs font-bold text-ink/50">
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-8 cursor-pointer rounded border-2 border-ink/10" />
              personalizado
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-bold text-ink/70">Icono central</label>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border-2 border-ink/15 p-1">
            {(
              [
                { k: "none" as IconKind, label: "Ninguno" },
                { k: "instagram" as IconKind, label: "📸 IG" },
                { k: "facebook" as IconKind, label: "👍 FB" },
              ]
            ).map((o) => (
              <button
                key={o.k}
                onClick={() => setIcon(o.k)}
                className={`rounded-lg px-2 py-1.5 text-sm font-bold transition-colors ${
                  icon === o.k ? "bg-teal text-paper" : "text-ink/50 hover:bg-ink/5"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-ink/45">
            {icon !== "none" ? "El QR usa corrección de error alta (H) para seguir siendo escaneable con el icono." : "Sin icono: QR clásico, máxima densidad."}
          </p>
        </div>

        {buildable && (
          <a
            href={downloadUrl!}
            download={`qr-${format}`}
            className="mt-5 block w-full rounded-xl bg-teal px-4 py-3 text-center font-bold text-paper transition-transform hover:scale-[1.02]"
          >
            ⬇ Descargar {format.toUpperCase()}
          </a>
        )}
      </section>

      {/* Preview */}
      <section className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-ink/20 bg-white p-5">
        {error && <p className="text-sm font-bold text-coral">{error}</p>}
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt={`Código QR para ${url}`}
              className="max-h-[420px] w-auto rounded-2xl border-2 border-ink/10 shadow-lg"
            />
            <p className="mt-3 max-w-full truncate text-xs text-ink/50">{url}</p>
          </>
        ) : (
          <p className="text-center text-sm text-ink/40">
            {!url
              ? "Ingresá una URL para ver la vista previa."
              : !valid
              ? "La URL no es válida."
              : fg === bg
              ? "El color del código y el fondo deben ser distintos."
              : "Configurando…"}
          </p>
        )}
      </section>
    </div>
  );
}