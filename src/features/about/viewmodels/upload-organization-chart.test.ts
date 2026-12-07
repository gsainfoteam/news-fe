import { afterAll, afterEach, beforeAll, expect, mock, test } from "bun:test";
import { setupServer } from "msw/node";

// Bun has no XMLHttpRequest, so the S3 PUT is stubbed here.
const put = mock(async (...args: unknown[]) => void args);
mock.module("@/common/lib/presigned-upload", () => ({
  putPresignedFile: put,
  PresignedUploadError: class extends Error {},
}));

const { handleGetOrganizationChartUploadUrl } = await import("../models/mocks");
const { uploadOrganizationChart } = await import("./upload-organization-chart");

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  put.mockClear();
});
afterAll(() => server.close());

test("requests a URL with a safe name and the real size, then PUTs the file", async () => {
  let requested: unknown;
  server.use(
    handleGetOrganizationChartUploadUrl(async ({ request }) => {
      requested = await request.json();
      return Response.json({
        uploadUrl: "https://s3.test/upload/about/chart.png",
        contentType: "image/png",
        publicUrl: "https://s3.test/bucket/about/chart.png",
        key: "about/chart.png",
      });
    }),
  );
  const file = new File([new Uint8Array(512)], "조직도 2026.PNG");

  expect(await uploadOrganizationChart(file)).toBe("about/chart.png");
  expect(requested).toEqual({ fileName: "2026.png", contentLength: 512 });
  expect(put).toHaveBeenCalledTimes(1);
  expect(put.mock.calls[0]?.[1]).toBe(file);
});

test("fails without uploading when the backend refuses the file", async () => {
  server.use(
    handleGetOrganizationChartUploadUrl(() =>
      Response.json(
        { statusCode: 400, message: "Bad", error: "Bad Request" },
        { status: 400 },
      ),
    ),
  );

  await expect(
    uploadOrganizationChart(new File(["x"], "a.png")),
  ).rejects.toMatchObject({ statusCode: 400 });
  expect(put).not.toHaveBeenCalled();
});
