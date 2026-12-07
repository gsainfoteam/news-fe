import { useRef, useState } from "react";

import {
  ImageUpIcon,
  LoaderCircleIcon,
  NetworkIcon,
  Trash2Icon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/common/components/ui/button";
import { EmptyState } from "@/common/components/ui/empty-state";
import { ARTICLE_IMAGE_ACCEPT, checkArticleImage } from "@/features/article";

export function OrganizationChartEditor({
  url,
  onUpload,
  onRemove,
}: OrganizationChartEditor.Props) {
  const { t } = useTranslation();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "remove">();

  const run = async (
    kind: "upload" | "remove",
    action: () => Promise<unknown>,
  ) => {
    setBusy(kind);
    try {
      await action();
    } catch {
      // The caller reports the failure.
    } finally {
      setBusy(undefined);
    }
  };

  const pick = (file: File) => {
    const issue = checkArticleImage(file);
    if (issue) {
      toast.error(t("admin.editor.image.rejected", "올릴 수 없는 파일입니다"), {
        description:
          issue === "type"
            ? t(
                "admin.editor.image.type",
                "{{name}}: jpg, png, webp, gif 파일만 올릴 수 있습니다.",
                { name: file.name },
              )
            : t("admin.editor.image.empty", "{{name}}: 빈 파일입니다.", {
                name: file.name,
              }),
      });
      return;
    }
    void run("upload", () => onUpload(file));
  };

  const uploadButton = (
    <Button
      type="button"
      variant={url ? "outline" : "primary"}
      disabled={!!busy}
      onClick={() => fileInput.current?.click()}
    >
      {busy === "upload" ? (
        <LoaderCircleIcon className="animate-spin" />
      ) : (
        <ImageUpIcon />
      )}
      {url
        ? t("about.admin.chartReplace", "이미지 바꾸기")
        : t("about.admin.chartUpload", "이미지 올리기")}
    </Button>
  );

  return (
    <section
      aria-labelledby="organization-chart-title"
      className="rounded-lg border border-border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border px-[18px] py-3.5">
        <h2
          id="organization-chart-title"
          className="text-[15px] font-extrabold"
        >
          {t("about.organization", "조직도")}
        </h2>
        <span className="text-2xs text-subtle-foreground">
          {t(
            "about.admin.chartHelp",
            "jpg, png, webp, gif 이미지 한 장이 조직도 페이지에 보입니다",
          )}
        </span>
      </div>
      <div className="flex flex-col gap-4 p-[18px] mobile:p-4">
        <input
          ref={fileInput}
          type="file"
          accept={ARTICLE_IMAGE_ACCEPT}
          hidden
          onChange={(event) => {
            const [file] = event.target.files ?? [];
            if (file) pick(file);
            event.target.value = "";
          }}
        />
        {url ? (
          <>
            <img
              src={url}
              alt={t("about.admin.chartPreview", "현재 조직도")}
              className="max-h-[480px] w-full rounded-md border border-border object-contain"
            />
            <div className="flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="destructive-ghost"
                disabled={!!busy}
                onClick={() => void run("remove", onRemove)}
              >
                {busy === "remove" ? (
                  <LoaderCircleIcon className="animate-spin" />
                ) : (
                  <Trash2Icon />
                )}
                {t("about.admin.chartRemove", "조직도 내리기")}
              </Button>
              {uploadButton}
            </div>
          </>
        ) : (
          <EmptyState
            icon={<NetworkIcon />}
            title={t(
              "about.organizationEmpty",
              "아직 등록된 조직도가 없습니다.",
            )}
          >
            {uploadButton}
          </EmptyState>
        )}
      </div>
    </section>
  );
}

export namespace OrganizationChartEditor {
  export type Props = {
    url: string | null;
    /** Rejects when the upload or save failed. */
    onUpload: (file: File) => Promise<unknown>;
    onRemove: () => Promise<unknown>;
  };
}
