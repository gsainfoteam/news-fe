import { type Meta, type StoryObj } from "@storybook/react-vite";

import { mockUser } from "@/features/auth/models/mocks";
import {
  handleComments,
  MOCK_ARTICLE_ID,
  mockComments,
} from "@/features/comment/models/mocks";

import { CommentCount } from ".";

const user = mockUser();

const meta = {
  title: "Comment/CommentCount",
  component: CommentCount,
  args: { articleId: MOCK_ARTICLE_ID },
  parameters: { msw: { handlers: handleComments(mockComments(user), user) } },
} satisfies Meta<typeof CommentCount>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
