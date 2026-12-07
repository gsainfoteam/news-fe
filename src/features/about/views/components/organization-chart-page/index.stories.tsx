import { type Meta, type StoryObj } from "@storybook/react-vite";

import { MOCK_CHART_URL } from "@/features/about/models/mocks";

import { OrganizationChartPage } from ".";

const meta = {
  title: "About/OrganizationChartPage",
  component: OrganizationChartPage,
  parameters: { layout: "fullscreen" },
  args: { chart: { src: MOCK_CHART_URL, original: MOCK_CHART_URL } },
  render: (args) => (
    <div className="page-container">
      <OrganizationChartPage {...args} />
    </div>
  ),
} satisfies Meta<typeof OrganizationChartPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
export const Empty: Story = { args: { chart: null } };
