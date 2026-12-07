import { fetchAllNotices } from "@/features/notice";

// Read by functions/index.ts to send `/?p=<notice id>` to /notice/.
export async function GET() {
  const notices = await fetchAllNotices();
  return Response.json(notices.map((notice) => notice.id));
}
