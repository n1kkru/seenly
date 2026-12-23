import { getEpisodes } from "@/entities/title/api/tmdb";
import { loadTrackedSeries } from "@/features/library/tracked-series";
import { progress, watchingActivity } from "./activity";

export async function loadWatching(userId: string, locale: string) {
  const tracked = await loadTrackedSeries(userId, locale);
  const today = new Date().toISOString().slice(0, 10);
  return tracked.flatMap(({ series, watches, title, watching }) => {
    const activity = watchingActivity(watches, title?.seasons, today);
    if (!watching && !activity.newSeason) return [];
    return [{
      ...activity,
      series: { ...series, progress: progress(watches, title?.seasons) },
      watches, title, today,
    }];
  }).sort((a, b) => b.activityAt - a.activityAt);
}

export type WatchingSeries = Awaited<ReturnType<typeof loadWatching>>[number];

export async function nextEpisode({ series, title, watches, today }: WatchingSeries, locale: string) {
  try {
    if (!title?.seasons?.length) throw new Error("Missing seasons");
    for (const { season_number: season, episode_count: count } of title.seasons) {
      if (season < 1) continue;
      const seen = new Set(watches.filter(w => w.seasonNumber === season).map(w => w.episodeNumber));
      if (count && seen.size === count) continue;
      const episodes = await getEpisodes(series.id, season, locale);
      if (!episodes.length && count) throw new Error("Missing episodes");
      const next = episodes.find(e => !seen.has(e.episode_number));
      if (next) {
        return {
          state: "episode" as const, season, episode: next.episode_number,
          image: next.still_path, description: next.name,
          future: next.air_date && next.air_date > today ? next.air_date : undefined,
        };
      }
    }
    return { state: "caughtUp" as const };
  } catch {
    return { state: "error" as const };
  }
}
