/** Season ratings are 1–10. Overall is ceil(avg of rated seasons) until overridden. */
export function overallFromSeasonRatings(
  seasonRatings: readonly number[],
  manualOverall?: number | null,
): number | null {
  if (manualOverall != null) {
    return clampScore(manualOverall);
  }
  const valid = seasonRatings.filter((n) => Number.isFinite(n) && n >= 1 && n <= 10);
  if (valid.length === 0) {
    return null;
  }
  const avg = valid.reduce((sum, n) => sum + n, 0) / valid.length;
  return clampScore(Math.ceil(avg));
}

export function clampScore(n: number): number {
  return Math.min(10, Math.max(1, Math.round(n)));
}
