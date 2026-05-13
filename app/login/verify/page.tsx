export default function VerifyLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl font-semibold">Kolla din inkorg</h1>
      <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
        När Resend är inkopplat skickas en magic link härifrån.
      </p>
    </main>
  );
}
