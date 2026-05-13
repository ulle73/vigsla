import { NextResponse } from "next/server";

import { withApiErrorHandler } from "@/lib/api/errors";
import { requireWeddingAccess } from "@/lib/auth/wedding";

interface WeddingRouteContext {
  params: Promise<{
    id: string;
  }>;
}

export const GET = withApiErrorHandler(
  async (_request, context: WeddingRouteContext) => {
    const { id } = await context.params;
    const { wedding, role } = await requireWeddingAccess(id, {
      resource: "wedding",
    });

    return NextResponse.json({
      wedding: {
        id: wedding.id,
        coupleNames: wedding.coupleNames,
        weddingDate: wedding.weddingDate,
        venueName: wedding.venueName,
        guestCountEstimate: wedding.guestCountEstimate,
        budgetTotalCents: wedding.budgetTotalCents,
        currency: wedding.currency,
        language: wedding.language,
        styleTags: wedding.styleTags,
        planTier: wedding.planTier,
        onboardingCompletedAt: wedding.onboardingCompletedAt,
        role,
      },
    });
  },
);
