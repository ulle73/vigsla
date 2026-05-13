import { notFound } from "next/navigation";

import { db } from "@/lib/db";

import { submitRsvpAction } from "./actions";

interface OsaPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<{
    token?: string;
  }>;
}

export default async function OsaPage({ params, searchParams }: OsaPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const website = await db.weddingWebsite.findUnique({
    where: { slug },
    include: { wedding: true },
  });

  if (!website?.published || !query?.token) {
    notFound();
  }

  const household = await db.household.findUnique({
    where: { rsvpToken: query.token },
    include: { guests: true },
  });

  if (!household || household.weddingId !== website.weddingId) {
    notFound();
  }

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-2xl content-center gap-8 px-6 py-16">
      <div>
        <p className="text-sm text-[var(--muted-foreground)]">
          {website.wedding.coupleNames}
        </p>
        <h1 className="mt-2 text-4xl font-semibold">OSA</h1>
        <p className="mt-4 leading-7 text-[var(--muted-foreground)]">
          Svara för {household.displayName}. Svaret uppdaterar parets gästlista
          direkt.
        </p>
      </div>
      <form
        action={submitRsvpAction}
        className="grid gap-3 rounded-lg border border-[var(--border)] p-6"
      >
        <input name="token" type="hidden" value={query.token} />
        <div className="grid gap-2">
          {household.guests.map((guest) => (
            <p
              className="rounded-md bg-[var(--surface)] px-3 py-2"
              key={guest.id}
            >
              {guest.firstName} {guest.lastName}
            </p>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            className="button-primary"
            name="status"
            type="submit"
            value="ACCEPTED"
          >
            Ja, vi kommer
          </button>
          <button
            className="button-secondary"
            name="status"
            type="submit"
            value="DECLINED"
          >
            Nej, vi kan inte
          </button>
        </div>
      </form>
    </main>
  );
}
