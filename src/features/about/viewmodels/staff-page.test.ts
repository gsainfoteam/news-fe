import { describe, expect, test } from "bun:test";

import { groupStaff } from "./staff-page";
import { MOCK_STAFF } from "../models/mocks";

describe("groupStaff", () => {
  test("groups by department in masthead order and hides empty ones", () => {
    const groups = groupStaff([
      { id: "1", name: "한지민", role: "ALUMNI", picture: null },
      { id: "2", name: "최하은", role: "DESIGNER", picture: null },
      { id: "3", name: "김도윤", role: "SENIOR_DESIGNER", picture: null },
      { id: "4", name: "박서윤", role: "CUB_REPORTER", picture: null },
    ]);
    expect(groups.map((g) => g.department)).toEqual([
      "design",
      "cub",
      "alumni",
    ]);
    expect(groups[0].members.map((m) => m.name)).toEqual(["김도윤", "최하은"]);
  });

  test("sorts by role, then name", () => {
    const [reporting] = groupStaff([
      { id: "5", name: "가나다", role: "REPORTING_REPORTER", picture: null },
      {
        id: "6",
        name: "하나",
        role: "REPORTING_SENIOR_REPORTER",
        picture: null,
      },
      {
        id: "7",
        name: "다라",
        role: "REPORTING_SENIOR_REPORTER",
        picture: null,
      },
    ]);
    expect(reporting.members.map((m) => m.name)).toEqual([
      "다라",
      "하나",
      "가나다",
    ]);
  });

  test("keeps every mock member and nothing for an empty list", () => {
    const count = groupStaff(MOCK_STAFF).flatMap((g) => g.members).length;
    expect(count).toBe(MOCK_STAFF.length);
    expect(groupStaff([])).toEqual([]);
  });
});
