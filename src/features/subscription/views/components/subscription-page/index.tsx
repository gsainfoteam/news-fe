import { useTranslation } from "react-i18next";

import { ErrorState } from "@/common/components/ui/error-state";
import { Skeleton } from "@/common/components/ui/skeleton";
import { Toaster } from "@/common/components/ui/sonner";
// A client:only island has no server render to inherit i18next from.
import "@/common/lib/i18n";
import { cn } from "@/common/lib/cn";
import { RequireAuth } from "@/features/auth";
import {
  CATEGORY_GROUPS,
  type Category,
  getCategoryLabels,
} from "@/features/category";

import { useSubscriptions } from "../../../viewmodels/use-subscriptions";
import { SubscriptionToggle } from "../subscription-toggle";

export function SubscriptionPage() {
  return (
    <>
      <RequireAuth>
        {({ user }) => <SubscriptionSettings email={user.email} />}
      </RequireAuth>
      <Toaster position="bottom-center" />
    </>
  );
}

function SubscriptionSettings({ email }: { email: string }) {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-8 pt-12 pb-20 mobile:pt-8 mobile:pb-14">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1">{t("subscription.title", "구독 설정")}</h1>
        <p className="text-muted-foreground">
          {t(
            "subscription.description",
            "구독한 카테고리에 새 기사가 올라오면 {{email}} 주소로 이메일을 보내 드립니다.",
            { email },
          )}
        </p>
      </div>
      <Subscriptions />
      <p className="text-xs text-subtle-foreground">
        {t(
          "subscription.optOutNote",
          "받은 이메일에서 수신거부했다면 여기에서 구독 중으로 보여도 이메일이 오지 않습니다. 구독을 취소했다가 다시 구독하면 다시 받습니다.",
        )}
      </p>
    </div>
  );
}

function Subscriptions() {
  const { t } = useTranslation();
  const subscriptions = useSubscriptions();
  switch (subscriptions.status) {
    case "loading":
      return <Skeleton aria-hidden="true" className="h-[800px] rounded-lg" />;
    case "error":
      return (
        <ErrorState
          title={t(
            "subscription.error.title",
            "구독 정보를 불러오지 못했습니다",
          )}
          description={t("error.description", "잠시 후 다시 시도해 주세요.")}
          retryLabel={t("error.retry", "다시 시도")}
          onRetry={subscriptions.retry}
          retrying={subscriptions.retrying}
        />
      );
    case "ready":
      return <CategoryList subscriptions={subscriptions.categories} />;
  }
}

// NOTICE stays out (CATEGORY_GROUPS has none): notice subscriptions are not
// offered yet; notice mails no longer 404, so adding it is a separate decision.
function CategoryList({
  subscriptions,
}: {
  subscriptions: readonly Category[];
}) {
  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {CATEGORY_GROUPS.map(({ category, children }) => (
        <li key={category}>
          <CategoryRow
            category={category}
            subscriptions={subscriptions}
            className="min-h-14 font-semibold"
          />
          {children.length > 0 && (
            <ul className="pb-2">
              {children.map((child) => (
                <li key={child}>
                  <CategoryRow
                    category={child}
                    subscriptions={subscriptions}
                    className="min-h-12 pl-8 text-sm"
                  />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

function CategoryRow({
  category,
  subscriptions,
  className,
}: {
  category: Category;
  subscriptions: readonly Category[];
  className: string;
}) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 px-4 py-2",
        className,
      )}
    >
      <span className="min-w-0">{getCategoryLabels(t)[category]}</span>
      <SubscriptionToggle category={category} subscriptions={subscriptions} />
    </div>
  );
}
