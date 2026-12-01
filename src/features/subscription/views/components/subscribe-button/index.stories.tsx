import { type Meta, type StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { SubscribeButton } from ".";

const meta = {
  title: "Subscription/SubscribeButton",
  component: SubscribeButton,
  args: { category: "CAMPUS", subscribed: false, onClick: fn() },
  render: (args) => (
    <div className="grid w-fit grid-cols-2 items-center justify-items-start gap-4">
      <SubscribeButton {...args} />
      <SubscribeButton {...args} subscribed />
      <SubscribeButton {...args} showCategory />
      <SubscribeButton {...args} showCategory subscribed />
    </div>
  ),
} satisfies Meta<typeof SubscribeButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
