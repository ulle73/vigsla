import { NextResponse } from "next/server";

import { withApiErrorHandler } from "@/lib/api/errors";
import { requireWeddingAccess } from "@/lib/auth/wedding";
import { db } from "@/lib/db";

interface MembersRouteContext {
  params: Promise<{
    id: string;
  }>;
}

export const GET = withApiErrorHandler(
  async (_request, context: MembersRouteContext) => {
    const { id } = await context.params;
    await requireWeddingAccess(id, {
      resource: "members",
    });

    const members = await db.weddingMember.findMany({
      where: {
        weddingId: id,
        acceptedAt: {
          not: null,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json({
      members: members.map((member) => ({
        id: member.id,
        role: member.role,
        acceptedAt: member.acceptedAt,
        user: member.user,
      })),
    });
  },
);
