import "server-only";
import { prisma } from "@seenly/db";
import type { Kind } from "@/entities/title/api/tmdb";

export type CollectionScope = {
  userId?: string;
  library?: boolean;
  target?: { kind: Kind; tmdbId: number };
};

export async function loadCollections({ userId, library, target }: CollectionScope, locale: string) {
  const owned = userId ? { ownerId: userId } : null;
  const published = { published: true, titles: { some: {} } };
  const visible = owned ? { OR: [owned, library ? { published: true, savedBy: { some: { id: userId } } } : published] } : published;
  const collections = await prisma.collection.findMany({
    where: target ? { AND: [visible, { titles: { some: {
      tmdbId: target.tmdbId, type: target.kind === "movie" ? "MOVIE" : "TV",
    } } }] } : visible,
    orderBy: { updatedAt: "desc" },
    take: library || target ? undefined : 12,
    select: {
      id: true, name: true, ownerId: true, published: true,
      savedBy: userId ? { where: { id: userId }, select: { id: true } } : false,
      titles: { select: { id: true, type: true, tmdbId: true, posterPath: true, titleRu: true, titleEn: true, originalTitle: true, year: true } },
    },
  });
  return collections.map(list => ({
    id: list.id, name: list.name, published: list.published,
    mine: list.ownerId === userId, saved: Boolean(list.savedBy?.length),
    posters: list.titles.filter(title => title.posterPath).slice(0, 4),
    titles: list.titles.map(title => ({
      ...title, name: (locale === "ru" && title.titleRu) || title.titleEn || title.originalTitle,
    })),
  }));
}
