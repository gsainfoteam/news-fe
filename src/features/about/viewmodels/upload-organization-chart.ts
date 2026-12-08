import { toSafeFileName } from "@/common/lib/file-name";

import {
  putOrganizationChart,
  requestOrganizationChartUpload,
  zOrganizationChartRequest,
} from "../models";

export async function uploadOrganizationChart(file: File) {
  const { data: upload } = await requestOrganizationChartUpload({
    body: zOrganizationChartRequest.parse({
      fileName: toSafeFileName(file.name),
      contentLength: file.size,
    }),
    throwOnError: true,
  });
  await putOrganizationChart(upload, file);
  return upload.key;
}
