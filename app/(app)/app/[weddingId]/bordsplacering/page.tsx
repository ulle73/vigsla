import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";

import { addTableAction, suggestSeatingAction } from "../actions";

interface SeatingPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function SeatingPage({ params }: SeatingPageProps) {
  const { weddingId } = await params;
  await requireWeddingAccess(weddingId, { resource: "seating" });
  const [tables, unseatedGuests] = await Promise.all([
    db.tableAssignment.findMany({
      where: { weddingId },
      include: {
        seats: {
          include: { guest: true },
          orderBy: { position: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    db.guest.findMany({
      where: {
        deletedAt: null,
        household: { weddingId, deletedAt: null },
        seat: null,
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  const addAction = addTableAction.bind(null, weddingId);
  const suggestAction = suggestSeatingAction.bind(null, weddingId);

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--primary)]">
            Bordsplacering
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            {tables.length} bord · {unseatedGuests.length} utan plats
          </h1>
        </div>
        {tables.length > 0 && unseatedGuests.length > 0 ? (
          <form action={suggestAction}>
            <SubmitButton
              pendingLabel="Föreslår placering..."
              variant="secondary"
            >
              Föreslå placering
            </SubmitButton>
          </form>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-4 md:grid-cols-2">
          {tables.length === 0 ? (
            <EmptyState
              className="md:col-span-2"
              description="Skapa bord med kapacitet först. När gäster och bord finns kan Vigsla lägga ett första placeringsförslag."
              title="Inga bord är skapade"
            />
          ) : (
            tables.map((table) => (
              <Card key={table.id}>
                <CardHeader>
                  <div className="flex flex-wrap justify-between gap-3">
                    <CardTitle>{table.label}</CardTitle>
                    <span className="text-sm text-[var(--muted-foreground)]">
                      {table.shape.toLowerCase()} · {table.capacity} platser
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ol className="grid gap-2">
                    {Array.from({ length: table.capacity }, (_, index) => {
                      const seat = table.seats.find(
                        (item) => item.position === index,
                      );
                      return (
                        <li
                          className="rounded-md border border-[var(--border)] px-3 py-2 text-sm"
                          key={index}
                        >
                          {seat?.guest
                            ? `${seat.guest.firstName} ${seat.guest.lastName ?? ""}`
                            : "Tom plats"}
                        </li>
                      );
                    })}
                  </ol>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <aside className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Nytt bord</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={addAction} className="grid gap-3">
                <input
                  className="field"
                  name="label"
                  placeholder="Bord 1"
                  required
                />
                <input
                  className="field"
                  min="1"
                  name="capacity"
                  placeholder="Antal platser"
                  required
                  type="number"
                />
                <select className="field" name="shape">
                  <option value="ROUND">Runt</option>
                  <option value="LONG">Långbord</option>
                  <option value="U_SHAPE">U-bord</option>
                  <option value="SQUARE">Fyrkantigt</option>
                </select>
                <SubmitButton pendingLabel="Skapar bord...">
                  Skapa bord
                </SubmitButton>
              </form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Utan sittplats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2">
                {unseatedGuests.length === 0 ? (
                  <p className="text-sm leading-6 text-[var(--muted-foreground)]">
                    Alla gäster som finns i listan har sittplats, eller så är
                    gästlistan ännu tom.
                  </p>
                ) : (
                  unseatedGuests.map((guest) => (
                    <p
                      className="rounded-md border border-[var(--border)] px-3 py-2 text-sm"
                      key={guest.id}
                    >
                      {guest.firstName} {guest.lastName}
                    </p>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
}
