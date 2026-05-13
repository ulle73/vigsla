import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeddingNav } from "@/components/wedding-nav";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import {
  PASS_PRICE_CENTS,
  PLAN_LIMITS,
  PREMIUM_MONTHLY_PRICE_CENTS,
} from "@/lib/billing/limits";
import { formatSek } from "@/lib/format";

interface BillingPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function BillingPage({ params }: BillingPageProps) {
  const { weddingId } = await params;
  const { wedding } = await requireWeddingAccess(weddingId, {
    resource: "billing",
  });
  const current = PLAN_LIMITS[wedding.planTier];

  return (
    <section className="grid gap-8">
      <WeddingNav weddingId={weddingId} />
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">Betalning</p>
        <h1 className="mt-2 text-3xl font-semibold">
          Nuvarande plan: {wedding.planTier}
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <PlanCard
          current={wedding.planTier === "FREE"}
          name="Free"
          price="0 kr"
          text={`${PLAN_LIMITS.FREE.guests} gäster, ${PLAN_LIMITS.FREE.aiGenerations} AI-genereringar, ingen PDF-export.`}
        />
        <PlanCard
          current={wedding.planTier === "PASS"}
          name="Wedding Pass"
          price={formatSek(PASS_PRICE_CENTS)}
          text={`${PLAN_LIMITS.PASS.guests} gäster, PDF-export och högre AI-kvot för ett bröllop.`}
        />
        <PlanCard
          current={wedding.planTier === "PREMIUM"}
          name="Premium"
          price={`${formatSek(PREMIUM_MONTHLY_PRICE_CENTS)} / mån`}
          text={`${PLAN_LIMITS.PREMIUM.guests} gäster, PDF-export och prioriterade AI-kvoter.`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aktiva gränser</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm md:grid-cols-3">
            <div>
              <dt className="text-[var(--muted-foreground)]">Gäster</dt>
              <dd className="mt-1 text-xl font-semibold">{current.guests}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">
                AI-genereringar
              </dt>
              <dd className="mt-1 text-xl font-semibold">
                {current.aiGenerations}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted-foreground)]">PDF-export</dt>
              <dd className="mt-1 text-xl font-semibold">
                {current.pdfExport ? "Ingår" : "Ingår inte"}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </section>
  );
}

function PlanCard({
  current,
  name,
  price,
  text,
}: {
  current: boolean;
  name: string;
  price: string;
  text: string;
}) {
  return (
    <Card
      className={current ? "border-[var(--primary)] bg-[var(--surface)]" : ""}
    >
      <CardHeader>
        <CardTitle>{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{price}</p>
        <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
          {text}
        </p>
        {current ? (
          <p className="mt-4 text-sm font-medium">Aktiv plan</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
