import { type Meta, type StoryObj } from "@storybook/react-vite";

import {
  handleMe,
  handleNoSession,
  handleSessionPending,
  mockUser,
} from "@/features/auth/models/mocks";
import {
  handleSubscriptionChangeError,
  handleSubscriptions,
  handleSubscriptionsError,
} from "@/features/subscription/models/mocks";

import { CategorySubscription, CategorySubscriptionSkeleton } from ".";

const msw = (...handlers: unknown[]) => ({
  msw: { handlers: [handleMe(mockUser()), ...handlers] },
});

const meta = {
  title: "Subscription/CategorySubscription",
  component: CategorySubscription,
  args: { category: "ACADEMIC" },
  parameters: msw(...handleSubscriptions()),
} satisfies Meta<typeof CategorySubscription>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile" } } };

export const Subscribed: Story = {
  parameters: msw(...handleSubscriptions("ACADEMIC")),
};

export const CoveredBySection: Story = {
  parameters: msw(...handleSubscriptions("ACADEMIC_RESEARCH")),
};

export const LoggedOut: Story = { parameters: msw(handleNoSession()) };

export const Loading: Story = { parameters: msw(handleSessionPending()) };

export const LoadError: Story = { parameters: msw(handleSubscriptionsError()) };

/** The toggle goes back and a toast explains. */
export const ChangeError: Story = {
  parameters: msw(...handleSubscriptionChangeError()),
};

export const Fallback: Story = {
  render: () => <CategorySubscriptionSkeleton />,
};
