import { type Meta, type StoryObj } from "@storybook/react-vite";

import { AuthorArticles } from ".";
import { createMockArticles } from "../../../models/mocks";
import { toArticlePreview } from "../../../viewmodels/article-preview";

const meta = {
  title: "Article/AuthorArticles",
  component: AuthorArticles,
  parameters: { layout: "fullscreen" },
  args: {
    author: {
      id: "staff-3",
      name: "이서연",
      role: "REPORTING_SENIOR_REPORTER",
    },
    total: 23,
    articles: createMockArticles(8).map((a) => toArticlePreview(a)),
    page: { current: 1, last: 3 },
  },
  render: (args) => (
    <div className="page-container">
      <AuthorArticles {...args} />
    </div>
  ),
} satisfies Meta<typeof AuthorArticles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
export const Empty: Story = {
  args: {
    author: { id: "staff-10", name: "한지민", role: "ALUMNI" },
    total: 0,
    articles: [],
    page: { current: 1, last: 1 },
  },
};
