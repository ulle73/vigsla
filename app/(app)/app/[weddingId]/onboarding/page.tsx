import { requireWeddingAccess } from "@/lib/auth/wedding";

interface WeddingOnboardingPageProps {
  params: Promise<{
    weddingId: string;
  }>;
  searchParams?: Promise<{
    step?: string;
  }>;
}

export default async function WeddingOnboardingPage({
  params,
  searchParams,
}: WeddingOnboardingPageProps) {
  const { weddingId } = await params;
  const query = await searchParams;
  const { wedding } = await requireWeddingAccess(weddingId, {
    resource: "wedding",
  });

  return (
    <section className="max-w-2xl">
      <p className="text-sm font-medium text-[var(--primary)]">
        Onboarding steg {query?.step ?? "2"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold">{wedding.coupleNames}</h1>
      <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
        Steg 2-5 byggs i Phase 2. Projektet är skapat och kan nu användas som
        workspace-root.
      </p>
    </section>
  );
}
