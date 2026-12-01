import { type Meta, type StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { CommentForm } from ".";

const save = { mutate: fn(), isPending: false, isError: false };

const meta = {
  title: "Comment/CommentForm",
  component: CommentForm,
  args: {
    save,
    label: "댓글 입력",
    placeholder: "댓글을 남겨주세요",
    submitLabel: "등록",
    note: "새벽세시(으)로 작성",
  },
  render: (args) => (
    <div className="flex max-w-[680px] flex-col gap-5">
      <CommentForm {...args} />
      <CommentForm
        {...args}
        initialContent="좋은 기사 감사합니다. 온라인 제출 시스템은 언제쯤"
        onCancel={fn()}
      />
      <CommentForm
        {...args}
        initialContent="등록하는 중인 댓글"
        save={{ ...save, isPending: true }}
      />
      <CommentForm
        {...args}
        initialContent="등록하지 못한 댓글"
        save={{ ...save, isError: true }}
      />
    </div>
  ),
} satisfies Meta<typeof CommentForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
