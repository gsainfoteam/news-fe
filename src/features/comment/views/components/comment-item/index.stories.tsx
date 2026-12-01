import { type Meta, type StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { QueryProvider } from "@/common/lib/query-client";
import { mockUser } from "@/features/auth/models/mocks";
import {
  handleComments,
  mockComment,
  mockComments,
} from "@/features/comment/models/mocks";

import { CommentItem } from ".";

const viewer = mockUser();
const onDelete = fn();

const meta = {
  title: "Comment/CommentItem",
  component: CommentItem,
  args: { comment: mockComment(), viewer, onDelete },
  parameters: {
    msw: { handlers: handleComments(mockComments(viewer), viewer) },
  },
  render: ({ comment, ...args }) => (
    <QueryProvider>
      <CommentItem {...args} comment={comment} />
      <CommentItem {...args} comment={{ ...comment, user: viewer }} />
      <CommentItem {...args} comment={{ ...comment, isDeleted: true }} />
      <div className="ml-12 mobile:ml-5">
        <CommentItem {...args} comment={comment} isReply />
        <CommentItem {...args} comment={{ ...comment, user: viewer }} isReply />
      </div>
      <CommentItem {...args} comment={comment} viewer={undefined} />
    </QueryProvider>
  ),
} satisfies Meta<typeof CommentItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };

/** Markup is text, and a long word without spaces wraps. */
export const PlainText: Story = {
  args: {
    comment: mockComment({
      content: `<img src=x onerror="alert(1)">\n<b>굵게</b>\n${"길이".repeat(80)}`,
    }),
  },
};
