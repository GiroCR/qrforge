import { QrBuilder } from "@/components/QrBuilder";

export const metadata = {
  title: "QR Forge — Generador de códigos QR",
  description:
    "Crea códigos QR a partir de cualquier URL: PNG o SVG, color a medida, icono de Instagram o Facebook. Los QR no expiran y siempre redirigen al mismo destino.",
};

export default function Home() {
  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 pb-16 pt-14 sm:px-10">
      {/* header */}
      <header className="mb-12 flex items-end justify-between">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-teal/70">
            Generador de códigos QR
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            QR Forge
          </h1>
        </div>
        <p className="hidden max-w-xs text-right text-[13px] leading-relaxed text-ink/45 md:block">
          QRs que <span className="font-semibold text-ink/70">no expiran</span> y
          siempre llevan al mismo destino.
        </p>
      </header>

      <QrBuilder />

      <footer className="mt-14 border-t border-ink/8 pt-6 text-center text-xs text-ink/35">
        Open source · El QR codifica tu URL directamente, sin expiración.
      </footer>
    </main>
  );
}