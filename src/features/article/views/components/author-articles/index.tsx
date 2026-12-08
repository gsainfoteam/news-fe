import { type i18n as I18n } from "i18next";
import { I18nextProvider, useTranslation } from "react-i18next";

import { i18n as appI18n } from "@/common/lib/i18n";
import { getRoleLabels, type MemberRole } from "@/features/auth";

import { getAuthorPath } from "../../../viewmodels/article-list";
import { type ArticlePreview } from "../../../viewmodels/article-preview";
import { ArticleList } from "../article-list";
import { ArticlePagination } from "../article-pagination";

// Own React root under Astro; see Header for why i18n is a prop.
export function AuthorArticles({
  i18n = appI18n,
  ...props
}: AuthorArticles.Props) {
  return (
    <I18nextProvider i18n={i18n}>
      <AuthorArticlesContent {...props} />
    </I18nextProvider>
  );
}

function AuthorArticlesContent({
  author,
  total,
  articles,
  page,
}: Omit<AuthorArticles.Props, "i18n">) {
  const { t } = useTranslation();

  return (
    <div className="pt-10 pb-24 mobile:pt-6 mobile:pb-16">
      <header className="flex flex-col gap-3 border-b-2 border-border-strong pt-2 pb-5">
        <p className="text-xs font-bold text-brand-text">
          {getRoleLabels(t)[author.role]}
        </p>
        <h1 className="text-[56px] leading-none font-extrabold tracking-[-0.045em] mobile:text-[36px]">
          {author.name}
        </h1>
        <p className="mt-1 text-sm text-subtle-foreground tabular-nums">
          {t("article.count", "기사 {{count}}건", { count: total })}
        </p>
      </header>
      {/* Same column as a category list, so cards keep their width. */}
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_300px] gap-[72px] mobile:grid-cols-1">
        <div className="min-w-0">
          <ArticleList articles={articles} lead={page.current === 1} />
          <ArticlePagination
            current={page.current}
            last={page.last}
            basePath={getAuthorPath(author.id)}
            className="mt-9"
          />
        </div>
      </div>
    </div>
  );
}

export namespace AuthorArticles {
  export type Props = {
    i18n?: I18n;
    author: { id: string; name: string; role: MemberRole };
    /** All of the author's articles, not just this page. */
    total: number;
    articles: ArticlePreview[];
    page: { current: number; last: number };
  };
}
