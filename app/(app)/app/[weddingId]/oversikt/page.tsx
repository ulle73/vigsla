import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";
import { formatDate, formatSek } from "@/lib/format";
import {
  getModuleStatuses,
  getNextWeddingAction,
  type ModuleStatus,
} from "@/lib/wedding-progress";

interface OverviewPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function OverviewPage({ params }: OverviewPageProps) {
  const { weddingId } = await params;
  const { wedding } = await requireWeddingAccess(weddingId, {
    resource: "overview",
  });

  const [
    budgetCategories,
    householdCount,
    guestCount,
    tableCount,
    openTaskCount,
    documentCount,
    vendorCount,
  ] = await Promise.all([
    db.budgetCategory.findMany({
      where: { weddingId },
      select: { plannedCents: true },
    }),
    db.household.count({ where: { weddingId, deletedAt: null } }),
    db.guest.count({
      where: { household: { weddingId }, deletedAt: null },
    }),
    db.tableAssignment.count({ where: { weddingId } }),
    db.task.count({
      where: { weddingId, deletedAt: null, status: { not: "DONE" } },
    }),
    db.document.count({ where: { weddingId, deletedAt: null } }),
    db.vendor.count({ where: { weddingId, deletedAt: null } }),
  ]);

  const plannedBudget = budgetCategories.reduce(
    (sum, category) => sum + category.plannedCents,
    0,
  );
  const progress = {
    onboardingCompleted: Boolean(wedding.onboardingCompletedAt),
    budgetCategoryCount: budgetCategories.length,
    guestCount,
    tableCount,
    openTaskCount,
    documentCount,
    vendorCount,
  };
  const nextAction = getNextWeddingAction(progress);
  const statusByHref = new Map(
    getModuleStatuses(progress).map((status) => [status.href, status]),
  );

  const modules = [
    {
      href: "budget",
      label: "Budget",
      value: formatSek(plannedBudget),
      helper: `Mål: ${formatSek(wedding.budgetTotalCents)}`,
    },
    {
      href: "gaster",
      label: "Gäster",
      value: `${guestCount}`,
      helper: `${householdCount} hushåll`,
    },
    {
      href: "bordsplacering",
      label: "Bordsplacering",
      value: `${tableCount}`,
      helper: "bord skapade",
    },
    {
      href: "checklista",
      label: "Checklista",
      value: `${openTaskCount}`,
      helper: "öppna uppgifter",
    },
    {
      href: "dokument",
      label: "Dokument",
      value: `${documentCount}`,
      helper: "sparade dokument",
    },
    {
      href: "leverantorer",
      label: "Leverantörer",
      value: `${vendorCount}`,
      helper: "kontakter",
    },
  ].map((module) => ({
    ...module,
    progress: statusByHref.get(module.href),
  }));

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div className="grid gap-2">
        <p className="text-sm font-medium text-[var(--primary)]">Översikt</p>
        <h1 className="text-3xl font-semibold">{wedding.coupleNames}</h1>
        <p className="max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
          {formatDate(wedding.weddingDate)} ·{" "}
          {wedding.venueName ?? "Plats saknas"} ·{" "}
          {wedding.guestCountEstimate || "Okänt antal"} gäster
        </p>
      </div>

      <Card className="border-[var(--primary)] bg-[var(--surface)]">
        <CardHeader>
          <p className="text-sm font-medium text-[var(--primary)]">
            Nästa bästa steg
          </p>
          <CardTitle>{nextAction.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
            {nextAction.description}
          </p>
          <Link
            className="button-primary"
            href={`/app/${weddingId}/${nextAction.href}`}
          >
            {nextAction.label}
          </Link>
        </CardContent>
      </Card>

      {!wedding.onboardingCompletedAt ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Varför onboarding behövs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-[var(--muted-foreground)]">
              När de viktigaste uppgifterna finns sparade skapas budget,
              checklista och körschema direkt i arbetsytan. Inga förslag
              autosparas efter det utan att ni väljer det själva.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {modules.map((module) => (
          <Link href={`/app/${weddingId}/${module.href}`} key={module.href}>
            <Card className="h-full transition-colors hover:border-[var(--primary)]">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-base">{module.label}</CardTitle>
                  {module.progress ? (
                    <Badge className={statusBadgeClass(module.progress.status)}>
                      {module.progress.status}
                    </Badge>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">{module.value}</p>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                  {module.helper}
                </p>
                {module.progress ? (
                  <p className="mt-4 text-sm font-medium">
                    {module.progress.detail}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}

function statusBadgeClass(status: ModuleStatus) {
  if (status === "klar") {
    return "border-[#cdebd5] bg-[#f0faf3] text-[#2f6f45]";
  }

  if (status === "pågår") {
    return "border-[#f0d5a2] bg-[#fff7e8] text-[#835400]";
  }

  return "border-[var(--border)] bg-white text-[var(--muted-foreground)]";
}
