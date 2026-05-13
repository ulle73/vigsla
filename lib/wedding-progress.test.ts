import { describe, expect, it } from "vitest";

import { getModuleStatuses, getNextWeddingAction } from "./wedding-progress";

describe("wedding progress", () => {
  it("prioritizes onboarding before module work", () => {
    expect(
      getNextWeddingAction({
        onboardingCompleted: false,
        budgetCategoryCount: 0,
        guestCount: 0,
        tableCount: 0,
        openTaskCount: 0,
        documentCount: 0,
        vendorCount: 0,
      }),
    ).toMatchObject({
      href: "onboarding",
      title: "Slutför onboarding",
    });
  });

  it("moves the couple through the core planning order", () => {
    const base = {
      onboardingCompleted: true,
      budgetCategoryCount: 6,
      guestCount: 0,
      tableCount: 0,
      openTaskCount: 12,
      documentCount: 0,
      vendorCount: 0,
    };

    expect(getNextWeddingAction(base)).toMatchObject({
      href: "gaster",
      title: "Lägg in gäster",
    });

    expect(getNextWeddingAction({ ...base, guestCount: 52 })).toMatchObject({
      href: "bordsplacering",
      title: "Skapa bord",
    });

    expect(
      getNextWeddingAction({ ...base, guestCount: 52, tableCount: 7 }),
    ).toMatchObject({
      href: "dokument",
      title: "Skapa första dokumentet",
    });
  });

  it("marks modules as ready, active or missing data", () => {
    const statuses = getModuleStatuses({
      onboardingCompleted: true,
      budgetCategoryCount: 6,
      guestCount: 42,
      tableCount: 0,
      openTaskCount: 0,
      documentCount: 0,
      vendorCount: 1,
    });

    expect(statuses.map((status) => [status.href, status.status])).toEqual([
      ["budget", "klar"],
      ["gaster", "pågår"],
      ["bordsplacering", "saknar data"],
      ["checklista", "klar"],
      ["dokument", "saknar data"],
      ["leverantorer", "pågår"],
    ]);
  });
});
