"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@seenly/db";
import { getTitle, getEpisodes, displayName, year, type Kind } from "@/entities/title/api/tmdb";
import { currentStatus, isStatusAllowedForType, type UserTitleStatus } from "@seenly/shared";
import { hasWatchedSeries, markWatched, releasedSeasons } from "./series-progress";
import { auth } from "@/features/auth/server";

export type Target = { kind: Kind; id: number; locale: string };

type Change =
  | { action: "status"; status: UserTitleStatus | null }
  | { action: "rating"; score: number | null; season?: number }
  | { action: "season"; season: number }
  | { action: "episode"; season: number; episode: number; state: "seen" | null };

export async function updateTracker(target: Target, change: Change) {
  const userId = (await auth())?.user?.id;
  if (!userId) return "login";
  if (!target || !change) return "error";
  const { kind, id, locale } = target;
  if ((kind !== "movie" && kind !== "tv") || !Number.isInteger(id) || id < 1 || id > 2147483647 ||
      (locale !== "ru" && locale !== "en")) return "error";

  const type = kind === "movie" ? "MOVIE" : "TV";
  const season = change.action === "status" ? undefined : change.season;
  if (season !== undefined && (type !== "TV" || !Number.isInteger(season) || season < 0 || season > 2147483647)) return "error";
  if (change.action === "status") {
    if (change.status !== null && !isStatusAllowedForType(type, change.status)) return "error";
  } else if (change.action === "rating") {
    const { score } = change;
    if (score !== null && (!Number.isInteger(score) || score < 1 || score > 10)) return "error";
  } else if (change.action === "season") {
    if (season === undefined) return "error";
  } else if (change.action !== "episode" || season === undefined ||
    !Number.isInteger(change.episode) || !["seen", null].includes(change.state)) return "error";

  const key = { type, tmdbId: id } as const;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const episodes = season === undefined ? [] : await getEpisodes(id, season, locale);
    const numbers = episodes.map(e => e.episode_number);
    if (season !== undefined) {
      if (!episodes.length) return "error";
      if (change.action === "episode") {
        const episode = episodes.find(item => item.episode_number === change.episode);
        if (!episode || (change.state && episode.air_date && episode.air_date > today)) return "error";
      } else if (episodes.some(e => e.air_date && e.air_date > today)) return "error";
    }

    const existing = await prisma.title.findUnique({
      where: { type_tmdbId: key },
      select: { id: true, titleRu: true, titleEn: true },
    });
    const nameField = locale === "ru" ? "titleRu" : "titleEn";
    const watchAll = kind === "tv" && change.action === "status" && change.status === "WATCHED";
    const item = watchAll || !existing?.[nameField] ? await getTitle(kind, id, locale) : null;
    if ((!existing || watchAll) && !item) return "error";
    const marking = change.action === "season" || (change.action === "episode" && change.state === "seen");
    const checkingCompletion = marking && !episodes.some(e => e.air_date && e.air_date > today);
    const series = item ?? (checkingCompletion ? await getTitle(kind, id, locale).catch(() => null) : null);
    const seasons = series && (watchAll || checkingCompletion)
      ? await releasedSeasons(series, locale, today, checkingCompletion).catch(error => {
          if (watchAll) throw error;
          return [];
        })
      : [];
    const prompt = await prisma.$transaction(async (tx) => {
      let titleId = existing?.id;
      if (item) {
        const metadata = {
          originalTitle: item.original_title || item.original_name || displayName(item),
          [nameField]: displayName(item),
          posterPath: item.poster_path,
          year: Number(year(item)) || null,
          tmdbVoteAverage: item.vote_count ? item.vote_average : null,
        };
        const title = await tx.title.upsert({
          where: { type_tmdbId: key }, create: { ...key, ...metadata }, update: metadata,
        });
        titleId = title.id;
      }
      if (!titleId) throw new Error("Missing title");
      if (change.action === "episode" || change.action === "season") {
        const [entry] = await tx.userTitle.updateManyAndReturn({
          where: { userId, titleId, status: { in: ["WATCHED", "WATCHING", "DROPPED", "LOVED", "REGRET"] } },
          data: { updatedAt: new Date() },
          select: { id: true, status: true, ratingManual: true },
        });
        if (!entry) throw new Error("Inactive library entry");
        const scope = { userId, titleId, seasonNumber: change.season };
        const markedNumbers = change.action === "season" ? numbers : [change.episode];
        const resumed = currentStatus(entry.status) === "WATCHED" && marking &&
          await tx.episodeWatch.count({ where: { ...scope, skipped: false, episodeNumber: { in: markedNumbers } } }) < markedNumbers.length;
        if (change.action === "season") {
          await markWatched(tx, userId, titleId, [{ seasonNumber: change.season, numbers }]);
        } else if (change.state === null) {
          const key = { ...scope, episodeNumber: change.episode };
          const removed = await tx.episodeWatch.deleteMany({ where: { ...key, skipped: false } });
          if (removed.count) {
            await tx.userTitle.updateMany({
              where: { userId, titleId, status: { in: ["WATCHED", "LOVED", "REGRET"] } },
              data: { status: "WATCHING", statusChangedAt: new Date() },
            });
          }
        } else {
          const key = { ...scope, episodeNumber: change.episode };
          const data = { skipped: false, watchedAt: new Date() };
          await tx.episodeWatch.upsert({
            where: { userId_titleId_seasonNumber_episodeNumber: key },
            create: { ...key, ...data }, update: data,
          });
        }
        if ((entry.status === "WATCHING" && seasons.length) || resumed) {
          const watches = await tx.episodeWatch.findMany({
            where: { userId, titleId, skipped: false },
            select: { seasonNumber: true, episodeNumber: true },
          });
          const complete = hasWatchedSeries(seasons, watches);
          if (complete && entry.status === "WATCHING") {
            await tx.userTitle.update({
              where: { id: entry.id },
              data: { status: "WATCHED", statusChangedAt: new Date() },
            });
            return !entry.ratingManual;
          }
          if (!complete && resumed) {
            await tx.userTitle.update({
              where: { id: entry.id },
              data: { status: "WATCHING", statusChangedAt: new Date() },
            });
          }
        }
        return;
      }

      const data = change.action === "status"
        ? { status: change.status, statusChangedAt: new Date() }
        : season !== undefined ? { updatedAt: new Date() } : {
            rating: change.score,
            ratingManual: change.score !== null,
            ...(kind === "movie" && change.score !== null
              ? { status: "WATCHED" as const, statusChangedAt: new Date() }
              : {}),
          };
      const entry = await tx.userTitle.upsert({
        where: { userId_titleId: { userId, titleId } },
        create: { userId, titleId, ...data },
        update: data,
      });
      if (watchAll) await markWatched(tx, userId, titleId, seasons);
      if (change.action === "rating" && season !== undefined) {
        const key = { userTitleId: entry.id, seasonNumber: season };
        if (change.score === null) {
          await tx.seasonRating.deleteMany({ where: key });
        } else {
          const seen = await tx.episodeWatch.count({
            where: { userId, titleId, seasonNumber: season, skipped: false, episodeNumber: { in: numbers } },
          });
          if (seen !== numbers.length) throw new Error("Season incomplete");
          await tx.seasonRating.upsert({
            where: { userTitleId_seasonNumber: key },
            create: { ...key, rating: change.score }, update: { rating: change.score },
          });
        }
      }
    });
    revalidatePath("/", "layout");
    return prompt ? "rate" : "saved";
  } catch {
    return "error";
  }
}
