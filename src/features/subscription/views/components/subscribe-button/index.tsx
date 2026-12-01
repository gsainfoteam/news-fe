import { BellIcon, CheckIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/common/components/ui/button";
import { type Category, getCategoryLabels } from "@/features/category";

export function SubscribeButton({
  category,
  subscribed,
  showCategory,
  onClick,
}: SubscribeButton.Props) {
  const { t } = useTranslation();
  const label = getCategoryLabels(t)[category];
  const name = subscribed
    ? t("subscription.button.categoryOn", "{{category}} 구독 중", {
        category: label,
      })
    : t("subscription.button.categoryOff", "{{category}} 구독", {
        category: label,
      });

  return (
    <Button
      variant={subscribed ? "secondary" : "outline"}
      size={showCategory ? "default" : "sm"}
      aria-pressed={subscribed}
      aria-label={name}
      onClick={onClick}
    >
      {subscribed ? <CheckIcon /> : <BellIcon />}
      {showCategory
        ? name
        : subscribed
          ? t("subscription.button.on", "구독 중")
          : t("subscription.button.off", "구독")}
    </Button>
  );
}

export namespace SubscribeButton {
  export type Props = {
    category: Category;
    subscribed: boolean;
    /** Names the category on the button, where nothing beside it does. */
    showCategory?: boolean;
    onClick: () => void;
  };
}
