import { QueryClient } from "@tanstack/react-query";
import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { setupServer } from "msw/node";

import { commentsQuery } from "./comments-query";
import {
  handleComments,
  handleCommentsError,
  mockComment,
} from "../models/mocks";

const comment = mockComment();
const server = setupServer(...handleComments([comment], comment.user));
let views: (string | null)[] = [];
server.events.on("request:start", ({ request }) => {
  views.push(new URL(request.url).searchParams.get("increaseView"));
});

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  views = [];
});
afterAll(() => server.close());

const createClient = () =>
  new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });

test("counts a view once, however often the comments are refetched", async () => {
  const client = createClient();
  const query = commentsQuery(101);
  const observed = [
    await client.fetchQuery(query),
    await client.fetchQuery(query),
    await client.fetchQuery(query),
  ];
  expect(observed[0].map(({ id }) => id)).toEqual([comment.id]);
  expect(views).toEqual(["true", "false", "false"]);
});

test("a retry does not count the same reader again", async () => {
  server.use(handleCommentsError());
  const client = createClient();
  const failed = client.fetchQuery({ ...commentsQuery(102), retry: 2 });
  await expect(failed).rejects.toMatchObject({ statusCode: 500 });
  expect(views).toEqual(["true", "false", "false"]);
});
