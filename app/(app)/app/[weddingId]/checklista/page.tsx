import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";

import { addTaskAction, toggleTaskAction } from "../actions";

interface ChecklistPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function ChecklistPage({ params }: ChecklistPageProps) {
  const { weddingId } = await params;
  await requireWeddingAccess(weddingId, { resource: "tasks" });
  const tasks = await db.task.findMany({
    where: { weddingId, deletedAt: null },
    orderBy: [{ status: "asc" }, { weeksBefore: "desc" }, { createdAt: "asc" }],
  });
  const addAction = addTaskAction.bind(null, weddingId);
  const toggleAction = toggleTaskAction.bind(null, weddingId);

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">Checklista</p>
        <h1 className="mt-2 text-3xl font-semibold">
          {tasks.filter((task) => task.status !== "DONE").length} öppna
          uppgifter
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-3">
          {tasks.length === 0 ? (
            <EmptyState
              description="Lägg till uppgifter manuellt eller kör onboarding för att skapa en första tidslinjebaserad checklista."
              title="Checklistan är tom"
            />
          ) : (
            tasks.map((task) => (
              <form action={toggleAction} key={task.id}>
                <input name="taskId" type="hidden" value={task.id} />
                <button
                  className="w-full rounded-md border border-[var(--border)] bg-white p-4 text-left transition-colors hover:border-[var(--primary)]"
                  type="submit"
                >
                  <span className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-medium">{task.title}</span>
                    <span className="text-sm text-[var(--muted-foreground)]">
                      {task.status === "DONE"
                        ? "klar"
                        : `${task.weeksBefore ?? "-"} veckor före`}
                    </span>
                  </span>
                  {task.description ? (
                    <span className="mt-2 block text-sm leading-6 text-[var(--muted-foreground)]">
                      {task.description}
                    </span>
                  ) : null}
                </button>
              </form>
            ))
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ny uppgift</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={addAction} className="grid gap-3">
              <input
                className="field"
                name="title"
                placeholder="Titel"
                required
              />
              <textarea
                className="field min-h-24"
                name="description"
                placeholder="Beskrivning"
              />
              <input className="field" name="category" placeholder="Kategori" />
              <input
                className="field"
                min="0"
                name="weeksBefore"
                placeholder="Veckor före"
                type="number"
              />
              <SubmitButton pendingLabel="Lägger till...">
                Lägg till
              </SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
