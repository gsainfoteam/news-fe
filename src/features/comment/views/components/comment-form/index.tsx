import { useId, useState, type ReactNode } from "react";

import { CircleAlertIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/common/components/ui/button";
import { Textarea } from "@/common/components/ui/textarea";
import { cn } from "@/common/lib/cn";

import { type SaveComment } from "../../../viewmodels/use-comment-mutations";

// Focusing a prefilled textarea leaves the caret before the text. A ref sets it
// once on mount; `onFocus` would also move it on every later focus. Defined
// outside the component so a new identity doesn't run it on each render.
const moveCaretToEnd = (textarea: HTMLTextAreaElement | null) => {
  textarea?.setSelectionRange(textarea.value.length, textarea.value.length);
};

export function CommentForm({
  save,
  label,
  placeholder,
  submitLabel,
  note,
  initialContent = "",
  autoFocus,
  onSaved,
  onCancel,
  className,
}: CommentForm.Props) {
  const { t } = useTranslation();
  const errorId = useId();
  const [content, setContent] = useState(initialContent);
  const trimmed = content.trim();
  const compact = onCancel !== undefined;

  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(trimmed, {
          onSuccess: () => {
            setContent("");
            onSaved?.();
          },
        });
      }}
    >
      <div className="overflow-hidden rounded-lg border border-input bg-background transition-colors focus-within:border-ring focus-within:outline-3 focus-within:outline-ring/22">
        <Textarea
          ref={moveCaretToEnd}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          readOnly={save.isPending}
          autoFocus={autoFocus}
          aria-label={label}
          aria-describedby={save.isError ? errorId : undefined}
          placeholder={placeholder}
          className={cn(
            "resize-none rounded-none border-0 bg-transparent px-4 py-3.5 text-[15px] focus-visible:outline-0",
            compact ? "min-h-16" : "min-h-21",
          )}
        />
        <div className="flex items-center justify-between gap-3 border-t border-border py-2 pr-2 pl-4">
          <span className="min-w-0 text-xs text-subtle-foreground">{note}</span>
          <div className="flex shrink-0 gap-1.5">
            {onCancel && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onCancel}
                disabled={save.isPending}
              >
                {t("comment.form.cancel", "취소")}
              </Button>
            )}
            <Button
              type="submit"
              size="sm"
              disabled={save.isPending || trimmed === ""}
            >
              {save.isPending && (
                <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
              )}
              {submitLabel}
            </Button>
          </div>
        </div>
      </div>
      {save.isError && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs text-destructive-text"
        >
          <CircleAlertIcon
            aria-hidden="true"
            className="mt-px size-3.5 shrink-0"
          />
          {t(
            "comment.form.failed",
            "댓글을 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
          )}
        </p>
      )}
    </form>
  );
}

export namespace CommentForm {
  export type Props = {
    save: SaveComment;
    label: string;
    placeholder?: string;
    submitLabel: string;
    note?: ReactNode;
    initialContent?: string;
    autoFocus?: boolean;
    onSaved?: () => void;
    onCancel?: () => void;
    className?: string;
  };
}
