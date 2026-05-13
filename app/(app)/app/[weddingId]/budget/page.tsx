import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";
import { formatSek } from "@/lib/format";

import { addBudgetItemAction, seedBudgetAction } from "../actions";

interface BudgetPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function BudgetPage({ params }: BudgetPageProps) {
  const { weddingId } = await params;
  const { wedding } = await requireWeddingAccess(weddingId, {
    resource: "budget",
  });
  const categories = await db.budgetCategory.findMany({
    where: { weddingId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  });
  const seedAction = seedBudgetAction.bind(null, weddingId);
  const addAction = addBudgetItemAction.bind(null, weddingId);
  const planned = categories.reduce(
    (sum, category) => sum + category.plannedCents,
    0,
  );

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div className="grid gap-2">
        <p className="text-sm font-medium text-[var(--primary)]">Budget</p>
        <h1 className="text-3xl font-semibold">{formatSek(planned)}</h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Målbudget: {formatSek(wedding.budgetTotalCents)}
        </p>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          action={
            <form action={seedAction}>
              <SubmitButton pendingLabel="Skapar budget...">
                Skapa första budgetförslag
              </SubmitButton>
            </form>
          }
          description="Skapa en första fördelning baserad på er målbudget och gästantal. Den sparas som redigerbara kategorier och poster."
          title="Ingen budget är skapad ännu"
        />
      ) : (
        <div className="grid gap-4">
          {categories.map((category) => (
            <Card key={category.id}>
              <CardHeader>
                <div className="flex flex-wrap justify-between gap-3">
                  <CardTitle>{category.name}</CardTitle>
                  <span className="font-medium">
                    {formatSek(category.plannedCents)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {category.rationale ? (
                  <p className="mb-4 text-sm leading-6 text-[var(--muted-foreground)]">
                    {category.rationale}
                  </p>
                ) : null}
                <div className="grid gap-2">
                  {category.items.map((item) => (
                    <div
                      className="grid gap-1 rounded-md border border-[var(--border)] p-3 sm:grid-cols-[1fr_auto_auto]"
                      key={item.id}
                    >
                      <span className="font-medium">{item.label}</span>
                      <span>{formatSek(item.plannedCents)}</span>
                      <span className="text-sm text-[var(--muted-foreground)]">
                        {item.status.toLowerCase()}
                      </span>
                    </div>
                  ))}
                </div>
                <form
                  action={addAction}
                  className="mt-4 grid gap-3 sm:grid-cols-[1fr_160px_auto]"
                >
                  <input name="categoryId" type="hidden" value={category.id} />
                  <input
                    className="field"
                    name="label"
                    placeholder="Ny budgetpost"
                    required
                  />
                  <input
                    className="field"
                    min="0"
                    name="plannedSek"
                    placeholder="Kronor"
                    required
                    type="number"
                  />
                  <SubmitButton
                    className="w-full sm:w-fit"
                    pendingLabel="Lägger till..."
                    variant="secondary"
                  >
                    Lägg till
                  </SubmitButton>
                </form>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
