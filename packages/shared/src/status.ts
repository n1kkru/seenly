export const MOVIE_STATUSES = ["WANT", "WATCHED", "LOVED", "REGRET"] as const;
export const TV_STATUSES = [
  "WANT",
  "WATCHED",
  "LOVED",
  "REGRET",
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
