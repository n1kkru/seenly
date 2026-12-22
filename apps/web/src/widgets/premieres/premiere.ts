import type { Title } from "@/entities/title/api/tmdb";
import type { TrackedSeries } from "@/features/library/tracked-series";

export function premiere(title: Title | null, today: string) {
  const next = title?.next_episode_to_air;
  if (next?.air_date && next.air_date > today && next.season_number > 0) {
    return { date: next.air_date, season: next.season_number, episode: next.episode_number };
  }
  const season = title?.seasons?.find(s => s.season_number > 0 && s.air_date && s.air_date > today);
  if (season?.air_date) return { date: season.air_date, season: season.season_number, episode: 1 };
}

export function upcomingEpisodes(tracked: TrackedSeries[], today: string) {
  return tracked.flatMap(({ series, title }) => {
    const next = premiere(title, today);
    return next ? [{ series, ...next }] : [];
  }).sort((a, b) => a.date.localeCompare(b.date));
}
