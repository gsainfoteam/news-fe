import { type i18n as I18n } from "i18next";
import { UsersIcon } from "lucide-react";
import { I18nextProvider, useTranslation } from "react-i18next";

import { Avatar, AvatarFallback } from "@/common/components/ui/avatar";
import { EmptyState } from "@/common/components/ui/empty-state";
import { i18n as appI18n } from "@/common/lib/i18n";
import { localizePath } from "@/common/lib/languages";
import { getAuthorPath } from "@/features/article";
import { getRoleLabels } from "@/features/auth";

import {
  type Department,
  type StaffGroup,
} from "../../../viewmodels/staff-page";
import { AboutHeader, SectionHeading } from "../about-header";

// Own React root under Astro; see Header for why i18n is a prop.
export function StaffPage({ i18n = appI18n, groups }: StaffPage.Props) {
  return (
    <I18nextProvider i18n={i18n}>
      <StaffPageContent groups={groups} />
    </I18nextProvider>
  );
}

export namespace StaffPage {
  export type Props = {
    i18n?: I18n;
    groups: StaffGroup[];
  };
}

function StaffPageContent({ groups }: { groups: StaffGroup[] }) {
  const { t, i18n } = useTranslation();
  const roles = getRoleLabels(t);
  const departments: Record<Department, string> = {
    editorial: t("about.department.editorial", "편집단"),
    reporting: t("about.department.reporting", "취재부"),
    design: t("about.department.design", "디자인부"),
    digital: t("about.department.digital", "디지털콘텐츠부"),
    cub: t("about.department.cub", "수습기자"),
    alumni: t("about.department.alumni", "거쳐간 사람들"),
  };

  return (
    <div className="pt-12 pb-24 mobile:pt-8 mobile:pb-16">
      <AboutHeader
        title={t("about.staff", "기자단 소개")}
        current="/about/staff"
      />
      <div className="mt-10 flex flex-col gap-16 mobile:mt-7 mobile:gap-12">
        {groups.length === 0 && (
          <EmptyState
            icon={<UsersIcon />}
            title={t("about.staffEmpty", "아직 등록된 기자가 없습니다.")}
          />
        )}
        {groups.map(({ department, members }) => (
          <section key={department} aria-labelledby={`staff-${department}`}>
            <SectionHeading id={`staff-${department}`}>
              {departments[department]}
            </SectionHeading>
            <ul className="grid grid-cols-4 gap-x-6 mobile:grid-cols-2 mobile:gap-x-4">
              {members.map((member) => (
                <li key={member.id} className="border-b border-border">
                  <a
                    href={localizePath(i18n.language, getAuthorPath(member.id))}
                    className="group flex items-center gap-3 py-4"
                  >
                    <Avatar size="lg" aria-hidden="true">
                      {member.picture ? (
                        // AvatarImage renders only after hydration; this page has none.
                        <img
                          src={member.picture}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <AvatarFallback>
                          {Array.from(member.name)[0]}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-base font-bold group-hover:underline group-hover:underline-offset-3">
                        {member.name}
                      </span>
                      <span className="text-xs text-subtle-foreground">
                        {roles[member.role]}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
