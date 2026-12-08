import { type i18n as I18n } from "i18next";
import { NetworkIcon } from "lucide-react";
import { I18nextProvider, useTranslation } from "react-i18next";

import { EmptyState } from "@/common/components/ui/empty-state";
import { i18n as appI18n } from "@/common/lib/i18n";

import { toSafeUrl } from "../../../viewmodels/about-page";
import { AboutHeader } from "../about-header";

// Own React root under Astro; see Header for why i18n is a prop.
export function OrganizationChartPage({
  i18n = appI18n,
  chart,
}: OrganizationChartPage.Props) {
  return (
    <I18nextProvider i18n={i18n}>
      <OrganizationChartContent chart={chart} />
    </I18nextProvider>
  );
}

export namespace OrganizationChartPage {
  export type Props = {
    i18n?: I18n;
    /** `src` may be a resized copy; `original` is the uploaded file. */
    chart: { src: string; original: string } | null;
  };
}

function OrganizationChartContent({
  chart,
}: {
  chart: OrganizationChartPage.Props["chart"];
}) {
  const { t } = useTranslation();
  const title = t("about.organization", "조직도");

  return (
    <div className="pt-12 pb-24 mobile:pt-8 mobile:pb-16">
      <AboutHeader title={title} current="/about/organization" />
      <div className="mt-10 mobile:mt-7">
        {chart ? (
          <figure className="flex flex-col gap-3">
            {/* Small labels in the chart need the full file to read. */}
            <a
              href={toSafeUrl(chart.original)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={chart.src}
                alt={t("about.organizationAlt", "지스트신문 조직도")}
                className="h-auto w-full rounded-lg border border-border"
              />
              <span className="sr-only">
                {t("footer.newTab", "(새 탭에서 열림)")}
              </span>
            </a>
            <figcaption className="text-xs text-subtle-foreground">
              {t(
                "about.organizationOriginal",
                "이미지를 누르면 원본을 새 탭에서 엽니다.",
              )}
            </figcaption>
          </figure>
        ) : (
          <EmptyState
            icon={<NetworkIcon />}
            title={t(
              "about.organizationEmpty",
              "아직 등록된 조직도가 없습니다.",
            )}
          />
        )}
      </div>
    </div>
  );
}
