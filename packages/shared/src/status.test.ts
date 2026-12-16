import { describe, expect, it } from "vitest";
import { currentStatus, isStatusAllowedForType, TV_STATUSES } from "./status";

describe("library status", () => {
  it("restricts watching and dropped to series", () => {
    for (const status of TV_STATUSES) {
      expect(isStatusAllowedForType("TV", status)).toBe(true);
      expect(isStatusAllowedForType("MOVIE", status)).toBe(["WANT", "WATCHED"].includes(status));
    }
  });

  it("keeps legacy reactions in watched and preserves an empty status", () => {
    expect(currentStatus("LOVED")).toBe("WATCHED");
    expect(currentStatus("REGRET")).toBe("WATCHED");
    expect(currentStatus(null)).toBeNull();
    expect(TV_STATUSES).toHaveLength(4);
  });
});
