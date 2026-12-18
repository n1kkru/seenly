import "server-only";
import type { Prisma } from "@seenly/db";
import { getEpisodes, type Title } from "@/entities/title/api/tmdb";

type Season = { seasonNumber: number; numbers: number[] };

export async function releasedSeasons(title: Title, locale: string, today: string, requireAllReleased = false) {
  if (!title.seasons) throw new Error("Missing series data");
  const result: Season[] = [];
  // Bound simultaneous TMDB requests for long-running shows.
  for (let i = 0; i < title.seasons.length; i += 5) {
    const batch = title.seasons.slice(i, i + 5);
    const seasons = await Promise.all(batch.map(async ({ season_number, episode_count }) => {
      const episodes = await getEpisodes(title.id, season_number, locale);
      if (!episodes.length && episode_count !== 0) throw new Error("Missing season data");
      const numbers = episodes.filter(e => !e.air_date || e.air_date <= today).map(e => e.episode_number);
      return { seasonNumber: season_number, numbers, allReleased: numbers.length === episodes.length };
    }));
    if (requireAllReleased && seasons.some(s => !s.allReleased)) return [];
    result.push(...seasons.filter(s => s.numbers.length));
  }
  return result;
}

export function hasWatchedSeries(seasons: Season[], watches: { seasonNumber: number; episodeNumber: number }[]) {
  const seen = new Set(watches.map(w => `${w.seasonNumber}:${w.episodeNumber}`));
  return seasons.length > 0 && seasons.every(({ seasonNumber, numbers }) =>
    numbers.every(episodeNumber => seen.has(`${seasonNumber}:${episodeNumber}`)));
}

export async function markWatched(
  tx: Prisma.TransactionClient, userId: string, titleId: string, seasons: Season[],
) {
  if (!seasons.length) return;
  await tx.episodeWatch.updateMany({
    where: {
      userId, titleId, skipped: true,
      OR: seasons.map(({ seasonNumber, numbers }) => ({ seasonNumber, episodeNumber: { in: numbers } })),
    },
    data: { skipped: false, watchedAt: new Date() },
  });
  await tx.episodeWatch.createMany({
    data: seasons.flatMap(({ seasonNumber, numbers }) =>
      numbers.map(episodeNumber => ({ userId, titleId, seasonNumber, episodeNumber }))),
    skipDuplicates: true,
  });
}
