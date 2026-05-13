import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

interface WeddingWebsitePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function WeddingWebsitePage({
  params,
}: WeddingWebsitePageProps) {
  const { slug } = await params;
  const website = await db.weddingWebsite.findUnique({
    where: { slug },
    include: { wedding: true },
  });

  if (!website?.published || website.wedding.deletedAt) {
    notFound();
  }

  return (
    <main className="mx-auto grid max-w-4xl gap-12 px-6 py-16 text-center">
      <section className="grid gap-4">
        <p className="text-sm text-[var(--muted-foreground)]">
          {formatDate(website.wedding.weddingDate)}
        </p>
        <h1 className="text-5xl font-semibold">
          {website.wedding.coupleNames}
        </h1>
        <p className="text-lg text-[var(--muted-foreground)]">
          {website.wedding.venueName ?? "Plats meddelas senare"}
        </p>
      </section>
      <section className="rounded-lg border border-[var(--border)] bg-white p-8 text-left">
        <h2 className="text-2xl font-semibold">Praktisk information</h2>
        <p className="mt-4 leading-7 text-[var(--muted-foreground)]">
          Här samlas tider, plats och information från parets Vigsla-projekt.
          Använd OSA-länken från inbjudan för att svara.
        </p>
      </section>
    </main>
  );
}
