import { type Meta, type StoryObj } from "@storybook/react-vite";

import {
  handleMe,
  handleNoSession,
  mockUser,
} from "@/features/auth/models/mocks";
import {
  handleSubscriptionChangeError,
  handleSubscriptions,
  handleSubscriptionsError,
  handleSubscriptionsPending,
} from "@/features/subscription/models/mocks";

import { SubscriptionPage } from ".";

const msw = (...handlers: unknown[]) => ({
  msw: { handlers: [handleMe(mockUser()), ...handlers] },
});

const meta = {
  title: "Subscription/SubscriptionPage",
  component: SubscriptionPage,
  parameters: {
    layout: "fullscreen",
    ...msw(...handleSubscriptions("CAMPUS", "ACADEMIC_RESEARCH", "CARTOON")),
  },
  render: () => (
    <div className="px-4">
      <SubscriptionPage />
    </div>
  ),
} satisfies Meta<typeof SubscriptionPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };

export const LoggedOut: Story = { parameters: msw(handleNoSession()) };

export const Loading: Story = {
  parameters: msw(handleSubscriptionsPending()),
};

export const LoadError: Story = { parameters: msw(handleSubscriptionsError()) };

/** Every toggle goes back and a toast explains. */
export const ChangeError: Story = {
  parameters: msw(...handleSubscriptionChangeError("CAMPUS")),
};
