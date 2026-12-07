// WordPress links (`/?p=7806`) kept their post id as the article id.
export function legacyPath(
  search: URLSearchParams,
  noticeIds: readonly number[],
): string | null {
  const p = search.get("p");
  if (!p || !/^[1-9]\d*$/.test(p)) return null;
  return noticeIds.includes(Number(p)) ? `/notice/${p}` : `/article/${p}`;
}
