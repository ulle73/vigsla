import Link from "next/link";

const focusAreas = [
  ["Budget", "Fördelning, poster, offerter och faktiskt utfall."],
  ["Gäster", "Hushåll, OSA, specialkost och bordsplacering."],
  ["Dokument", "Inbjudan, vigselprogram och välkomstbrev med versioner."],
  ["Leverantörer", "Kontakter, status och koppling till budget."],
];

export default function Home() {
  return (
    <main>
      <section className="mx-auto grid min-h-[calc(100vh-64px)] w-full max-w-6xl content-center gap-12 px-6 py-16">
        <div className="max-w-3xl">
          <h1 className="text-5xl font-semibold leading-tight text-[var(--foreground)] md:text-7xl">
            Vigsla
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted-foreground)]">
            En svensk arbetsyta för bröllop där budget, gäster, bordsplacering,
            körschema, leverantörer och dokument hänger ihop från första
            beslutet till sista PDF:en.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link className="button-primary" href="/login">
              Kom igång
            </Link>
            <Link className="button-secondary" href="/verktyg/brollopsbudget">
              Prova budgetverktyget
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {focusAreas.map(([title, text]) => (
            <div
              className="rounded-lg border border-[var(--border)] bg-white p-6"
              key={title}
            >
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-3">
          <Link
            className="rounded-lg bg-white p-6"
            href="/verktyg/vigselprogram-generator"
          >
            <h2 className="text-xl font-semibold">Vigselprogram</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              Skapa en svensk programstruktur för ceremonin.
            </p>
          </Link>
          <Link
            className="rounded-lg bg-white p-6"
            href="/verktyg/bordsplacering"
          >
            <h2 className="text-xl font-semibold">Bordsplacering</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              Räkna fram bord och platser innan ni importerar gäster.
            </p>
          </Link>
          <Link className="rounded-lg bg-white p-6" href="/marknadsplats">
            <h2 className="text-xl font-semibold">Leverantörer</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              Hitta kategorier och nästa offertförfrågan.
            </p>
          </Link>
        </div>
      </section>
    </main>
  );
}
