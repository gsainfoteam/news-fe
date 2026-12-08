import { useState } from "react";

import { type Meta, type StoryObj } from "@storybook/react-vite";

import { MOCK_CHART_URL } from "@/features/about/models/mocks";

import { OrganizationChartEditor } from ".";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

// Keeps the chart in story state so upload and remove show their result.
function Stateful({ initial }: { initial: string | null }) {
  const [url, setUrl] = useState(initial);
  return (
    <OrganizationChartEditor
      url={url}
      onUpload={async (file) => {
        await wait();
        setUrl(URL.createObjectURL(file));
      }}
      onRemove={async () => {
        await wait();
        setUrl(null);
      }}
    />
  );
}

const meta = {
  title: "About/OrganizationChartEditor",
  component: OrganizationChartEditor,
  args: {
    url: MOCK_CHART_URL,
    onUpload: async () => {},
    onRemove: async () => {},
  },
  render: (args) => (
    <div className="max-w-[960px]">
      <Stateful initial={args.url} />
    </div>
  ),
} satisfies Meta<typeof OrganizationChartEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
export const Empty: Story = { args: { url: null } };
