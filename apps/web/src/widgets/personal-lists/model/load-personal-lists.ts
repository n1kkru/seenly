import "server-only";
import { prisma } from "@seenly/db";
import { currentStatus, TV_STATUSES, overallFromSeasonRatings } from "@seenly/shared";
import type { Card } from "@/widgets/cards/card-item";

export async function loadPersonalLists(userId: string, locale: string, list?: string | string[]) {
  const current = TV_STATUSES.find(value => value.toLowerCase() === list) ?? "WATCHED";
  const rows = await prisma.userTitle.findMany({
    where: { userId, status: { not: null }, title: { tmdbId: { not: null } } },
    orderBy: { statusChangedAt: "desc" },
    select: { status: true, rating: true, ratingManual: true,
      seasonRatings: { select: { rating: true } }, title: { select: {
      tmdbId: true, type: true, originalTitle: true, titleRu: true, titleEn: true,
      year: true, posterPath: true, tmdbVoteAverage: true,
    } } },
  });
  const items: Card[] = [];
  const counts = { WANT: 0, WATCHED: 0, WATCHING: 0, DROPPED: 0 };
  for (const { title, status: stored, rating, ratingManual, seasonRatings } of rows) {
    const status = currentStatus(stored);
    if (!status || title.tmdbId == null) continue;
    counts[status]++;
    if (status === current) items.push({
      id: title.tmdbId, kind: title.type === "TV" ? "tv" : "movie", status,
      name: (locale === "ru" && title.titleRu) || title.titleEn || title.originalTitle,
      year: title.year, poster: title.posterPath, score: title.tmdbVoteAverage,
      rating: overallFromSeasonRatings(seasonRatings.map(item => item.rating), ratingManual ? rating : null),
    });
  }
  return { current, items, counts };
}
