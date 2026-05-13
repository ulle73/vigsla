import Link from "next/link";

const focusAreas = [
  "Budget med förslag som går att justera",
  "Gäster, hushåll och relationer i samma graf",
  "Checklista och körschema byggda från datumet",
  "Dokument som kan bli exportklara PDF:er",
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-6 py-16">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
          Sverige först
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold leading-tight text-[var(--foreground)] md:text-7xl">
          Bröllopsplattform
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted-foreground)]">
          En stateful arbetsyta för svenska par som vill samla budget, gäster,
          bordsplacering, checklista och dokument på ett ställe.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            className="inline-flex min-h-11 items-center rounded-md bg-[var(--primary)] px-5 text-sm font-medium text-[var(--primary-foreground)]"
            href="/login"
          >
            Kom igång
          </Link>
          <Link
            className="inline-flex min-h-11 items-center rounded-md border border-[var(--border)] px-5 text-sm font-medium"
            href="/verktyg/brollopsbudget"
          >
            Prova budgetverktyget
          </Link>
        </div>
        <div className="mt-16 grid gap-4 md:grid-cols-2">
          {focusAreas.map((area) => (
            <div
              className="rounded-md border border-[var(--border)] bg-white/60 p-5"
              key={area}
            >
              <p className="text-base font-medium">{area}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
