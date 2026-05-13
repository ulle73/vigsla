"use server";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  buildCoupleNames,
  onboardingStepOneSchema,
  weddingDateFromInput,
} from "@/lib/onboarding/schema";

export async function createWeddingAction(formData: FormData) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login?callbackUrl=/onboarding");
  }

  const result = onboardingStepOneSchema.safeParse({
    partnerOneName: formData.get("partnerOneName"),
    partnerTwoName: formData.get("partnerTwoName"),
    weddingDate: formData.get("weddingDate"),
  });

  if (!result.success) {
    redirect("/onboarding?error=validation");
  }

  const wedding = await db.wedding.create({
    data: {
      coupleNames: buildCoupleNames(result.data),
      weddingDate: weddingDateFromInput(result.data),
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
    },
  });

  redirect(`/app/${wedding.id}/onboarding?step=2`);
}
