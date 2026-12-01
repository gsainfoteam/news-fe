import { useRef, useState } from "react";

import { BanIcon, CornerDownRightIcon, UserIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/common/components/ui/avatar";
import { Badge } from "@/common/components/ui/badge";
import { Button } from "@/common/components/ui/button";
import { cn } from "@/common/lib/cn";
import { useDayjs } from "@/common/lib/dayjs";
import { type User } from "@/features/auth";

import { type Comment } from "../../../models";
import { isEdited } from "../../../viewmodels/comment-thread";
import { formatCommentTime } from "../../../viewmodels/comment-time";
import {
  useCreateComment,
  useUpdateComment,
} from "../../../viewmodels/use-comment-mutations";
import { CommentForm } from "../comment-form";

export function CommentItem({
  comment,
  viewer,
  isReply = false,
  onDelete,
}: CommentItem.Props) {
  const { t } = useTranslation();
  const [form, setForm] = useState<"reply" | "edit">();
  const root = useRef<HTMLDivElement>(null);
  const isMine = viewer?.id === comment.user.id;

  // The form that had the focus is about to unmount.
  const closeForm = () => {
    setForm(undefined);
    root.current?.focus();
  };

  return (
    <div ref={root} tabIndex={-1} className="outline-none">
      <div
        className={cn(
          "flex gap-3",
          isReply
            ? "mb-2 rounded-lg bg-surface px-3.5 py-3"
            : "border-t border-border py-[18px]",
        )}
      >
        <Avatar size={isReply ? "sm" : "default"} aria-hidden="true">
          <AuthorPicture comment={comment} />
        </Avatar>
        {comment.isDeleted ? (
          <p className="self-center text-[15px] leading-[1.65] text-subtle-foreground italic">
            {t("comment.deleted", "삭제된 댓글입니다")}
          </p>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Author
              comment={comment}
              isMine={isMine}
              isEditing={form === "edit"}
            />
            {form === "edit" ? (
              <EditForm comment={comment} onClose={closeForm} />
            ) : (
              <p className="text-[15px] leading-[1.65] whitespace-pre-line">
                {comment.content}
              </p>
            )}
            {viewer && form !== "edit" && (
              <div className="mt-0.5 flex gap-3.5">
                {!(isMine && isReply) && (
                  <ActionButton
                    aria-expanded={form === "reply"}
                    onClick={() =>
                      setForm(form === "reply" ? undefined : "reply")
                    }
                  >
                    <CornerDownRightIcon aria-hidden="true" />
                    {t("comment.reply", "답글")}
                  </ActionButton>
                )}
                {isMine && (
                  <>
                    <ActionButton onClick={() => setForm("edit")}>
                      {t("comment.edit", "수정")}
                    </ActionButton>
                    <ActionButton
                      onClick={() => onDelete(comment)}
                      className="text-destructive-text hover:text-destructive-text"
                    >
                      {t("comment.delete", "삭제")}
                    </ActionButton>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {viewer && !comment.isDeleted && form === "reply" && (
        <ReplyForm
          comment={comment}
          onClose={closeForm}
          className={cn("mb-3", !isReply && "ml-12 mobile:ml-5")}
        />
      )}
    </div>
  );
}

export namespace CommentItem {
  export type Props = {
    comment: Comment;
    /** Without one the comment is read-only. */
    viewer?: User;
    isReply?: boolean;
    onDelete: (comment: Comment) => void;
  };
}

function AuthorPicture({ comment: { user, isDeleted } }: { comment: Comment }) {
  if (isDeleted) {
    return (
      <AvatarFallback>
        <BanIcon />
      </AvatarFallback>
    );
  }
  return (
    <>
      {user.picture && <AvatarImage src={user.picture} alt="" />}
      <AvatarFallback>
        {user.nickname ? Array.from(user.nickname)[0] : <UserIcon />}
      </AvatarFallback>
    </>
  );
}

function Author({
  comment,
  isMine,
  isEditing,
}: {
  comment: Comment;
  isMine: boolean;
  isEditing: boolean;
}) {
  const { t } = useTranslation();
  const dayjs = useDayjs();

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <b className="font-bold">
        {comment.user.nickname ?? t("comment.anonymous", "익명")}
      </b>
      {isMine && (
        <Badge className="h-[18px] px-1.5">{t("comment.mine", "나")}</Badge>
      )}
      <span className="text-xs text-subtle-foreground">
        {isEditing ? (
          t("comment.editing", "수정 중")
        ) : (
          <>
            <time dateTime={comment.createdAt.toISOString()}>
              {formatCommentTime(dayjs(comment.createdAt), dayjs())}
            </time>
            {isEdited(comment) && ` ${t("comment.edited", "(수정됨)")}`}
          </>
        )}
      </span>
    </div>
  );
}

function ActionButton({ className, ...props }: Button.Props) {
  return (
    <Button
      variant="link"
      size="sm"
      className={cn(
        "gap-1 font-medium text-subtle-foreground hover:text-foreground hover:no-underline",
        className,
      )}
      {...props}
    />
  );
}

function EditForm({
  comment,
  onClose,
}: {
  comment: Comment;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <CommentForm
      save={useUpdateComment(comment)}
      label={t("comment.form.editLabel", "댓글 수정")}
      submitLabel={t("comment.form.save", "저장")}
      initialContent={comment.content}
      autoFocus
      onSaved={onClose}
      onCancel={onClose}
    />
  );
}

function ReplyForm({
  comment,
  onClose,
  className,
}: {
  comment: Comment;
  onClose: () => void;
  className?: string;
}) {
  const { t } = useTranslation();
  // The answered comment, never its thread's first one: news-be rejects a
  // reply to a deleted comment, and the first one may be deleted.
  const save = useCreateComment(comment.articleId, comment.id);
  return (
    <CommentForm
      save={save}
      label={t("comment.form.replyLabel", "답글 입력")}
      placeholder={t("comment.form.replyPlaceholder", "답글을 남겨주세요")}
      submitLabel={t("comment.form.submit", "등록")}
      note={
        comment.user.nickname
          ? t("comment.form.replyTo", "{{name}} 님에게 답글", {
              name: comment.user.nickname,
            })
          : t("comment.form.replyToAnonymous", "익명 독자에게 답글")
      }
      autoFocus
      onSaved={onClose}
      onCancel={onClose}
      className={className}
    />
  );
}
