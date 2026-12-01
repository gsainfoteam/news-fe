import { useQuery } from "@tanstack/react-query";

import { buildCommentThreads, countComments } from "./comment-thread";
import { commentsQuery } from "./comments-query";

export function useCommentThreads(articleId: number) {
  const query = useQuery({
    ...commentsQuery(articleId),
    select: buildCommentThreads,
  });
  return {
    threads: query.data,
    failed: query.isError,
    retry: () => void query.refetch(),
    retrying: query.isFetching,
  };
}

export function useCommentCount(articleId: number) {
  return useQuery({ ...commentsQuery(articleId), select: countComments }).data;
}
