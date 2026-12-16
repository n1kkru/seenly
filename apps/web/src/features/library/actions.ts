"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@seenly/db";
import { getTitle, getEpisodes, displayName, year, type Kind } from "@/entities/title/api/tmdb";
import { isStatusAllowedForType, type UserTitleStatus } from "@seenly/shared";
import { auth } from "@/features/auth/server";

export type Target = { kind: Kind; id: number; locale: string };

type Change =
  | { action: "status"; status: UserTitleStatus | null }
  | { action: "rating"; score: number | null; season?: number }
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
  } else if (change.action !== "episode" || season === undefined ||
    !Number.isInteger(change.episode) || !["seen", null].includes(change.state)) return "error";

  const key = { type, tmdbId: id } as const;
  try {
    if (season !== undefined) {
      const episodes = await getEpisodes(id, season, locale);
      if (!episodes.length) return "error";
      if (change.action === "episode") {
        const episode = episodes.find(item => item.episode_number === change.episode);
        if (!episode || (change.state && episode.air_date && episode.air_date > new Date().toISOString().slice(0, 10))) return "error";
      }
    }

    const existing = await prisma.title.findUnique({
      where: { type_tmdbId: key },
      select: { id: true, titleRu: true, titleEn: true },
    });
    const nameField = locale === "ru" ? "titleRu" : "titleEn";
    const item = existing?.[nameField] ? null : await getTitle(kind, id, locale);
    if (!existing && !item) return "error";
    await prisma.$transaction(async (tx) => {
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
      if (change.action === "episode") {
        const allowed = await tx.userTitle.updateMany({
          where: { userId, titleId, status: { in: ["WATCHED", "WATCHING", "LOVED", "REGRET"] } },
          data: { updatedAt: new Date() },
        });
        if (!allowed.count) throw new Error("Inactive library entry");
        const key = { userId, titleId, seasonNumber: change.season, episodeNumber: change.episode };
        if (change.state === null) {
          await tx.episodeWatch.deleteMany({ where: key });
        } else {
          const data = { skipped: false, watchedAt: new Date() };
          await tx.episodeWatch.upsert({
            where: { userId_titleId_seasonNumber_episodeNumber: key },
            create: { ...key, ...data }, update: data,
          });
        }
        return;
      }

      const data = change.action === "status"
        ? { status: change.status, statusChangedAt: new Date() }
        : season === undefined ? { rating: change.score, ratingManual: change.score !== null } : {};
      const entry = await tx.userTitle.upsert({
        where: { userId_titleId: { userId, titleId } },
        create: { userId, titleId, ...data },
        update: data,
      });
      if (change.action === "rating" && season !== undefined) {
        const key = { userTitleId: entry.id, seasonNumber: season };
        if (change.score === null) {
          await tx.seasonRating.deleteMany({ where: key });
        } else {
          await tx.seasonRating.upsert({
            where: { userTitleId_seasonNumber: key },
            create: { ...key, rating: change.score }, update: { rating: change.score },
          });
        }
      }
    });
  } catch {
    return "error";
  }
  revalidatePath("/", "layout");
  return "saved";
}
