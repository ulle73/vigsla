import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";

import { addHouseholdAction, importGuestsAction } from "../actions";

interface GuestsPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function GuestsPage({ params }: GuestsPageProps) {
  const { weddingId } = await params;
  await requireWeddingAccess(weddingId, { resource: "guests" });
  const households = await db.household.findMany({
    where: { weddingId, deletedAt: null },
    include: {
      guests: {
        where: { deletedAt: null },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  const addAction = addHouseholdAction.bind(null, weddingId);
  const importAction = importGuestsAction.bind(null, weddingId);

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">Gäster</p>
        <h1 className="mt-2 text-3xl font-semibold">
          {households.reduce(
            (sum, household) => sum + household.guests.length,
            0,
          )}{" "}
          gäster
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4">
          {households.length === 0 ? (
            <EmptyState
              description="Gäster grupperas per hushåll så inbjudningar, OSA och bordsplacering kan hållas ihop. Lägg till ett hushåll manuellt eller importera flera rader från kalkylark."
              title="Gästlistan är tom"
            />
          ) : (
            households.map((household) => (
              <Card key={household.id}>
                <CardHeader>
                  <div className="flex flex-wrap justify-between gap-3">
                    <CardTitle>{household.displayName}</CardTitle>
                    <span className="text-sm text-[var(--muted-foreground)]">
                      {household.rsvpStatus.toLowerCase()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    {household.guests.map((guest) => (
                      <div
                        className="rounded-md border border-[var(--border)] p-3"
                        key={guest.id}
                      >
                        <p className="font-medium">
                          {guest.firstName} {guest.lastName}
                        </p>
                        <p className="text-sm text-[var(--muted-foreground)]">
                          {guest.dietaryNotes || "Ingen specialkost noterad"}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <aside className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Nytt hushåll</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={addAction} className="grid gap-3">
                <label className="grid gap-2 text-sm font-medium">
                  Hushåll
                  <input
                    className="field"
                    name="displayName"
                    placeholder="Familjen Svensson"
                    required
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  OSA e-post
                  <input
                    className="field"
                    name="primaryEmail"
                    placeholder="osa@example.com"
                    type="email"
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <label className="grid gap-2 text-sm font-medium">
                    Förnamn
                    <input
                      className="field"
                      name="firstName"
                      placeholder="Anna"
                      required
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    Efternamn
                    <input
                      className="field"
                      name="lastName"
                      placeholder="Svensson"
                    />
                  </label>
                </div>
                <label className="grid gap-2 text-sm font-medium">
                  Specialkost
                  <input
                    className="field"
                    name="dietaryNotes"
                    placeholder="Vegetariskt, allergier"
                  />
                </label>
                <SubmitButton pendingLabel="Lägger till...">
                  Lägg till hushåll
                </SubmitButton>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Importera gäster</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                action={importAction}
                className="grid gap-3"
                encType="multipart/form-data"
              >
                <label className="grid gap-2 text-sm font-medium">
                  CSV-fil
                  <input
                    accept=".csv,text/csv,text/plain"
                    className="field"
                    name="guestFile"
                    type="file"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Eller klistra in rader
                  <textarea
                    className="field min-h-32"
                    name="csv"
                    placeholder="Hushåll,Förnamn,Efternamn,E-post,Specialkost"
                  />
                </label>
                <p className="text-xs leading-5 text-[var(--muted-foreground)]">
                  Kolumner: Hushåll, Förnamn, Efternamn, E-post, Specialkost.
                  Komma och semikolon stöds.
                </p>
                <SubmitButton pendingLabel="Importerar..." variant="secondary">
                  Importera gäster
                </SubmitButton>
              </form>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
}
