import { type CommentDto } from "@/@types/api/types.gen";

// `getArticle` straight from the SDK: `@/features/article` would bring the CMS
// editor (tiptap) into the bundle every reader downloads.
export {
  createComment,
  deleteComment,
  getArticle as fetchArticle,
  updateComment,
} from "@/@types/api/sdk.gen";

export type Comment = CommentDto;
