import { CheckIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { cn } from "@/common/lib/cn";
import { type Category, getCategoryLabels } from "@/features/category";

import { getCoveringSection } from "../../../viewmodels/subscriptions";
import { useChangeSubscription } from "../../../viewmodels/use-subscriptions";
import { SubscribeButton } from "../subscribe-button";

export function SubscriptionToggle({
  category,
  subscriptions,
  showCategory,
}: SubscriptionToggle.Props) {
  const { t } = useTranslation();
  const labels = getCategoryLabels(t);
  const change = useChangeSubscription({
    onError: ({ subscribed }) => {
      const values = { category: labels[category] };
      toast.error(
        subscribed
          ? t(
              "subscription.toast.subscribeFailed",
              "{{category}} 카테고리를 구독하지 못했습니다",
              values,
            )
          : t(
              "subscription.toast.unsubscribeFailed",
              "{{category}} 카테고리 구독을 취소하지 못했습니다",
              values,
            ),
        {
          description: t("error.description", "잠시 후 다시 시도해 주세요."),
        },
      );
    },
  });

  // A toggle here could only mislead: switching it off wouldn't stop the mail.
  const section = getCoveringSection(subscriptions, category);
  if (section) {
    return (
      <p
        className={cn(
          "flex shrink-0 items-center gap-1 text-muted-foreground",
          showCategory ? "h-10 text-sm" : "h-8 text-xs",
        )}
      >
        <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
        {t("subscription.covered", "{{section}} 구독에 포함", {
          section: labels[section],
        })}
      </p>
    );
  }

  const subscribed = subscriptions.includes(category);
  return (
    <SubscribeButton
      category={category}
      subscribed={subscribed}
      showCategory={showCategory}
      onClick={() => change({ category, subscribed: !subscribed })}
    />
  );
}

export namespace SubscriptionToggle {
  export type Props = {
    category: Category;
    /** Every category the reader subscribes to. */
    subscriptions: readonly Category[];
    showCategory?: boolean;
  };
}
