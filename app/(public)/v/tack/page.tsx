interface RsvpThanksPageProps {
  searchParams?: Promise<{
    status?: string;
  }>;
}

export default async function RsvpThanksPage({
  searchParams,
}: RsvpThanksPageProps) {
  const params = await searchParams;
  const accepted = params?.status !== "declined";

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-2xl content-center px-6 py-16">
      <h1 className="text-4xl font-semibold">Tack för ert svar</h1>
      <p className="mt-4 leading-7 text-[var(--muted-foreground)]">
        {accepted
          ? "OSA är registrerad som ja. Paret ser svaret direkt i sin gästlista."
          : "OSA är registrerad som nej. Paret ser svaret direkt i sin gästlista."}
      </p>
    </main>
  );
}
