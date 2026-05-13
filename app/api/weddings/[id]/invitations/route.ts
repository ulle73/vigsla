import { NextResponse } from "next/server";

import { withApiErrorHandler } from "@/lib/api/errors";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { createInvitation } from "@/lib/invitations/create-invitation";
import { invitationInputSchema } from "@/lib/invitations/schema";

interface InvitationsRouteContext {
  params: Promise<{
    id: string;
  }>;
}

export const POST = withApiErrorHandler(
  async (request, context: InvitationsRouteContext) => {
    const { id } = await context.params;
    const access = await requireWeddingAccess(id, {
      resource: "invitations",
      action: "create",
    });

    const input = invitationInputSchema.parse(await request.json());
    const invitation = await createInvitation({
      weddingId: id,
      invitedById: access.userId,
      input,
    });

    return NextResponse.json(
      {
        invitation: {
          id: invitation.id,
          email: invitation.email,
          role: invitation.role,
          expiresAt: invitation.expiresAt,
        },
      },
      { status: 201 },
    );
  },
);
