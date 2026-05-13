import type { PlanTier } from "@prisma/client";

export const PLAN_LIMITS = {
  FREE: {
    aiGenerations: 20,
    guests: 50,
    pdfExport: false,
  },
  BASIC: {
    aiGenerations: 80,
    guests: 120,
    pdfExport: true,
  },
  PASS: {
    aiGenerations: 500,
    guests: 300,
    pdfExport: true,
  },
  PREMIUM: {
    aiGenerations: 1_000,
    guests: 500,
    pdfExport: true,
  },
} as const satisfies Record<
  PlanTier,
  {
    aiGenerations: number;
    guests: number;
    pdfExport: boolean;
  }
>;

export const PASS_PRICE_CENTS = 129_000;
export const PREMIUM_MONTHLY_PRICE_CENTS = 19_900;

export function canGenerateAi(planTier: PlanTier, usedThisPeriod: number) {
  return usedThisPeriod < PLAN_LIMITS[planTier].aiGenerations;
}

export function canExportPdf(planTier: PlanTier) {
  return PLAN_LIMITS[planTier].pdfExport;
}

export function canAddGuest(planTier: PlanTier, currentGuestCount: number) {
  return currentGuestCount < PLAN_LIMITS[planTier].guests;
}
