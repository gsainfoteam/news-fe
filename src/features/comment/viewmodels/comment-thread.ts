import { type Comment } from "../models";

export type CommentThread = { comment: Comment; replies: Comment[] };

// news-be returns every deleted comment and lets a reply have replies of its
// own. A deleted one stays only to hold up a reply that is still there, and
// deeper replies follow the reply they answer, all on one level.
export function buildCommentThreads(
  comments: readonly Comment[],
): CommentThread[] {
  const repliesTo = (parent: Comment): Comment[] =>
    comments
      .filter(({ parentId }) => parentId === parent.id)
      .flatMap((reply) => {
        const below = repliesTo(reply);
        return reply.isDeleted && below.length === 0 ? [] : [reply, ...below];
      });

  return comments
    .filter(({ parentId }) => parentId == null)
    .map((comment) => ({ comment, replies: repliesTo(comment) }))
    .filter(({ comment, replies }) => !comment.isDeleted || replies.length > 0);
}

export function countComments(comments: readonly Comment[]) {
  return comments.filter(({ isDeleted }) => !isDeleted).length;
}

export function isEdited(comment: Pick<Comment, "createdAt" | "updatedAt">) {
  return comment.updatedAt > comment.createdAt;
}
