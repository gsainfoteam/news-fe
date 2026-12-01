import { type ReactNode } from "react";

import { RotateCwIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/common/components/ui/button";
import { Skeleton } from "@/common/components/ui/skeleton";
import { Toaster } from "@/common/components/ui/sonner";
// A client:only island has no server render to inherit i18next from.
import "@/common/lib/i18n";
import { localizePath } from "@/common/lib/languages";
import { QueryProvider } from "@/common/lib/query-client";
import { AuthProvider, useSession } from "@/features/auth";
import { type Category } from "@/features/category";

import { useSubscriptions } from "../../../viewmodels/use-subscriptions";
import { SubscribeButton } from "../subscribe-button";
import { SubscriptionToggle } from "../subscription-toggle";

export function CategorySubscription({ category }: CategorySubscription.Props) {
  const { t, i18n } = useTranslation();
  return (
    <QueryProvider>
      {/* Sonner renders a <section>; loose, it would be one more flex item
          of the page heading and push the button off its edge. */}
      <div>
        <Frame
          note={
            <>
              {t("subscription.note", "새 기사를 이메일로 보내 드립니다.")}{" "}
              <a
                href={localizePath(i18n.language, "/subscription")}
                className="font-semibold text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                {t("subscription.title", "구독 설정")}
              </a>
            </>
          }
        >
          <AuthProvider fallback={<ButtonSkeleton />}>
            <CategorySubscriptionAction category={category} />
          </AuthProvider>
        </Frame>
        <Toaster position="bottom-center" />
      </div>
    </QueryProvider>
  );
}

export namespace CategorySubscription {
  export type Props = {
    category: Category;
  };
}

export function CategorySubscriptionSkeleton() {
  return (
    <Frame note={<Skeleton className="my-0.5 h-3.5 w-56 max-w-full" />}>
      <ButtonSkeleton />
    </Frame>
  );
}

function Frame({ note, children }: { note: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col items-end gap-2 mobile:items-start">
      {children}
      <div className="text-xs text-subtle-foreground">{note}</div>
    </div>
  );
}

function ButtonSkeleton() {
  return <Skeleton aria-hidden="true" className="h-10 w-28 rounded-md" />;
}

function CategorySubscriptionAction({ category }: { category: Category }) {
  const session = useSession();
  switch (session.status) {
    case "loading":
      return <ButtonSkeleton />;
    case "anonymous":
      return (
        <SubscribeButton
          category={category}
          subscribed={false}
          showCategory
          onClick={session.login}
        />
      );
    case "error":
      return <RetryButton onRetry={session.retry} />;
    case "authenticated":
      return <MySubscription category={category} />;
  }
}

function MySubscription({ category }: { category: Category }) {
  const subscriptions = useSubscriptions();
  switch (subscriptions.status) {
    case "loading":
      return <ButtonSkeleton />;
    case "error":
      return (
        <RetryButton
          onRetry={subscriptions.retry}
          retrying={subscriptions.retrying}
        />
      );
    case "ready":
      return (
        <SubscriptionToggle
          category={category}
          subscriptions={subscriptions.categories}
          showCategory
        />
      );
  }
}

function RetryButton({
  onRetry,
  retrying,
}: {
  onRetry: () => void;
  retrying?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Button variant="outline" onClick={onRetry} disabled={retrying}>
      <RotateCwIcon />
      {t("subscription.retry", "구독 정보 다시 불러오기")}
    </Button>
  );
}
