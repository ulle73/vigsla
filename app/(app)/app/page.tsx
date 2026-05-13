import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export default function AppHomePage() {
  return <WeddingList />;
}

async function WeddingList() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login?callbackUrl=/app");
  }

  const memberships = await db.weddingMember.findMany({
    where: {
      userId,
      acceptedAt: { not: null },
      wedding: { deletedAt: null },
    },
    include: {
      wedding: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return (
    <section className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Era bröllop</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
            Välj ett projekt eller skapa ett nytt. Varje bröllop har egen
            budget, gästlista, körschema, dokument och behörighetsmodell.
          </p>
        </div>
        <Link className="button-primary" href="/onboarding">
          Skapa bröllop
        </Link>
      </div>

      {memberships.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Inga projekt ännu</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-[var(--muted-foreground)]">
              Skapa ert första bröllop för att samla planering, gäster och
              dokument i Vigsla.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {memberships.map(({ wedding, role }) => (
            <Link href={`/app/${wedding.id}/oversikt`} key={wedding.id}>
              <Card className="h-full transition-colors hover:border-[var(--primary)]">
                <CardHeader>
                  <CardTitle>{wedding.coupleNames}</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="grid gap-2 text-sm text-[var(--muted-foreground)]">
                    <div className="flex justify-between gap-4">
                      <dt>Datum</dt>
                      <dd className="text-[var(--foreground)]">
                        {formatDate(wedding.weddingDate)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Roll</dt>
                      <dd className="text-[var(--foreground)]">{role}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Status</dt>
                      <dd className="text-[var(--foreground)]">
                        {wedding.onboardingCompletedAt
                          ? "Planering igång"
                          : "Onboarding kvar"}
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
