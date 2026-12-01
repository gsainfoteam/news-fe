import { delay, HttpResponse } from "msw";

import {
  handleCreateComment,
  handleDeleteComment,
  handleGetArticle,
  handleUpdateComment,
} from "@/@types/api/msw.gen";
import { type ArticleDto, type UserInfoDto } from "@/@types/api/types.gen";

import { type Comment } from ".";

export const MOCK_ARTICLE_ID = 1;

const AUTHORS = {
  reader: { id: "reader-1", nickname: "광주토박이", picture: null },
  librarian: { id: "reader-2", nickname: "도서관지박령", picture: null },
  nameless: { id: "reader-3", nickname: null, picture: null },
} satisfies Record<string, UserInfoDto>;

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);

export function mockComment(overrides: Partial<Comment> = {}): Comment {
  const createdAt = overrides.createdAt ?? hoursAgo(3);
  return {
    id: 1,
    articleId: MOCK_ARTICLE_ID,
    parentId: null,
    content:
      "저희 연구실도 이번 학기에 처음 받아봤는데 기록 양식이 연구실마다 달라서 헷갈렸어요. 통일된 양식이 나오면 좋겠습니다.",
    isDeleted: false,
    createdAt,
    updatedAt: createdAt,
    user: AUTHORS.reader,
    ...overrides,
  };
}

// As news-be answers: deleted comments stay in the list, with or without
// replies.
export function mockComments(viewer: UserInfoDto): Comment[] {
  return [
    mockComment({ id: 1 }),
    mockComment({
      id: 2,
      parentId: 1,
      content: "공감합니다. 양식은 학과 사무실에 문의하면 받을 수 있었어요.",
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(1),
      user: viewer,
    }),
    mockComment({
      id: 3,
      content: "삭제된 댓글입니다",
      isDeleted: true,
      createdAt: hoursAgo(6),
    }),
    mockComment({
      id: 4,
      parentId: 3,
      content:
        "점검 기간을 학기 중간이 아니라 방학으로 옮기면 부담이 덜할 것 같아요.",
      createdAt: hoursAgo(5),
      user: AUTHORS.librarian,
    }),
    mockComment({
      id: 5,
      parentId: 3,
      content:
        "방학에는 연구실 인원이 적어서 오히려 어렵다는 의견도 있더라고요.",
      createdAt: hoursAgo(4),
      user: AUTHORS.nameless,
    }),
    mockComment({
      id: 6,
      content: "삭제된 댓글입니다",
      isDeleted: true,
      createdAt: hoursAgo(30),
    }),
    mockComment({
      id: 7,
      content: "기사 잘 읽었습니다.\n후속 기사도 기대할게요.",
      createdAt: hoursAgo(24 * 34),
      user: viewer,
    }),
  ];
}

function mockArticle(comments: Comment[]): ArticleDto {
  return {
    id: MOCK_ARTICLE_ID,
    title: "연구실 안전 점검 항목 개편, 현장에서는 무엇이 달라졌나",
    subtitle: null,
    content: "",
    thumbnailUrl: null,
    views: 1204,
    categories: ["RESEARCH"],
    createdAt: hoursAgo(48),
    updatedAt: hoursAgo(48),
    authors: [],
    comments,
  };
}

/** Comments live in memory, so writing, editing and deleting all show up. */
export function handleComments(comments: Comment[], viewer: UserInfoDto) {
  let list = [...comments];
  return [
    handleGetArticle(() => HttpResponse.json(mockArticle(list))),
    handleCreateComment(async ({ request }) => {
      const { content, parentId } = await request.json();
      await delay(400);
      const comment = mockComment({
        id: Math.max(0, ...list.map(({ id }) => id)) + 1,
        parentId: parentId ?? null,
        content,
        createdAt: new Date(),
        user: viewer,
      });
      list = [...list, comment];
      return HttpResponse.json(comment, { status: 201 });
    }),
    handleUpdateComment(async ({ request, params }) => {
      const { content } = await request.json();
      await delay(400);
      list = list.map((comment) =>
        comment.id === Number(params.commentId)
          ? { ...comment, content, updatedAt: new Date() }
          : comment,
      );
      return HttpResponse.json(
        list.find(({ id }) => id === Number(params.commentId)),
      );
    }),
    handleDeleteComment(async ({ params }) => {
      await delay(400);
      list = list.map((comment) =>
        comment.id === Number(params.commentId)
          ? { ...comment, content: "삭제된 댓글입니다", isDeleted: true }
          : comment,
      );
      return new HttpResponse(null, { status: 200 });
    }),
  ];
}

export function handleCommentsPending() {
  return handleGetArticle(async () => {
    await delay("infinite");
    return new HttpResponse(null);
  });
}

export function handleCommentsError() {
  return handleGetArticle(() => serverError());
}

export function handleCommentWriteErrors() {
  return [
    handleCreateComment(() => serverError()),
    handleUpdateComment(() => serverError()),
    handleDeleteComment(() => serverError()),
  ];
}

function serverError() {
  return HttpResponse.json(
    {
      message: "Internal Server Error",
      error: "Internal Server Error",
      statusCode: 500,
    },
    { status: 500 },
  );
}
