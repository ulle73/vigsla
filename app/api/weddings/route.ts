import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { NotAuthenticatedError } from "@/lib/auth/errors";
import { withApiErrorHandler } from "@/lib/api/errors";
import { db } from "@/lib/db";
import {
  buildCoupleNames,
  onboardingStepOneSchema,
  weddingDateFromInput,
} from "@/lib/onboarding/schema";

export const POST = withApiErrorHandler(async (request) => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    throw new NotAuthenticatedError();
  }

  const input = onboardingStepOneSchema.parse(await request.json());
  const wedding = await db.wedding.create({
    data: {
      coupleNames: buildCoupleNames(input),
      weddingDate: weddingDateFromInput(input),
      members: {
        create: {
          userId,
          role: "OWNER",
          acceptedAt: new Date(),
        },
      },
    },
    select: {
      id: true,
      coupleNames: true,
      weddingDate: true,
    },
  });

  return NextResponse.json({ wedding }, { status: 201 });
});
