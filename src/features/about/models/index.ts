import {
  type AboutDto,
  type CreateHistoryDto,
  type HistoryDto,
  type StaffDto,
  type UpdateAboutDto,
} from "@/@types/api/types.gen";
import {
  zCreateAboutUploadUrlDto,
  zCreateHistoryDto,
  zUpdateAboutDto,
} from "@/@types/api/zod.gen";

export {
  getAbout as fetchAbout,
  getOrganizationChartUploadUrl as requestOrganizationChartUpload,
  getStaff as fetchStaff,
} from "@/@types/api/sdk.gen";
export {
  createHistoryMutation,
  deleteHistoryMutation,
  getAboutOptions as aboutQuery,
  getAboutQueryKey as aboutQueryKey,
  updateAboutMutation,
  updateHistoryMutation,
} from "@/@types/api/@tanstack/react-query.gen";
export { putPresignedFile as putOrganizationChart } from "@/common/lib/presigned-upload";

export type About = AboutDto;
export type HistoryEntry = HistoryDto;
export type StaffMember = StaffDto;

/** PATCH /about body; `organizationChartKey: null` removes the chart. */
export type AboutUpdate = UpdateAboutDto;

// The chart is saved on its own, so the about form leaves its key out.
export type AboutInput = Omit<UpdateAboutDto, "organizationChartKey">;
export const zAboutInput = zUpdateAboutDto.omit({ organizationChartKey: true });

export type HistoryInput = CreateHistoryDto;
export const zHistoryInput = zCreateHistoryDto;

export const zOrganizationChartRequest = zCreateAboutUploadUrlDto;
