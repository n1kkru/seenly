"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { prisma } from "@seenly/db";
import { auth } from "@/features/auth/server";
import { displayName, getTitle, year } from "@/entities/title/api/tmdb";

export async function changeCollection(_previous: string, form: FormData) {
  const ownerId = (await auth())?.user?.id;
  if (!ownerId) return "error";
  const action = form.get("action");
  const id = form.get("collection");
  const name = String(form.get("name") ?? "").trim();
  if (typeof id !== "string" || id.length > 100 || name.length > 80) return "error";
  try {
    if (action === "create" && name) {
      await prisma.collection.create({ data: { ownerId, name } });
    } else if (action === "save" || action === "unsave") {
      const user = { id: ownerId };
      await prisma.collection.update({
        where: { id, published: true, ownerId: { not: ownerId } },
        data: { savedBy: action === "save" ? { connect: user } : { disconnect: user } },
      });
    } else if (action === "publish" || action === "hide") {
      await prisma.collection.update({ where: { id, ownerId }, data: { published: action === "publish" } });
    } else if (action === "remove") {
      const titleId = form.get("title");
      if (typeof titleId !== "string" || !titleId) return "error";
      await prisma.collection.update({ where: { id, ownerId }, data: { titles: { disconnect: { id: titleId } } } });
    } else if (action === "add") {
      const kind = form.get("kind");
      const tmdbId = Number(form.get("tmdbId"));
      if ((kind !== "tv" && kind !== "movie") || !Number.isInteger(tmdbId) || tmdbId < 1 || tmdbId > 2147483647) return "error";
      if (!id && !name) return "error";
      const locale = await getLocale();
      const item = await getTitle(kind, tmdbId, locale);
      if (!item || item.id !== tmdbId) return "error";
      const key = { type: kind === "tv" ? "TV" : "MOVIE", tmdbId } as const;
      const titles = { connectOrCreate: {
        where: { type_tmdbId: key },
        create: {
          ...key, originalTitle: item.original_title || item.original_name || displayName(item),
          [locale === "ru" ? "titleRu" : "titleEn"]: displayName(item),
          posterPath: item.poster_path, year: Number(year(item)) || null,
          tmdbVoteAverage: item.vote_count ? item.vote_average : null,
        },
      } };
      if (id) await prisma.collection.update({ where: { id, ownerId }, data: { titles } });
      else await prisma.collection.create({ data: { ownerId, name, titles } });
    } else return "error";
  } catch {
    return "error";
  }
  revalidatePath("/", "layout");
  return "done";
}
