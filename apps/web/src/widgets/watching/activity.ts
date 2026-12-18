import type { Title } from "@/entities/title/api/tmdb";

export type Watch = { seasonNumber: number; episodeNumber: number; watchedAt: Date };

export function watchingActivity(watches: Watch[], seasons: Title["seasons"], today: string) {
  const lastWatchedAt = Math.max(0, ...watches.map(watch => watch.watchedAt.getTime()));
  const lastSeason = Math.max(0, ...watches.map(watch => watch.seasonNumber));
  const newSeasonAt = Math.max(0, ...(seasons ?? [])
    .filter(season => lastSeason > 0 && season.season_number > lastSeason && season.air_date && season.air_date <= today)
    .map(season => Date.parse(season.air_date!))
    .filter(date => date > lastWatchedAt));

  return { activityAt: Math.max(lastWatchedAt, newSeasonAt), newSeason: newSeasonAt > 0 };
}
