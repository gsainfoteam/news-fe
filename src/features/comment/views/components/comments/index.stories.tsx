import { type Meta, type StoryObj } from "@storybook/react-vite";

import {
  handleMe,
  handleMeError,
  handleNoSession,
  handleSessionPending,
  mockUser,
} from "@/features/auth/models/mocks";
import {
  handleComments,
  handleCommentsError,
  handleCommentsPending,
  handleCommentWriteErrors,
  MOCK_ARTICLE_ID,
  mockComments,
} from "@/features/comment/models/mocks";

import { Comments } from ".";
import { CommentCount } from "../comment-count";

const user = mockUser();
const comments = mockComments(user);
const msw = (...handlers: unknown[]) => ({ msw: { handlers } });

// Writing, editing and deleting run against an in-memory list that keeps
// deleted comments, as news-be does.
const meta = {
  title: "Comment/Comments",
  component: Comments,
  args: { articleId: MOCK_ARTICLE_ID },
  parameters: {
    layout: "fullscreen",
    ...msw(handleMe(user), ...handleComments(comments, user)),
  },
  render: (args) => (
    <section className="max-w-[712px] p-4">
      <div className="flex items-baseline gap-2 pb-4">
        <h2 className="text-h4 font-extrabold">댓글</h2>
        <span className="text-sm text-subtle-foreground">
          <CommentCount {...args} />
        </span>
      </div>
      <Comments {...args} />
    </section>
  ),
} satisfies Meta<typeof Comments>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };

export const LoggedOut: Story = {
  parameters: msw(handleNoSession(), ...handleComments(comments, user)),
};

export const Empty: Story = {
  parameters: msw(handleMe(user), ...handleComments([], user)),
};

/** A reader who has not set a nickname writes as 익명. */
export const NoNickname: Story = {
  parameters: msw(
    handleMe({ ...user, nickname: null }),
    ...handleComments(comments, { ...user, nickname: null }),
  ),
};

/** Every write answers 500; what was typed stays in the form. */
export const WritesFail: Story = {
  parameters: msw(
    handleMe(user),
    ...handleCommentWriteErrors(),
    ...handleComments(comments, user),
  ),
};

/** The list retries for a few seconds before the error shows. */
export const LoadFails: Story = {
  parameters: msw(handleMe(user), handleCommentsError()),
};

export const AccountFails: Story = {
  parameters: msw(handleMeError(), ...handleComments(comments, user)),
};

export const Loading: Story = {
  parameters: msw(handleSessionPending(), handleCommentsPending()),
};
