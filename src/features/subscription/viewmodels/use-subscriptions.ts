import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { type Category } from "@/features/category";

import { applyChange, type SubscriptionChange } from "./subscriptions";
import { subscribe, subscriptionsQuery, unsubscribe } from "../models";

const CHANGE_KEY = ["changeSubscription"];

export type SubscriptionsState =
  | { status: "loading" }
  | { status: "error"; retry: () => void; retrying: boolean }
  | { status: "ready"; categories: Category[] };

/** Only for a signed-in reader. Includes the changes still being saved. */
export function useSubscriptions(): SubscriptionsState {
  const { data, isError, isFetching, refetch } = useQuery(subscriptionsQuery());
  // Layered over the server's list instead of written into it, so a failed
  // change disappears alone and leaves the other pending ones in place.
  const pending = useMutationState({
    filters: { mutationKey: CHANGE_KEY, status: "pending" },
    select: (mutation) => mutation.state.variables as SubscriptionChange,
  });

  if (data) {
    return {
      status: "ready",
      categories: pending.reduce<Category[]>(applyChange, data.categories),
    };
  }
  if (isError) {
    return {
      status: "error",
      retry: () => void refetch(),
      retrying: isFetching,
    };
  }
  return { status: "loading" };
}

export function useChangeSubscription({
  onError,
}: {
  onError: (change: SubscriptionChange) => void;
}) {
  const queryClient = useQueryClient();
  const { queryKey } = subscriptionsQuery();

  const { mutate } = useMutation({
    mutationKey: CHANGE_KEY,
    // One at a time: news-be drops the reader from the mailing list when an
    // unsubscribe leaves nothing, even if a concurrent subscribe has just put
    // them back on it. They would stay subscribed but get no mail.
    scope: { id: "subscription" },
    // The default waits for the network, and the change would look saved.
    networkMode: "always",
    mutationFn: ({ category, subscribed }: SubscriptionChange) => {
      const request = { path: { category }, throwOnError: true } as const;
      return subscribed ? subscribe(request) : unsubscribe(request);
    },
    onSuccess: (_, change) => {
      queryClient.setQueryData(
        queryKey,
        (saved) =>
          saved && { categories: applyChange(saved.categories, change) },
      );
    },
    onError: (_, change) => onError(change),
    // After a failure too: an unsubscribe is saved before the mailing list
    // call that may fail.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  return mutate;
}
