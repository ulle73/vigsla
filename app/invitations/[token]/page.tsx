import { db } from "@/lib/db";

import { acceptInvitationAction } from "./actions";

interface InvitationPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function InvitationPage({ params }: InvitationPageProps) {
  const { token } = await params;
  const invitation = await db.invitation.findUnique({
    where: {
      token,
    },
    include: {
      wedding: {
        select: {
          coupleNames: true,
          weddingDate: true,
        },
      },
    },
  });

  const isExpired = invitation ? invitation.expiresAt < new Date() : false;

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      {!invitation || isExpired ? (
        <>
          <h1 className="text-3xl font-semibold">Inbjudan kan inte användas</h1>
          <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
            Den kan ha gått ut eller redan accepterats.
          </p>
        </>
      ) : (
        <>
          <p className="text-sm font-medium text-[var(--primary)]">
            Inbjudan
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            {invitation.wedding.coupleNames}
          </h1>
          <p className="mt-3 leading-7 text-[var(--muted-foreground)]">
            Du har blivit inbjuden som {invitation.role.toLowerCase()}.
          </p>
          <form action={acceptInvitationAction} className="mt-8">
            <input name="token" type="hidden" value={token} />
            <button
              className="min-h-11 rounded-md bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)]"
              type="submit"
            >
              Acceptera inbjudan
            </button>
          </form>
        </>
      )}
    </main>
  );
}
