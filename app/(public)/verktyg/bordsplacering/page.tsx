interface SeatingToolPageProps {
  searchParams?: Promise<{
    guests?: string;
    capacity?: string;
  }>;
}

export default async function SeatingToolPage({
  searchParams,
}: SeatingToolPageProps) {
  const params = await searchParams;
  const guests = parseIntParam(params?.guests, 80);
  const capacity = parseIntParam(params?.capacity, 8);
  const tableCount = Math.max(1, Math.ceil(guests / capacity));
  const tables = Array.from({ length: tableCount }, (_, index) => {
    const remaining = guests - index * capacity;
    return Math.min(capacity, Math.max(0, remaining));
  });

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-16">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-semibold">Bordsplacering lite</h1>
        <p className="mt-4 leading-7 text-[var(--muted-foreground)]">
          Räkna ut bordskapacitet innan du gör en full placering med relationer
          och OSA i Vigsla.
        </p>
      </div>

      <form className="grid gap-3 rounded-lg border border-[var(--border)] p-6 md:grid-cols-[1fr_1fr_auto]">
        <input
          className="field"
          defaultValue={guests}
          min="1"
          name="guests"
          type="number"
        />
        <input
          className="field"
          defaultValue={capacity}
          min="1"
          name="capacity"
          type="number"
        />
        <button className="button-primary" type="submit">
          Räkna
        </button>
      </form>

      <section className="grid gap-4 md:grid-cols-4">
        {tables.map((seats, index) => (
          <article
            className="rounded-lg border border-[var(--border)] bg-white p-6"
            key={index}
          >
            <h2 className="font-semibold">Bord {index + 1}</h2>
            <p className="mt-3 text-3xl font-semibold">{seats}</p>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              platser används
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}

function parseIntParam(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}
