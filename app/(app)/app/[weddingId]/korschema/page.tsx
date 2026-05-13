import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

import { addTimelineEventAction } from "../actions";

interface TimelinePageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function TimelinePage({ params }: TimelinePageProps) {
  const { weddingId } = await params;
  await requireWeddingAccess(weddingId, { resource: "timeline" });
  const events = await db.timelineEvent.findMany({
    where: { weddingId },
    orderBy: [{ startsAt: "asc" }, { sortOrder: "asc" }],
  });
  const addAction = addTimelineEventAction.bind(null, weddingId);

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">Körschema</p>
        <h1 className="mt-2 text-3xl font-semibold">
          {events.length} händelser
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-3">
          {events.length === 0 ? (
            <EmptyState
              description="Kör onboarding för att skapa ett första schema, eller lägg till händelser manuellt när tiderna börjar bli klara."
              title="Körschemat är tomt"
            />
          ) : (
            events.map((event) => (
              <Card key={event.id}>
                <CardHeader>
                  <div className="flex flex-wrap justify-between gap-3">
                    <CardTitle>{event.label}</CardTitle>
                    <span className="text-sm text-[var(--muted-foreground)]">
                      {formatDateTime(event.startsAt)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-[var(--muted-foreground)]">
                    {event.description}
                  </p>
                  <p className="mt-3 text-sm">
                    {event.durationMin} min · {event.audience.toLowerCase()}
                    {event.location ? ` · ${event.location}` : ""}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ny händelse</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={addAction} className="grid gap-3">
              <input
                className="field"
                name="label"
                placeholder="Titel"
                required
              />
              <textarea
                className="field min-h-24"
                name="description"
                placeholder="Beskrivning"
              />
              <input
                className="field"
                name="startsAt"
                required
                type="datetime-local"
              />
              <input
                className="field"
                min="1"
                name="durationMin"
                placeholder="Minuter"
                type="number"
              />
              <select className="field" name="audience">
                <option value="ALL">Alla</option>
                <option value="GUESTS">Gäster</option>
                <option value="WEDDING_PARTY">Brudfölje</option>
                <option value="VENDORS">Leverantörer</option>
                <option value="COUPLE_ONLY">Endast paret</option>
              </select>
              <input className="field" name="location" placeholder="Plats" />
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
