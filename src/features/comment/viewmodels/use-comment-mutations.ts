import { useMutation, useQueryClient } from "@tanstack/react-query";

import { commentsQuery } from "./comments-query";
import {
  createComment,
  deleteComment,
  updateComment,
  type Comment,
} from "../models";

// Pending until the list has been refetched, so a form closes onto its result.
function useCommentMutation<Input>(
  articleId: number,
  mutationFn: (input: Input) => Promise<unknown>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: commentsQuery(articleId).queryKey,
      }),
  });
}

export function useCreateComment(articleId: number, parentId?: number) {
  return useCommentMutation(articleId, (content: string) =>
    createComment({
      path: { articleId },
      body: { content, parentId },
      throwOnError: true,
    }),
  );
}

export function useUpdateComment({ id, articleId }: Comment) {
  return useCommentMutation(articleId, (content: string) =>
    updateComment({
      path: { articleId, commentId: id },
      body: { content },
      throwOnError: true,
    }),
  );
}

export function useDeleteComment(articleId: number) {
  return useCommentMutation(articleId, (commentId: number) =>
    deleteComment({ path: { articleId, commentId }, throwOnError: true }),
  );
}

export type SaveComment = Pick<
  ReturnType<typeof useCreateComment>,
  "mutate" | "isPending" | "isError"
>;
