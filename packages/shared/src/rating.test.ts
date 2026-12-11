import { describe, expect, it } from "vitest";
import { overallFromSeasonRatings } from "./rating";

describe("overallFromSeasonRatings", () => {
  it("returns null without seasons or manual score", () => {
    expect(overallFromSeasonRatings([])).toBeNull();
  });

  it("ceils the average of season scores", () => {
    expect(overallFromSeasonRatings([7, 8])).toBe(8);
    expect(overallFromSeasonRatings([5, 6, 6])).toBe(6);
  });

  it("prefers a manual overall rating", () => {
    expect(overallFromSeasonRatings([10, 10], 4)).toBe(4);
  });
});
