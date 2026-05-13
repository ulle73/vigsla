import Link from "next/link";

export default function AppHomePage() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-3xl font-semibold">Er arbetsyta</h1>
      <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
        Här börjar den inloggade delen. Nästa steg i Phase 1 är auth,
        onboarding steg 1 och wedding access-kontroller.
      </p>
      <Link
        className="mt-8 inline-flex min-h-11 items-center rounded-md bg-[var(--primary)] px-5 text-sm font-medium text-[var(--primary-foreground)]"
        href="/onboarding"
      >
        Skapa bröllop
      </Link>
    </section>
  );
}
