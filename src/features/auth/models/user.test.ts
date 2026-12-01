import { expect, test } from "bun:test";

import { fetchMe } from ".";

test("accepts a reader with no role, which news-be sends as null", async () => {
  const { data, error } = await fetchMe({
    fetch: Object.assign(
      async () =>
        Response.json({
          id: "00000000-0000-4000-8000-000000000001",
          email: "reader@gm.gist.ac.kr",
          name: "독자",
          picture: null,
          nickname: "독자",
          role: null,
          permission: "NONE",
          termsAgreedAt: "2026-12-01T12:00:00.000Z",
          privacyAgreedAt: "2026-12-01T12:00:00.000Z",
          createdAt: "2026-12-01T12:00:00.000Z",
          updatedAt: "2026-12-01T12:00:00.000Z",
        }),
      { preconnect: () => {} },
    ),
  });

  expect(error).toBeUndefined();
  expect(data?.role).toBeNull();
});
