import { useTranslation } from "react-i18next";

import { cn } from "@/common/lib/cn";
import { localizePath } from "@/common/lib/languages";

const ABOUT_PAGES = ["/about", "/about/organization", "/about/staff"] as const;

// Kicker, title and the links between the about pages.
export function AboutHeader({ title, current }: AboutHeader.Props) {
  const { t, i18n } = useTranslation();
  const labels: Record<AboutHeader.Page, string> = {
    "/about": t("about.kicker", "신문 소개"),
    "/about/organization": t("about.organization", "조직도"),
    "/about/staff": t("about.staff", "기자단 소개"),
  };

  return (
    <header className="flex max-w-[760px] flex-col gap-3">
      <p className="text-xs font-bold text-brand-text">
        {t("about.kicker", "신문 소개")}
      </p>
      <h1 className="text-[56px] leading-none font-extrabold tracking-[-0.045em] mobile:text-[36px]">
        {title}
      </h1>
      <nav aria-label={t("about.nav", "신문 소개 메뉴")} className="mt-3">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-muted-foreground">
          {ABOUT_PAGES.map((page) => (
            <li key={page}>
              <a
                href={localizePath(i18n.language, page)}
                aria-current={page === current ? "page" : undefined}
                className={cn(
                  "hover:text-foreground",
                  page === current &&
                    "text-foreground underline decoration-2 underline-offset-4",
                )}
              >
                {labels[page]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export namespace AboutHeader {
  export type Page = (typeof ABOUT_PAGES)[number];
  export type Props = { title: string; current: Page };
}

export function SectionHeading({
  id,
  children,
}: {
  id: string;
  children: string;
}) {
  return (
    <h2
      id={id}
      className="border-b-2 border-border-strong pb-2.5 text-[15px] font-extrabold"
    >
      {children}
    </h2>
  );
}
