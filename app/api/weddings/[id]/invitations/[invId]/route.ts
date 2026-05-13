import { NextResponse } from "next/server";

import { withApiErrorHandler } from "@/lib/api/errors";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";

interface InvitationRouteContext {
  params: Promise<{
    id: string;
    invId: string;
  }>;
}

export const DELETE = withApiErrorHandler(
  async (_request, context: InvitationRouteContext) => {
    const { id, invId } = await context.params;
    await requireWeddingAccess(id, {
      resource: "invitations",
      action: "delete",
    });

    const invitation = await db.invitation.findFirst({
      where: {
        id: invId,
        weddingId: id,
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

    return NextResponse.json({ ok: true });
  },
);
