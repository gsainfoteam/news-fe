import { queryOptions } from "@tanstack/react-query";

import { fetchArticle } from "../models";

const viewed = new Set<number>();

// One view per page load. news-be counts before it answers, so even a retry
// after a failed response would count the same reader again.
function claimView(articleId: number) {
  if (viewed.has(articleId)) return false;
  viewed.add(articleId);
  return true;
}

export function commentsQuery(articleId: number) {
  return queryOptions({
    queryKey: ["comments", articleId],
    // No abort signal: cancelling the first request could lose its view.
    queryFn: async () => {
      const { data } = await fetchArticle({
        path: { id: articleId },
        query: { increaseView: claimView(articleId) },
        throwOnError: true,
      });
      return data.comments;
    },
  });
}
