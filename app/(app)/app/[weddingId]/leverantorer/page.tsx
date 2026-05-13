import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";
import { vendorCategories } from "@/lib/planning/generators";

import { addVendorAction } from "../actions";

interface VendorsPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function VendorsPage({ params }: VendorsPageProps) {
  const { weddingId } = await params;
  await requireWeddingAccess(weddingId, { resource: "vendors" });
  const vendors = await db.vendor.findMany({
    where: { weddingId, deletedAt: null },
    orderBy: { createdAt: "asc" },
  });
  const addAction = addVendorAction.bind(null, weddingId);

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">
          Leverantörer
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          {vendors.length} kontakter
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-3">
          {vendors.length === 0 ? (
            <EmptyState
              description="Samla namn, status, kontaktuppgifter och anteckningar innan ni börjar jämföra offerter och avtal."
              title="Inga leverantörer är sparade"
            />
          ) : (
            vendors.map((vendor) => (
              <Card key={vendor.id}>
                <CardHeader>
                  <div className="flex flex-wrap justify-between gap-3">
                    <CardTitle>{vendor.name}</CardTitle>
                    <span className="text-sm text-[var(--muted-foreground)]">
                      {vendor.status.toLowerCase()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <dl className="grid gap-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--muted-foreground)]">
                        Kategori
                      </dt>
                      <dd>{vendor.category.toLowerCase()}</dd>
                    </div>
                    {vendor.contactEmail ? (
                      <div className="flex justify-between gap-4">
                        <dt className="text-[var(--muted-foreground)]">
                          E-post
                        </dt>
                        <dd>{vendor.contactEmail}</dd>
                      </div>
                    ) : null}
                    {vendor.contactPhone ? (
                      <div className="flex justify-between gap-4">
                        <dt className="text-[var(--muted-foreground)]">
                          Telefon
                        </dt>
                        <dd>{vendor.contactPhone}</dd>
                      </div>
                    ) : null}
                  </dl>
                  {vendor.notes ? (
                    <p className="mt-4 text-sm leading-6 text-[var(--muted-foreground)]">
                      {vendor.notes}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ny leverantör</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={addAction} className="grid gap-3">
              <input
                className="field"
                name="name"
                placeholder="Namn"
                required
              />
              <select className="field" name="category">
                {vendorCategories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              <select className="field" name="status">
                <option value="RESEARCHING">Undersöker</option>
                <option value="CONTACTED">Kontaktad</option>
                <option value="QUOTED">Offert</option>
                <option value="BOOKED">Bokad</option>
                <option value="DECLINED">Avböjd</option>
              </select>
              <input
                className="field"
                name="contactName"
                placeholder="Kontaktperson"
              />
              <input
                className="field"
                name="contactEmail"
                placeholder="E-post"
                type="email"
              />
              <input
                className="field"
                name="contactPhone"
                placeholder="Telefon"
              />
              <input className="field" name="website" placeholder="Webbplats" />
              <textarea
                className="field min-h-24"
                name="notes"
                placeholder="Anteckningar"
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
