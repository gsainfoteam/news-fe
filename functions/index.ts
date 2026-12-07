import { legacyPath } from "../src/common/lib/legacy-path";

// The few Cloudflare Pages Functions fields used here, instead of adding
// @cloudflare/workers-types.
type Context = {
  request: Request;
  env: { ASSETS: { fetch: (input: URL) => Promise<Response> } };
  next: () => Promise<Response>;
};

// Matches only `/`, where the old WordPress site served `/?p=<post id>`.
export async function onRequestGet(context: Context) {
  const url = new URL(context.request.url);
  if (!url.searchParams.has("p")) return context.next();
  // Without the list every id goes to /article/, which is right for most.
  const noticeIds: number[] = await context.env.ASSETS.fetch(
    new URL("/notice-ids.json", url),
  )
    .then((res) => (res.ok ? res.json() : []))
    .catch(() => []);
  const path = legacyPath(url.searchParams, noticeIds);
  return path ? Response.redirect(new URL(path, url), 301) : context.next();
}

// Without this, HEAD /?p=<id> falls through to the home page with 200.
export const onRequestHead = onRequestGet;
