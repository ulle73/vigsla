import { OnboardingStepOneForm } from "./onboarding-step-one-form";

interface OnboardingPageProps {
  searchParams?: Promise<{
    error?: string;
  }>;
}

export default async function OnboardingPage({
  searchParams,
}: OnboardingPageProps) {
  const params = await searchParams;
  const showValidationError = params?.error === "validation";

  return (
    <section className="max-w-2xl">
      <p className="text-sm font-medium text-[var(--primary)]">Onboarding</p>
      <h1 className="mt-2 text-3xl font-semibold">Skapa ert bröllop</h1>
      <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
        Börja med namnen och datumet. Datumet kan lämnas tomt och fyllas i
        senare.
      </p>

      {showValidationError ? (
        <p className="mt-6 rounded-md border border-[var(--border)] bg-white p-4 text-sm">
          Kontrollera namnen och datumet och försök igen.
        </p>
      ) : null}

      <OnboardingStepOneForm />
    </section>
  );
}
