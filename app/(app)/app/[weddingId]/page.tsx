import { redirect } from "next/navigation";

interface WeddingOverviewPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function WeddingOverviewPage({
  params,
}: WeddingOverviewPageProps) {
  const { weddingId } = await params;
  redirect(`/app/${weddingId}/oversikt`);
}
