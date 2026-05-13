import { ForbiddenError } from "@/lib/auth/errors";
import { db } from "@/lib/db";

type AcceptInvitationInput = {
  token: string;
  userId: string;
};

export async function acceptInvitation({
  token,
  userId,
}: AcceptInvitationInput) {
  const invitation = await db.invitation.findUnique({
    where: {
      token,
    },
  });

  if (!invitation) {
    throw new ForbiddenError("Inbjudan finns inte eller har redan använts.");
  }

  if (invitation.expiresAt < new Date()) {
    throw new ForbiddenError("Inbjudan har gått ut.");
  }

  return db.$transaction(async (tx) => {
    const member = await tx.weddingMember.upsert({
      where: {
        userId_weddingId: {
          userId,
          weddingId: invitation.weddingId,
        },
      },
      create: {
        userId,
        weddingId: invitation.weddingId,
        role: invitation.role,
        invitedById: invitation.invitedById,
        acceptedAt: new Date(),
      },
      update: {
        role: invitation.role,
        invitedById: invitation.invitedById,
        acceptedAt: new Date(),
      },
    });

    await tx.invitation.delete({
      where: {
        id: invitation.id,
      },
    });

    return member;
  });
}
