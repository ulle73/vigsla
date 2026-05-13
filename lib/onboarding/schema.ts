import { z } from "zod";

const dateInput = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ange datum i formatet YYYY-MM-DD.")
    .optional(),
);

export const onboardingStepOneSchema = z.object({
  partnerOneName: z.string().trim().min(1, "Ange första namnet."),
  partnerTwoName: z.string().trim().min(1, "Ange andra namnet."),
  weddingDate: dateInput,
});

export type OnboardingStepOneInput = z.infer<typeof onboardingStepOneSchema>;

export function buildCoupleNames(input: OnboardingStepOneInput) {
  return `${input.partnerOneName} & ${input.partnerTwoName}`;
}

export function weddingDateFromInput(input: OnboardingStepOneInput) {
  if (!input.weddingDate) {
    return null;
  }

  return new Date(`${input.weddingDate}T12:00:00.000Z`);
}
