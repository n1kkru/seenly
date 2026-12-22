import "server-only";
import { cache } from "react";
import { prisma } from "@seenly/db";
import { getTitle } from "@/entities/title/api/tmdb";

export const loadTrackedSeries = cache(async (userId: string, locale: string) => {
  const rows = await prisma.userTitle.findMany({
    where: { userId, status: { in: ["WATCHING", "WATCHED", "LOVED", "REGRET"] }, title: { type: "TV", tmdbId: { not: null } } },
    orderBy: { statusChangedAt: "desc" },
    select: { status: true, title: { select: {
      tmdbId: true, titleRu: true, titleEn: true, originalTitle: true, posterPath: true,
      episodeWatches: { where: { userId, skipped: false }, select: { seasonNumber: true, episodeNumber: true, watchedAt: true } },
    } } },
  });

  const tracked = await Promise.all(rows.map(async ({ status, title }) => {
    if (!title.tmdbId) return null;
    const watches = title.episodeWatches;
    if (status !== "WATCHING" && !watches.length) return null;
    const series = {
      id: title.tmdbId, image: title.posterPath,
      name: (locale === "ru" && title.titleRu) || title.titleEn || title.originalTitle,
    };
    const details = await getTitle("tv", series.id, locale).catch(() => null);
    return {
      series: { ...series, image: details?.backdrop_path || series.image },
      watching: status === "WATCHING",
      title: details,
      watches,
    };
  }));
  return tracked.filter(item => item !== null);
});

export type TrackedSeries = Awaited<ReturnType<typeof loadTrackedSeries>>[number];
