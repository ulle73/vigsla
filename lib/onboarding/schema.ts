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

const intFromInput = z.preprocess((value) => {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().replace(/\s/g, "");
  return normalized ? Number.parseInt(normalized, 10) : undefined;
}, z.number().int().min(0));

const optionalTrimmedString = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z.string().min(1).optional(),
);

const stringList = z.preprocess(
  (value) => {
    const values = Array.isArray(value)
      ? value
      : typeof value === "string"
        ? value.split(",")
        : [];

    return values
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  },
  z.array(z.string().min(1)),
);

export const onboardingCompletionSchema = z
  .object({
    guestCountEstimate: intFromInput,
    venueName: optionalTrimmedString,
    city: optionalTrimmedString,
    budgetTotalSek: intFromInput,
    priorities: stringList,
    styleTags: stringList,
    language: z.enum(["sv"]).default("sv"),
  })
  .transform((input) => ({
    guestCountEstimate: input.guestCountEstimate,
    venueName: input.venueName,
    city: input.city,
    budgetTotalCents: input.budgetTotalSek * 100,
    priorities: input.priorities,
    styleTags: input.styleTags,
    language: input.language,
  }));

export type OnboardingCompletionInput = z.infer<
  typeof onboardingCompletionSchema
>;

export function buildCoupleNames(input: OnboardingStepOneInput) {
  return `${input.partnerOneName} & ${input.partnerTwoName}`;
}

export function weddingDateFromInput(input: OnboardingStepOneInput) {
  if (!input.weddingDate) {
    return null;
  }

  return new Date(`${input.weddingDate}T12:00:00.000Z`);
}
