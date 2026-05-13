import { generateBudgetPlan } from "@/lib/planning/generators";
import { formatSek } from "@/lib/format";

interface BudgetToolPageProps {
  searchParams?: Promise<{
    budget?: string;
    guests?: string;
    style?: string;
  }>;
}

export default async function BudgetToolPage({
  searchParams,
}: BudgetToolPageProps) {
  const params = await searchParams;
  const budget = parseIntParam(params?.budget, 140000);
  const guests = parseIntParam(params?.guests, 80);
  const styleTags = params?.style ? params.style.split(",") : ["modern"];
  const plan = generateBudgetPlan({
    budgetTotalCents: budget * 100,
    guestCount: guests,
    priorities: ["mat", "foto"],
    styleTags,
  });

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-16">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-semibold">Bröllopsbudget</h1>
        <p className="mt-4 leading-7 text-[var(--muted-foreground)]">
          Räkna fram en första svensk budgetfördelning. Resultatet sparas inte
          förrän du skapar ett Vigsla-projekt.
        </p>
      </div>

      <form className="grid gap-3 rounded-lg border border-[var(--border)] p-6 md:grid-cols-[1fr_1fr_1fr_auto]">
        <input
          className="field"
          defaultValue={budget}
          min="0"
          name="budget"
          type="number"
        />
        <input
          className="field"
          defaultValue={guests}
          min="0"
          name="guests"
          type="number"
        />
        <input
          className="field"
          defaultValue={styleTags.join(", ")}
          name="style"
        />
        <button className="button-primary" type="submit">
          Beräkna
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {plan.categories.map((category) => (
          <article
            className="rounded-lg border border-[var(--border)] bg-white p-6"
            key={category.name}
          >
            <div className="flex justify-between gap-4">
              <h2 className="font-semibold">{category.name}</h2>
              <p className="font-medium">{formatSek(category.plannedCents)}</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
              {category.rationale}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}

function parseIntParam(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}
