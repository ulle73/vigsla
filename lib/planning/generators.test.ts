import { describe, expect, it } from "vitest";

import {
  generateBudgetPlan,
  generateChecklistPlan,
  generateTimelinePlan,
} from "./generators";

describe("planning generators", () => {
  it("generates budget categories that sum exactly to the requested total", () => {
    const plan = generateBudgetPlan({
      budgetTotalCents: 140_000_00,
      guestCount: 96,
      priorities: ["mat", "foto", "musik"],
      styleTags: ["modern", "trädgård"],
    });

    const total = plan.categories.reduce(
      (sum, category) => sum + category.plannedCents,
      0,
    );

    expect(total).toBe(140_000_00);
    expect(plan.categories.length).toBeGreaterThanOrEqual(6);
    expect(plan.categories.every((category) => category.items.length > 0)).toBe(
      true,
    );
  });

  it("generates a Swedish checklist with at least 20 actionable tasks", () => {
    const tasks = generateChecklistPlan({
      weddingDate: new Date("2027-06-12T12:00:00.000Z"),
      guestCount: 80,
      venueName: "Stadshuset",
    });

    expect(tasks).toHaveLength(20);
    expect(tasks[0]?.title).toContain("budget");
    expect(tasks.every((task) => task.title.length > 8)).toBe(true);
  });

  it("generates timeline events sorted by start time", () => {
    const events = generateTimelinePlan({
      weddingDate: new Date("2027-06-12T12:00:00.000Z"),
      venueName: "Stadshuset",
    });

    const timestamps = events.map((event) => event.startsAt.getTime());
    const sorted = [...timestamps].sort((a, b) => a - b);

    expect(timestamps).toEqual(sorted);
    expect(events[0]).toMatchObject({
      label: "Förberedelser",
      audience: "COUPLE_ONLY",
    });
  });
});
