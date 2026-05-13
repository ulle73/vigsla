import { describe, expect, it } from "vitest";

import { onboardingCompletionSchema } from "./schema";

describe("onboarding completion schema", () => {
  it("normalizes production onboarding fields", () => {
    const result = onboardingCompletionSchema.parse({
      guestCountEstimate: "96",
      venueName: " Stadshuset ",
      city: " Stockholm ",
      budgetTotalSek: "140000",
      priorities: ["mat", "foto", ""],
      styleTags: "modern, trädgård, ",
      language: "sv",
    });

    expect(result).toEqual({
      guestCountEstimate: 96,
      venueName: "Stadshuset",
      city: "Stockholm",
      budgetTotalCents: 14_000_000,
      priorities: ["mat", "foto"],
      styleTags: ["modern", "trädgård"],
      language: "sv",
    });
  });
});
