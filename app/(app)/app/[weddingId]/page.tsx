import { requireWeddingAccess } from "@/lib/auth/wedding";

interface WeddingOverviewPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function WeddingOverviewPage({
  params,
}: WeddingOverviewPageProps) {
  const { weddingId } = await params;
  const { wedding } = await requireWeddingAccess(weddingId, {
    resource: "overview",
  });

  return (
    <section className="max-w-2xl">
      <p className="text-sm font-medium text-[var(--primary)]">Översikt</p>
      <h1 className="mt-2 text-3xl font-semibold">{wedding.coupleNames}</h1>
      <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
        Workspace-sidorna byggs ut stegvis under Phase 1 och Phase 2.
      </p>
    </section>
  );
}
