import { QrBuilder } from "@/components/QrBuilder";

export const metadata = {
  title: "QR Forge — Generador de códigos QR",
  description:
    "Crea códigos QR a partir de cualquier URL, en PNG o SVG, con color a tu gusto y el icono de Instagram o Facebook en el centro. Los QR no expiran y redirigen siempre al mismo destino.",
};

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-10">
      <header className="mb-8 text-center">
        <h1 className="font-display text-5xl font-bold tracking-tight">
          QR<span className="text-teal">Forge</span>
        </h1>
        <p className="mt-2 text-ink/60">
          Generá códigos QR que <strong>no expiran</strong> y siempre llevan al mismo destino.
          Elige formato, color e icono central.
        </p>
      </header>
      <QrBuilder />
      <footer className="mt-10 border-t border-ink/10 pt-6 text-center text-xs text-ink/40">
        Open source · El QR codifica tu URL directamente (sin servidor intermedio ni expiración).
      </footer>
    </main>
  );
}