import Link from "next/link";

import { SubmitButton } from "@/components/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { WeddingNav } from "@/components/wedding-nav";

import { completeOnboardingAction } from "../actions";

interface WeddingOnboardingPageProps {
  params: Promise<{
    weddingId: string;
  }>;
  searchParams?: Promise<{
    step?: string;
  }>;
}

export default async function WeddingOnboardingPage({
  params,
  searchParams,
}: WeddingOnboardingPageProps) {
  const { weddingId } = await params;
  const query = await searchParams;
  const { wedding } = await requireWeddingAccess(weddingId, {
    resource: "wedding",
  });
  const action = completeOnboardingAction.bind(null, weddingId);
  const styleTags = Array.isArray(wedding.styleTags)
    ? wedding.styleTags.join(", ")
    : "";
  const steps = [
    {
      label: "Grunddata",
      complete: Boolean(wedding.guestCountEstimate && wedding.venueName),
    },
    {
      label: "Budgetram",
      complete: wedding.budgetTotalCents > 0,
    },
    {
      label: "Prioriteringar",
      complete: styleTags.length > 0,
    },
    {
      label: "Första planering",
      complete: Boolean(wedding.onboardingCompletedAt),
    },
  ];

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">
          Planeringsstart {query?.step ? `· steg ${query.step}` : ""}
        </p>
        <h1 className="mt-2 text-3xl font-semibold">{wedding.coupleNames}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--muted-foreground)]">
          Svara på kärnfrågorna en gång. När du sparar skapas första budgeten,
          checklistan och körschemat direkt i arbetsytan.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="grid content-start gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="grid gap-3 text-sm">
                {steps.map((step, index) => (
                  <li className="flex items-center gap-3" key={step.label}>
                    <span className="flex size-7 items-center justify-center rounded-md border border-[var(--border)] bg-white text-xs font-medium">
                      {step.complete ? "✓" : index + 1}
                    </span>
                    <span
                      className={
                        step.complete
                          ? "text-[var(--foreground)]"
                          : "text-[var(--muted-foreground)]"
                      }
                    >
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Det här skapas</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 text-sm leading-6 text-[var(--muted-foreground)]">
                <li>Budgetkategorier med poster i kronor</li>
                <li>Checklista sorterad efter veckor före vigseln</li>
                <li>Körschema med tider, längd och målgrupp</li>
              </ul>
            </CardContent>
          </Card>
        </aside>

        <Card>
          <CardHeader>
            <CardTitle>Grunddata för planeringen</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={action} className="grid gap-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="guestCountEstimate"
                  >
                    Gästantal
                  </label>
                  <input
                    className="field"
                    defaultValue={wedding.guestCountEstimate || 80}
                    id="guestCountEstimate"
                    min="0"
                    name="guestCountEstimate"
                    required
                    type="number"
                  />
                </div>
                <div className="grid gap-2">
                  <label
                    className="text-sm font-medium"
                    htmlFor="budgetTotalSek"
                  >
                    Total budget i kronor
                  </label>
                  <input
                    className="field"
                    defaultValue={
                      wedding.budgetTotalCents > 0
                        ? Math.round(wedding.budgetTotalCents / 100)
                        : 140000
                    }
                    id="budgetTotalSek"
                    min="0"
                    name="budgetTotalSek"
                    required
                    type="number"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="venueName">
                    Plats eller lokal
                  </label>
                  <input
                    className="field"
                    defaultValue={wedding.venueName ?? ""}
                    id="venueName"
                    name="venueName"
                    placeholder="Stadshuset"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="city">
                    Ort
                  </label>
                  <input
                    className="field"
                    defaultValue={wedding.venueAddress ?? ""}
                    id="city"
                    name="city"
                    placeholder="Stockholm"
                  />
                </div>
              </div>

              <fieldset className="grid gap-3">
                <legend className="text-sm font-medium">
                  Toppprioriteringar
                </legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {["mat", "foto", "lokal", "musik", "blommor", "kläder"].map(
                    (priority) => (
                      <label
                        className="flex min-h-11 items-center gap-2 rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
                        key={priority}
                      >
                        <input
                          name="priorities"
                          type="checkbox"
                          value={priority}
                        />
                        {priority}
                      </label>
                    ),
                  )}
                </div>
              </fieldset>

              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="styleTags">
                  Stilord
                </label>
                <input
                  className="field"
                  defaultValue={styleTags}
                  id="styleTags"
                  name="styleTags"
                  placeholder="modern, trädgård, varm"
                />
                <p className="text-sm leading-6 text-[var(--muted-foreground)]">
                  Separera med kommatecken. Orden används för att anpassa de
                  första förslagen.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5">
                <SubmitButton
                  className="w-full sm:w-fit"
                  pendingLabel="Skapar planering..."
                >
                  Spara och skapa planering
                </SubmitButton>
                <Link
                  className="button-secondary w-full sm:w-fit"
                  href={`/app/${weddingId}/oversikt`}
                >
                  Till översikt
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
