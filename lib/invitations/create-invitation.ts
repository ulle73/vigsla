import { randomBytes } from "node:crypto";

import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";

import type { InvitationInput } from "./schema";

const INVITATION_TTL_DAYS = 14;

type CreateInvitationInput = {
  weddingId: string;
  invitedById: string;
  input: InvitationInput;
};

export async function createInvitation({
  weddingId,
  invitedById,
  input,
}: CreateInvitationInput) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(
    Date.now() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  const invitation = await db.$transaction(async (tx) => {
    const existingInvitations = await tx.invitation.findMany({
      where: {
        weddingId,
        email: input.email,
      },
      select: {
        id: true,
      },
    });

    for (const existingInvitation of existingInvitations) {
      await tx.invitation.delete({
        where: {
          id: existingInvitation.id,
        },
      });
    }

    return tx.invitation.create({
      data: {
        weddingId,
        invitedById,
        email: input.email,
        proposedName: input.proposedName,
        role: input.role,
        token,
        expiresAt,
      },
      include: {
        wedding: {
          select: {
            coupleNames: true,
          },
        },
      },
    });
  });

  await sendInvitationEmail(invitation.email, invitation.token, {
    coupleNames: invitation.wedding.coupleNames,
    role: invitation.role,
  });

  return invitation;
}

async function sendInvitationEmail(
  to: string,
  token: string,
  details: {
    coupleNames: string;
    role: string;
  },
) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.AUTH_URL ??
    "http://localhost:3000";
  const invitationUrl = `${appUrl}/invitations/${token}`;
  const coupleNames = escapeHtml(details.coupleNames);
  const role = escapeHtml(details.role);

  await sendEmail({
    to,
    subject: `Inbjudan till ${details.coupleNames}`,
    html: `
      <p>Du har blivit inbjuden till ${coupleNames} i Bröllopsplattform.</p>
      <p>Roll: ${role}</p>
      <p><a href="${invitationUrl}">Acceptera inbjudan</a></p>
    `,
    text: `Du har blivit inbjuden till ${details.coupleNames}. Roll: ${details.role}. Acceptera: ${invitationUrl}`,
  });
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
