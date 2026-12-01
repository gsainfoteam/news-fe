import { type Category, getCategoryGroup } from "@/features/category";

export type SubscriptionChange = {
  category: Category;
  subscribed: boolean;
};

export function applyChange(
  categories: readonly Category[],
  { category, subscribed }: SubscriptionChange,
): Category[] {
  const others = categories.filter((c) => c !== category);
  return subscribed ? [...others, category] : others;
}

// news-be mails the subscribers of exactly the categories on the article, and
// the CMS saves a sub-category article with its section too. So a section's
// subscribers already get these mails, whether or not they also subscribe to
// the sub-category.
export function getCoveringSection(
  categories: readonly Category[],
  category: Category,
): Category | undefined {
  const section = getCategoryGroup(category)?.category;
  return section && section !== category && categories.includes(section)
    ? section
    : undefined;
}
