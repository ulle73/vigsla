"use server";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { acceptInvitation } from "@/lib/invitations/accept-invitation";

export async function acceptInvitationAction(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect(`/login?callbackUrl=/invitations/${token}`);
  }

  const member = await acceptInvitation({
    token,
    userId,
  });

  redirect(`/app/${member.weddingId}`);
}
