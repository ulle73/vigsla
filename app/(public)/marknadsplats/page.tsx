const vendors = [
  {
    slug: "nordisk-floristik",
    name: "Nordisk Floristik",
    category: "Florist",
    city: "Stockholm",
    price: "från 18 000 kr",
  },
  {
    slug: "ljusbild-studio",
    name: "Ljusbild Studio",
    category: "Foto",
    city: "Göteborg",
    price: "från 32 000 kr",
  },
  {
    slug: "middag-co",
    name: "Middag & Co",
    category: "Catering",
    city: "Malmö",
    price: "från 890 kr/gäst",
  },
];

export default function MarketplacePage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-16">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-semibold">Leverantörer</h1>
        <p className="mt-4 leading-7 text-[var(--muted-foreground)]">
          En första lead-baserad katalog för svenska bröllopsleverantörer.
          Bokning och betalning sker inte i Vigsla i den här versionen.
        </p>
      </div>

      <form className="grid gap-3 rounded-full border border-[var(--border)] bg-white p-2 md:grid-cols-[1fr_1fr_auto]">
        <input
          className="field rounded-full border-0 bg-[var(--surface)]"
          name="city"
          placeholder="Stad"
        />
        <input
          className="field rounded-full border-0 bg-[var(--surface)]"
          name="category"
          placeholder="Kategori"
        />
        <button className="button-primary rounded-full" type="submit">
          Sök
        </button>
      </form>

      <section className="grid gap-5 md:grid-cols-3">
        {vendors.map((vendor) => (
          <article
            className="rounded-[14px] border border-[var(--border)] bg-white p-5"
            key={vendor.slug}
          >
            <div className="aspect-[4/3] rounded-[14px] bg-[var(--surface)]" />
            <div className="mt-4 flex justify-between gap-4">
              <h2 className="font-semibold">{vendor.name}</h2>
              <span className="text-sm">{vendor.city}</span>
            </div>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              {vendor.category} · {vendor.price}
            </p>
            <a
              className="button-secondary mt-5 w-full"
              href={`mailto:hej@vigsla.se?subject=Offertförfrågan: ${vendor.name}`}
            >
              Be om offert
            </a>
          </article>
        ))}
      </section>
    </main>
  );
}
