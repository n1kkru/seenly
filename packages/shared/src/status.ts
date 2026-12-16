export const MOVIE_STATUSES = ["WANT", "WATCHED"] as const;
export const TV_STATUSES = [
  "WANT",
  "WATCHED",
  "WATCHING",
  "DROPPED",
] as const;

export type MovieStatus = (typeof MOVIE_STATUSES)[number];
export type TvStatus = (typeof TV_STATUSES)[number];
export type UserTitleStatus = TvStatus;

export function isStatusAllowedForType(
  type: "MOVIE" | "TV",
  status: UserTitleStatus,
): boolean {
  if (type === "MOVIE") {
    return (MOVIE_STATUSES as readonly string[]).includes(status);
  }
  return (TV_STATUSES as readonly string[]).includes(status);
}

export function currentStatus(status: UserTitleStatus | "LOVED" | "REGRET" | null) {
  return status === "LOVED" || status === "REGRET" ? "WATCHED" : status;
}
