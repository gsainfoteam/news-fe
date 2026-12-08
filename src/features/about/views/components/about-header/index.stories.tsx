import { type Meta, type StoryObj } from "@storybook/react-vite";

import { AboutHeader } from ".";

const meta = {
  title: "About/AboutHeader",
  component: AboutHeader,
  parameters: { layout: "fullscreen" },
  args: { title: "기자단 소개", current: "/about/staff" },
  render: (args) => (
    <div className="page-container pt-12">
      <AboutHeader {...args} />
    </div>
  ),
} satisfies Meta<typeof AboutHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
