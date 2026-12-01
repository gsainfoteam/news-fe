import { describe, expect, test } from "bun:test";

import { applyChange, getCoveringSection } from "./subscriptions";

describe("applyChange", () => {
  test("adds and removes one category", () => {
    const added = applyChange(["CAMPUS"], {
      category: "CULTURE",
      subscribed: true,
    });
    expect(added).toEqual(["CAMPUS", "CULTURE"]);
    expect(
      applyChange(added, { category: "CAMPUS", subscribed: false }),
    ).toEqual(["CULTURE"]);
  });

  test("changes nothing when the server already agrees", () => {
    expect(
      applyChange(["CAMPUS"], { category: "CAMPUS", subscribed: true }),
    ).toEqual(["CAMPUS"]);
    expect(
      applyChange(["CAMPUS"], { category: "CULTURE", subscribed: false }),
    ).toEqual(["CAMPUS"]);
  });
});

describe("getCoveringSection", () => {
  test("a section covers its sub-categories", () => {
    expect(getCoveringSection(["OPINION"], "CARTOON")).toBe("OPINION");
    expect(getCoveringSection(["OPINION", "CARTOON"], "CARTOON")).toBe(
      "OPINION",
    );
  });

  test("a section doesn't cover itself or another section's sub-category", () => {
    expect(getCoveringSection(["OPINION"], "OPINION")).toBeUndefined();
    expect(getCoveringSection(["OPINION"], "ACADEMIC")).toBeUndefined();
  });

  test("sub-categories don't cover their section or each other", () => {
    const all = ["ACADEMIC", "RESEARCH"] as const;
    expect(getCoveringSection(all, "ACADEMIC_RESEARCH")).toBeUndefined();
    expect(getCoveringSection(["ACADEMIC"], "RESEARCH")).toBeUndefined();
  });
});
