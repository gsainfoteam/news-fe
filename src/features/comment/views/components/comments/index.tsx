import { useRef, useState, type RefObject } from "react";

import { useTranslation } from "react-i18next";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/common/components/ui/alert-dialog";
import { Button } from "@/common/components/ui/button";
import { EmptyState } from "@/common/components/ui/empty-state";
import { ErrorState } from "@/common/components/ui/error-state";
import { Skeleton } from "@/common/components/ui/skeleton";
import { QueryProvider } from "@/common/lib/query-client";
import {
  AuthProvider,
  useSession,
  type Session,
  type User,
} from "@/features/auth";

import { type Comment } from "../../../models";
import {
  useCreateComment,
  useDeleteComment,
} from "../../../viewmodels/use-comment-mutations";
import { useCommentThreads } from "../../../viewmodels/use-comments";
import { CommentForm } from "../comment-form";
import { CommentItem } from "../comment-item";

export function Comments(props: Comments.Props) {
  return (
    <QueryProvider>
      <AuthProvider fallback={<CommentsSkeleton />}>
        <CommentsContent {...props} />
      </AuthProvider>
    </QueryProvider>
  );
}

export namespace Comments {
  export type Props = {
    articleId: number;
  };
}

function CommentsContent({ articleId }: Comments.Props) {
  const session = useSession();
  return (
    <div className="flex flex-col gap-2">
      <Composer articleId={articleId} session={session} />
      <CommentList
        articleId={articleId}
        viewer={session.status === "authenticated" ? session.user : undefined}
      />
    </div>
  );
}

function Composer({
  articleId,
  session,
}: {
  articleId: number;
  session: Session;
}) {
  const { t } = useTranslation();
  const create = useCreateComment(articleId);

  switch (session.status) {
    case "loading":
      return <ComposerSkeleton />;
    case "anonymous":
      return (
        <ComposerNotice
          title={t("comment.login.title", "로그인하고 댓글을 남겨보세요")}
          description={t(
            "comment.login.description",
            "인포팀 계정으로 로그인할 수 있어요",
          )}
          actionLabel={t("auth.login", "로그인")}
          onAction={session.login}
        />
      );
    case "error":
      return (
        <ComposerNotice
          title={t("auth.error.title", "계정 정보를 불러오지 못했습니다")}
          description={t("error.description", "잠시 후 다시 시도해 주세요.")}
          actionLabel={t("error.retry", "다시 시도")}
          onAction={session.retry}
        />
      );
    case "authenticated":
      return (
        <CommentForm
          save={create}
          label={t("comment.form.label", "댓글 입력")}
          placeholder={t("comment.form.placeholder", "댓글을 남겨주세요")}
          submitLabel={t("comment.form.submit", "등록")}
          note={
            session.user.nickname
              ? t("comment.form.as", "{{name}}(으)로 작성", {
                  name: session.user.nickname,
                })
              : t("comment.form.asAnonymous", "익명으로 작성")
          }
        />
      );
  }
}

function ComposerNotice({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface px-5 py-4.5">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-bold">{title}</p>
        <p className="text-xs text-subtle-foreground">{description}</p>
      </div>
      <Button size="sm" onClick={onAction}>
        {actionLabel}
      </Button>
    </div>
  );
}

function CommentList({
  articleId,
  viewer,
}: {
  articleId: number;
  viewer?: User;
}) {
  const { t } = useTranslation();
  const { threads, failed, retry, retrying } = useCommentThreads(articleId);
  const [deleting, setDeleting] = useState<Comment>();
  const list = useRef<HTMLUListElement>(null);

  if (!threads) {
    return failed ? (
      <ErrorState
        title={t("comment.error", "댓글을 불러오지 못했습니다")}
        description={t("error.description", "잠시 후 다시 시도해 주세요.")}
        retryLabel={t("error.retry", "다시 시도")}
        onRetry={retry}
        retrying={retrying}
      />
    ) : (
      <ListSkeleton />
    );
  }

  return (
    <>
      <ul ref={list} tabIndex={-1} className="outline-none">
        {threads.map(({ comment, replies }) => (
          <li key={comment.id}>
            <CommentItem
              comment={comment}
              viewer={viewer}
              onDelete={setDeleting}
            />
            {replies.length > 0 && (
              <ul className="ml-12 mobile:ml-5">
                {replies.map((reply) => (
                  <li key={reply.id}>
                    <CommentItem
                      comment={reply}
                      viewer={viewer}
                      isReply
                      onDelete={setDeleting}
                    />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {threads.length === 0 && (
        <EmptyState
          title={t("comment.empty.title", "아직 댓글이 없습니다")}
          description={t(
            "comment.empty.description",
            "이 기사의 첫 댓글을 남겨보세요.",
          )}
          className="py-10"
        />
      )}
      <DeleteDialog
        articleId={articleId}
        comment={deleting}
        onClose={() => setDeleting(undefined)}
        focusAfterDelete={list}
      />
    </>
  );
}

function DeleteDialog({
  articleId,
  comment,
  onClose,
  focusAfterDelete,
}: {
  articleId: number;
  comment?: Comment;
  onClose: () => void;
  focusAfterDelete: RefObject<HTMLElement | null>;
}) {
  const { t } = useTranslation();
  const remove = useDeleteComment(articleId);

  return (
    <AlertDialog
      open={comment !== undefined}
      onOpenChange={(open) => {
        if (open || remove.isPending) return;
        remove.reset();
        onClose();
      }}
    >
      <AlertDialogContent
        // The button that opened the dialog went away with the comment.
        finalFocus={() => (remove.isSuccess ? focusAfterDelete.current : true)}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("comment.remove.title", "댓글을 삭제할까요?")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t(
              "comment.remove.description",
              "삭제하면 되돌릴 수 없습니다. 답글이 있으면 답글은 그대로 남습니다.",
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {remove.isError && (
          <p role="alert" className="text-sm text-destructive-text">
            {t(
              "comment.remove.failed",
              "댓글을 삭제하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
            )}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>
            {t("comment.form.cancel", "취소")}
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={remove.isPending}
            onClick={() =>
              comment && remove.mutate(comment.id, { onSuccess: onClose })
            }
          >
            {t("comment.delete", "삭제")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// No text in the skeletons: the build renders them in the page language, but
// an island starts in Korean until its translations load, and hydration would
// see different text on /en/.
function CommentsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <ComposerSkeleton />
      <ListSkeleton />
    </div>
  );
}

function ComposerSkeleton() {
  return <Skeleton aria-hidden="true" className="h-[78px] rounded-lg" />;
}

function ListSkeleton() {
  return (
    <div aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <div
          key={i}
          className="flex gap-3 border-t border-border py-[18px] first:border-t-0"
        >
          <Skeleton className="size-9 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
