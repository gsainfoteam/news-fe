import { useTranslation } from "react-i18next";

import { QueryProvider } from "@/common/lib/query-client";

import { useCommentCount } from "../../../viewmodels/use-comments";

export function CommentCount(props: CommentCount.Props) {
  return (
    <QueryProvider>
      <Count {...props} />
    </QueryProvider>
  );
}

export namespace CommentCount {
  export type Props = {
    articleId: number;
  };
}

function Count({ articleId }: CommentCount.Props) {
  const { i18n } = useTranslation();
  const count = useCommentCount(articleId);
  if (count === undefined) return null;
  return (
    <span className="tabular-nums">{count.toLocaleString(i18n.language)}</span>
  );
}
