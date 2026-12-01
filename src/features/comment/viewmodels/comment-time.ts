import { type Dayjs } from "dayjs";

export function formatCommentTime(createdAt: Dayjs, now: Dayjs) {
  if (now.diff(createdAt, "hour") >= 24) return createdAt.format("YYYY.MM.DD");
  // A reader's clock can run behind the server's: without the clamp, a comment
  // posted just now reads as "in a few seconds".
  return createdAt.from(now.isBefore(createdAt) ? createdAt : now);
}
