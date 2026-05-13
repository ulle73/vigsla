import { describe, expect, it } from "vitest";

import { canAddGuest, canExportPdf, canGenerateAi } from "./limits";

describe("plan limits", () => {
  it("enforces free plan limits and unlocks pass access", () => {
    expect(canGenerateAi("FREE", 19)).toBe(true);
    expect(canGenerateAi("FREE", 20)).toBe(false);
    expect(canExportPdf("FREE")).toBe(false);
    expect(canAddGuest("FREE", 50)).toBe(false);

    expect(canGenerateAi("PASS", 200)).toBe(true);
    expect(canExportPdf("PASS")).toBe(true);
    expect(canAddGuest("PASS", 200)).toBe(true);
  });
});
