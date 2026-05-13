import { describe, expect, it } from "vitest";

import { canAccessWeddingResource } from "./permissions";

describe("canAccessWeddingResource", () => {
  it("allows owners to manage billing", () => {
    expect(canAccessWeddingResource("OWNER", "billing", "manage")).toBe(true);
  });

  it("hides billing from collaborators", () => {
    expect(canAccessWeddingResource("COLLABORATOR", "billing", "read")).toBe(
      false,
    );
  });

  it("lets toastmasters edit timeline but not budget", () => {
    expect(canAccessWeddingResource("TOASTMASTER", "timeline", "update")).toBe(
      true,
    );
    expect(canAccessWeddingResource("TOASTMASTER", "budget", "read")).toBe(
      false,
    );
  });

  it("respects per-member overrides", () => {
    expect(
      canAccessWeddingResource("VIEWER", "guests", "update", {
        guests: "edit",
      }),
    ).toBe(true);
  });
});
