import { signInWithEmailAction } from "./actions";

interface LoginPageProps {
  searchParams?: Promise<{
    callbackUrl?: string;
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const showValidationError = params?.error === "validation";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl font-semibold">Logga in</h1>
      <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
        Ange din e-postadress så skickar vi en säker inloggningslänk.
      </p>
      {showValidationError ? (
        <p className="mt-6 rounded-md border border-[var(--border)] bg-white p-4 text-sm">
          Ange en giltig e-postadress och försök igen.
        </p>
      ) : null}
      <form action={signInWithEmailAction} className="mt-8 grid gap-4">
        <input name="callbackUrl" type="hidden" value={params?.callbackUrl} />
        <label className="grid gap-2 text-sm font-medium" htmlFor="email">
          E-post
          <input
            className="min-h-11 rounded-md border border-[var(--border)] bg-white px-3"
            id="email"
            name="email"
            placeholder="namn@example.com"
            required
            type="email"
          />
        </label>
        <button
          className="min-h-11 rounded-md bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)]"
          type="submit"
        >
          Skicka magic link
        </button>
      </form>
    </main>
  );
}
