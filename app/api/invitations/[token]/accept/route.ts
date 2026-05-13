import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { withApiErrorHandler } from "@/lib/api/errors";
import { NotAuthenticatedError } from "@/lib/auth/errors";
import { acceptInvitation } from "@/lib/invitations/accept-invitation";

interface AcceptInvitationRouteContext {
  params: Promise<{
    token: string;
  }>;
}

export const POST = withApiErrorHandler(
  async (_request, context: AcceptInvitationRouteContext) => {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      throw new NotAuthenticatedError();
    }

    const { token } = await context.params;
    const member = await acceptInvitation({
      token,
      userId,
    });

    return NextResponse.json({
      member: {
        id: member.id,
        weddingId: member.weddingId,
        role: member.role,
      },
    });
  },
);
