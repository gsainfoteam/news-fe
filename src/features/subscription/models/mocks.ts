import { delay, HttpResponse } from "msw";

import {
  handleGetSubscriptions,
  handleSubscribe,
  handleUnsubscribe,
} from "@/@types/api/msw.gen";

import { type Subscriptions } from ".";

type Category = Subscriptions["categories"][number];

export function handleSubscriptions(...initial: Category[]) {
  const categories = new Set<string>(initial);
  return [
    handleGetSubscriptions(() =>
      HttpResponse.json({ categories: [...categories] }),
    ),
    handleSubscribe(async ({ params }) => {
      await delay(400);
      categories.add(params.category);
      return new HttpResponse(null, { status: 201 });
    }),
    handleUnsubscribe(async ({ params }) => {
      await delay(400);
      categories.delete(params.category);
      return new HttpResponse(null, { status: 200 });
    }),
  ];
}

/** Listing works, but no change goes through. */
export function handleSubscriptionChangeError(...categories: Category[]) {
  const fail = async () => {
    await delay(400);
    return serverError();
  };
  return [
    handleGetSubscriptions({ body: { categories } }),
    handleSubscribe(fail),
    handleUnsubscribe(fail),
  ];
}

export function handleSubscriptionsError() {
  return handleGetSubscriptions(() => serverError());
}

export function handleSubscriptionsPending() {
  return handleGetSubscriptions(async () => {
    await delay("infinite");
    return new HttpResponse(null);
  });
}

function serverError() {
  return HttpResponse.json(
    {
      message: "Internal Server Error",
      error: "Internal Server Error",
      statusCode: 500,
    },
    { status: 500 },
  );
}
