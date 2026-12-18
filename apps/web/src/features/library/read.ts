import "server-only";
import { currentStatus, overallFromSeasonRatings } from "@seenly/shared";
import { prisma } from "@seenly/db";
import { auth } from "@/features/auth/server";
import type { Membership } from "./status-buttons";

export async function loadMemberships(ids: number[]) {
  const userId = (await auth())?.user?.id;
  const memberships = new Map<string, { status: Membership; rating: number | null }>();
  if (userId && ids.length) {
    const rows = await prisma.userTitle.findMany({
      where: { userId, title: { tmdbId: { in: ids } } },
      select: { status: true, rating: true, ratingManual: true,
        seasonRatings: { select: { rating: true } }, title: { select: { type: true, tmdbId: true } } },
    });
    for (const { title, status, rating, ratingManual, seasonRatings } of rows) {
      memberships.set(title.type.toLowerCase() + "/" + title.tmdbId, {
        status: currentStatus(status),
        rating: overallFromSeasonRatings(seasonRatings.map(item => item.rating), ratingManual ? rating : null),
      });
    }
  }
  return { signedIn: Boolean(userId), memberships };
}

export async function loadTracker(kind: "tv" | "movie", tmdbId: number) {
  const userId = (await auth())?.user?.id;
  if (!userId) return { signedIn: false, entry: null };
  const entry = await prisma.userTitle.findFirst({
    where: { userId, title: { type: kind === "tv" ? "TV" : "MOVIE", tmdbId } },
    select: {
      id: true, status: true, rating: true, ratingManual: true,
      seasonRatings: { select: { seasonNumber: true, rating: true } },
      title: { select: { episodeWatches: {
        where: { userId, skipped: false }, select: { seasonNumber: true, episodeNumber: true },
      } } },
    },
  });
  return { signedIn: true, entry: entry && { ...entry, status: currentStatus(entry.status) } };
}
