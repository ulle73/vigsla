"use server";

import { revalidatePath } from "next/cache";

import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";
import { createInvitation } from "@/lib/invitations/create-invitation";
import { invitationInputSchema } from "@/lib/invitations/schema";

export async function createInvitationAction(formData: FormData) {
  const weddingId = String(formData.get("weddingId") ?? "");
  const access = await requireWeddingAccess(weddingId, {
    resource: "invitations",
    action: "create",
  });

  const input = invitationInputSchema.parse({
    email: formData.get("email"),
    proposedName: formData.get("proposedName"),
    role: formData.get("role"),
  });

  await createInvitation({
    weddingId,
    invitedById: access.userId,
    input,
  });

  revalidatePath(`/app/${weddingId}/installningar/medarbetare`);
}

export async function revokeInvitationAction(formData: FormData) {
  const weddingId = String(formData.get("weddingId") ?? "");
  const invitationId = String(formData.get("invitationId") ?? "");

  await requireWeddingAccess(weddingId, {
    resource: "invitations",
    action: "delete",
  });

  const invitation = await db.invitation.findFirst({
    where: {
      id: invitationId,
      weddingId,
    },
    select: {
      id: true,
    },
  });

  if (invitation) {
    await db.invitation.delete({
      where: {
        id: invitation.id,
      },
    });
  }

  revalidatePath(`/app/${weddingId}/installningar/medarbetare`);
}
