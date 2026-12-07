import { describe, expect, test } from "bun:test";

import { legacyPath } from "./legacy-path";

const path = (query: string, noticeIds: number[] = []) =>
  legacyPath(new URLSearchParams(query), noticeIds);

describe("legacyPath", () => {
  test("sends a post id to its article", () => {
    expect(path("?p=7806")).toBe("/article/7806");
  });

  test("sends a notice id to its notice", () => {
    expect(path("?p=12", [3, 12])).toBe("/notice/12");
  });

  test("drops the other params", () => {
    expect(path("?utm_source=mail&p=7806&lang=ko")).toBe("/article/7806");
  });

  test("ignores a missing or invalid id", () => {
    expect(path("")).toBeNull();
    expect(path("?s=gist")).toBeNull();
    expect(path("?p=")).toBeNull();
    expect(path("?p=abc")).toBeNull();
    expect(path("?p=12abc")).toBeNull();
    expect(path("?p=0")).toBeNull();
    expect(path("?p=-5")).toBeNull();
    expect(path("?p=1.5")).toBeNull();
  });
});
