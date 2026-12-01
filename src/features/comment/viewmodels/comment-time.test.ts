import { expect, test } from "bun:test";

import { dayjs } from "@/common/lib/dayjs";

import { formatCommentTime } from "./comment-time";

const now = dayjs.utc("2026-11-30T12:00:00Z").locale("ko");
const format = (createdAt: string) =>
  formatCommentTime(dayjs.utc(createdAt).locale("ko"), now);

test("shows how long ago within a day, then the date", () => {
  expect(format("2026-11-30T09:00:00Z")).toBe("3시간 전");
  expect(format("2026-11-29T11:00:00Z")).toBe("2026.11.29");
});

test("a comment from a clock ahead of the reader's is not in the future", () => {
  expect(format("2026-11-30T12:00:20Z")).toBe("몇 초 전");
});
