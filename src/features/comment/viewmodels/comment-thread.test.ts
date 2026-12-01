import { describe, expect, test } from "bun:test";

import { buildCommentThreads, countComments, isEdited } from "./comment-thread";
import { mockComment } from "../models/mocks";

const comment = (id: number, parentId: number | null = null) =>
  mockComment({ id, parentId });
const deleted = (id: number, parentId: number | null = null) =>
  mockComment({ id, parentId, isDeleted: true });

const ids = (comments: Parameters<typeof buildCommentThreads>[0]) =>
  buildCommentThreads(comments).map(({ comment, replies }) => [
    comment.id,
    replies.map((reply) => reply.id),
  ]);

describe("buildCommentThreads", () => {
  test("groups replies under their comment and keeps the order", () => {
    expect(
      ids([
        comment(1),
        comment(2),
        comment(3, 1),
        comment(4, 2),
        comment(5, 1),
      ]),
    ).toEqual([
      [1, [3, 5]],
      [2, [4]],
    ]);
  });

  test("puts a reply to a reply on the same level, after the one it answers", () => {
    expect(
      ids([comment(1), comment(2, 1), comment(3, 1), comment(4, 2)]),
    ).toEqual([[1, [2, 4, 3]]]);
  });

  test("hides a deleted comment without replies", () => {
    expect(ids([deleted(1), comment(2), deleted(3, 2)])).toEqual([[2, []]]);
  });

  test("keeps a deleted comment that has replies", () => {
    expect(ids([deleted(1), comment(2, 1)])).toEqual([[1, [2]]]);
    expect(ids([comment(1), deleted(2, 1), comment(3, 2)])).toEqual([
      [1, [2, 3]],
    ]);
  });

  test("hides a deleted comment whose replies are all deleted", () => {
    expect(ids([deleted(1), deleted(2, 1), deleted(3, 2)])).toEqual([]);
  });

  test("treats a missing parent id as a top-level comment", () => {
    expect(ids([mockComment({ id: 1, parentId: undefined })])).toEqual([
      [1, []],
    ]);
  });
});

test("countComments skips deleted comments and counts replies", () => {
  expect(countComments([comment(1), deleted(2), comment(3, 2)])).toBe(2);
});

test("isEdited compares the two timestamps", () => {
  const createdAt = new Date("2026-11-01T00:00:00Z");
  expect(isEdited({ createdAt, updatedAt: new Date(createdAt) })).toBe(false);
  expect(
    isEdited({ createdAt, updatedAt: new Date("2026-11-01T00:01:00Z") }),
  ).toBe(true);
});
