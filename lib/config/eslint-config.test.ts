import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("eslint config", () => {
  it("ignores generated build and dependency output", () => {
    const config = readFileSync("eslint.config.mjs", "utf8");

    expect(config).toContain(".next/**");
    expect(config).toContain("node_modules/**");
    expect(config).toContain("coverage/**");
    expect(config).toContain("next-env.d.ts");
  });
});
