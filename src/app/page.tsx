import { QrBuilder } from "@/components/QrBuilder";

export const metadata = {
  title: "QR Forge — Generador de códigos QR",
  description:
    "Crea códigos QR a partir de cualquier URL: PNG o SVG, color a medida, icono de Instagram o Facebook. Los QR no expiran y siempre redirigen al mismo destino.",
};

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-6 sm:py-12">
      {/* header — Filadex style */}
      <header className="mb-8 text-center sm:mb-12 sm:text-left">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-teal">
          Generador de códigos QR
        </p>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          QR Forge<span className="text-teal">.</span>
        </h1>
        <p className="mx-auto mt-2 max-w-md text-ink/60 sm:mx-0">
          Códigos QR que <strong className="text-ink">no expiran</strong> y siempre llevan al mismo
          destino. PNG o SVG, a todo color, con icono de Instagram o Facebook.
        </p>
      </header>

      <QrBuilder />

      <footer className="mt-12 border-t border-ink/10 pt-6 text-center text-xs text-ink/40">
        Open source · El QR codifica tu URL directamente, sin expiración.
      </footer>
    </main>
  );
}