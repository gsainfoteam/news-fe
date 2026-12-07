import { type MemberRole } from "@/features/auth";

import { fetchStaff, type StaffMember } from "../models";

// Departments as on the old site; the order inside each is the masthead's.
export const DEPARTMENTS = {
  editorial: ["EDITOR_IN_CHIEF", "DEPUTY_EDITOR_IN_CHIEF"],
  reporting: ["REPORTING_SENIOR_REPORTER", "REPORTING_REPORTER"],
  design: ["SENIOR_DESIGNER", "DESIGNER"],
  digital: ["DIGITAL_SENIOR_REPORTER", "DIGITAL_REPORTER"],
  cub: ["CUB_REPORTER"],
  alumni: ["ALUMNI"],
} as const satisfies Record<string, readonly MemberRole[]>;

export type Department = keyof typeof DEPARTMENTS;
export type StaffGroup = { department: Department; members: StaffMember[] };

// Empty departments are left out; a role in no department is dropped.
export function groupStaff(
  staff: readonly StaffMember[],
  lng = "ko",
): StaffGroup[] {
  return (Object.keys(DEPARTMENTS) as Department[])
    .map((department) => {
      const roles: readonly MemberRole[] = DEPARTMENTS[department];
      const members = staff
        .filter((m) => roles.includes(m.role))
        .sort(
          (a, b) =>
            roles.indexOf(a.role) - roles.indexOf(b.role) ||
            a.name.localeCompare(b.name, lng),
        );
      return { department, members };
    })
    .filter((group) => group.members.length > 0);
}

let staff: Promise<StaffMember[]> | undefined;

// Build only. `/about/staff` and `/en/about/staff` share one request.
export function loadStaff(): Promise<StaffMember[]> {
  staff ??= fetchStaff({ throwOnError: true })
    .then(({ data }) => data)
    .catch((error: unknown) => {
      staff = undefined;
      throw error;
    });
  return staff;
}
