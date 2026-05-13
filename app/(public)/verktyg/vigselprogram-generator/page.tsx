interface ProgramToolPageProps {
  searchParams?: Promise<{
    couple?: string;
    date?: string;
    place?: string;
  }>;
}

export default async function ProgramToolPage({
  searchParams,
}: ProgramToolPageProps) {
  const params = await searchParams;
  const couple = params?.couple || "Anna & Erik";
  const date = params?.date || "2027-06-12";
  const place = params?.place || "Stadshuset";
  const rows = [
    "Ingångsmusik",
    "Välkomstord",
    "Vigselakt",
    "Löften och ringväxling",
    "Musikstycke",
    "Förklaring som gifta",
    "Utgångsmusik",
  ];

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-16">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-semibold">Vigselprogram-generator</h1>
        <p className="mt-4 leading-7 text-[var(--muted-foreground)]">
          Skapa en tydlig programstruktur som kan lyftas in i Vigsla och
          exporteras som PDF.
        </p>
      </div>

      <form className="grid gap-3 rounded-lg border border-[var(--border)] p-6 md:grid-cols-[1fr_1fr_1fr_auto]">
        <input className="field" defaultValue={couple} name="couple" />
        <input className="field" defaultValue={date} name="date" type="date" />
        <input className="field" defaultValue={place} name="place" />
        <button className="button-primary" type="submit">
          Skapa
        </button>
      </form>

      <article className="max-w-2xl rounded-lg border border-[var(--border)] bg-white p-8">
        <p className="text-sm text-[var(--muted-foreground)]">{date}</p>
        <h2 className="mt-2 text-3xl font-semibold">{couple}</h2>
        <p className="mt-2 text-[var(--muted-foreground)]">{place}</p>
        <ol className="mt-8 grid gap-3">
          {rows.map((row, index) => (
            <li
              className="flex justify-between border-b border-[var(--border)] pb-2"
              key={row}
            >
              <span>{row}</span>
              <span className="text-[var(--muted-foreground)]">
                {index + 1}
              </span>
            </li>
          ))}
        </ol>
      </article>
    </main>
  );
}
