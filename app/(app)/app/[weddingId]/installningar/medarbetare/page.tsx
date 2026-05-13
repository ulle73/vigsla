import { MemberRole } from "@prisma/client";

import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";

import { createInvitationAction, revokeInvitationAction } from "./actions";

interface MembersPageProps {
  params: Promise<{
    weddingId: string;
  }>;
}

export default async function MembersPage({ params }: MembersPageProps) {
  const { weddingId } = await params;
  await requireWeddingAccess(weddingId, {
    resource: "members",
  });

  const [members, invitations] = await Promise.all([
    db.weddingMember.findMany({
      where: {
        weddingId,
        acceptedAt: {
          not: null,
        },
      },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    }),
    db.invitation.findMany({
      where: {
        weddingId,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  return (
    <section className="grid gap-10">
      <div>
        <p className="text-sm font-medium text-[var(--primary)]">
          Inställningar
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Medarbetare</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--muted-foreground)]">
          Bjud in partner, toastmaster eller planner med rätt roll från början.
        </p>
      </div>

      <div className="grid gap-4">
        <h2 className="text-xl font-semibold">Medlemmar</h2>
        <div className="grid gap-3">
          {members.map((member) => (
            <div
              className="rounded-md border border-[var(--border)] bg-white p-4"
              key={member.id}
            >
              <p className="font-medium">
                {member.user.name ?? member.user.email}
              </p>
              <p className="text-sm text-[var(--muted-foreground)]">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </div>

      <form
        action={createInvitationAction}
        className="grid max-w-xl gap-4 rounded-md border border-[var(--border)] bg-white p-5"
      >
        <input name="weddingId" type="hidden" value={weddingId} />
        <h2 className="text-xl font-semibold">Bjud in</h2>
        <label className="grid gap-2 text-sm font-medium" htmlFor="email">
          E-post
          <input
            className="min-h-11 rounded-md border border-[var(--border)] px-3"
            id="email"
            name="email"
            required
            type="email"
          />
        </label>
        <label
          className="grid gap-2 text-sm font-medium"
          htmlFor="proposedName"
        >
          Namn
          <input
            className="min-h-11 rounded-md border border-[var(--border)] px-3"
            id="proposedName"
            name="proposedName"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium" htmlFor="role">
          Roll
          <select
            className="min-h-11 rounded-md border border-[var(--border)] px-3"
            id="role"
            name="role"
          >
            <option value={MemberRole.COLLABORATOR}>Collaborator</option>
            <option value={MemberRole.TOASTMASTER}>Toastmaster</option>
            <option value={MemberRole.VIEWER}>Viewer</option>
          </select>
        </label>
        <button
          className="min-h-11 rounded-md bg-[var(--primary)] px-4 text-sm font-medium text-[var(--primary-foreground)]"
          type="submit"
        >
          Skicka inbjudan
        </button>
      </form>

      {invitations.length ? (
        <div className="grid gap-4">
          <h2 className="text-xl font-semibold">Väntande inbjudningar</h2>
          {invitations.map((invitation) => (
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--border)] bg-white p-4"
              key={invitation.id}
            >
              <div>
                <p className="font-medium">{invitation.email}</p>
                <p className="text-sm text-[var(--muted-foreground)]">
                  {invitation.role}
                </p>
              </div>
              <form action={revokeInvitationAction}>
                <input name="weddingId" type="hidden" value={weddingId} />
                <input
                  name="invitationId"
                  type="hidden"
                  value={invitation.id}
                />
                <button
                  className="min-h-11 rounded-md border border-[var(--border)] px-4 text-sm font-medium"
                  type="submit"
                >
                  Återkalla
                </button>
              </form>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
