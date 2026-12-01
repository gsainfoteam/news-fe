import { type Meta, type StoryObj } from "@storybook/react-vite";

import { Toaster } from "@/common/components/ui/sonner";
import { QueryProvider } from "@/common/lib/query-client";
import { handleSubscriptionChangeError } from "@/features/subscription/models/mocks";

import { SubscriptionToggle } from ".";

/** Every change fails here: the toggle reports it with a toast. */
const meta = {
  title: "Subscription/SubscriptionToggle",
  component: SubscriptionToggle,
  args: { category: "ACADEMIC", subscriptions: [] },
  parameters: { msw: { handlers: handleSubscriptionChangeError() } },
  render: (args) => (
    <QueryProvider>
      <div className="flex flex-col items-start gap-4">
        <SubscriptionToggle {...args} />
        <SubscriptionToggle {...args} subscriptions={["ACADEMIC"]} />
        <SubscriptionToggle {...args} subscriptions={["ACADEMIC_RESEARCH"]} />
      </div>
      <Toaster position="bottom-center" />
    </QueryProvider>
  ),
} satisfies Meta<typeof SubscriptionToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };
