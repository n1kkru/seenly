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

export function progress(watches: Watch[], seasons: Title["seasons"]) {
  const regular = seasons?.filter(s => s.season_number > 0);
  if (!regular?.length || regular.some(s => s.episode_count == null)) return;
  const total = regular.reduce((sum, s) => sum + s.episode_count!, 0);
  const seen = regular.reduce((sum, s) => sum + Math.min(s.episode_count!,
    watches.filter(w => w.seasonNumber === s.season_number).length), 0);
  if (total) return { seen, total };
}
