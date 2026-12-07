import { type Meta, type StoryObj } from "@storybook/react-vite";

import { MOCK_STAFF } from "@/features/about/models/mocks";

import { StaffPage } from ".";
import { groupStaff } from "../../../viewmodels/staff-page";

const meta = {
  title: "About/StaffPage",
  component: StaffPage,
  parameters: { layout: "fullscreen" },
  args: { groups: groupStaff(MOCK_STAFF) },
  render: (args) => (
    <div className="page-container">
      <StaffPage {...args} />
    </div>
  ),
} satisfies Meta<typeof StaffPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
export const Empty: Story = { args: { groups: [] } };
