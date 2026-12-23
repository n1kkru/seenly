import 'server-only'

import { orderedTitles, type Collection } from '@/features/library/collection'
import { currentStatus } from '@seenly/shared'
import { prisma } from '@seenly/db'

import type { Kind } from '@/entities/title/api/tmdb'

export type CollectionScope = {
  userId?: string
  library?: boolean
  target?: { kind: Kind; tmdbId: number }
}

export async function loadCollections({ userId, library, target }: CollectionScope, locale: string): Promise<Collection[]> {
  const owned = userId ? { ownerId: userId } : null
  const published = { published: true, titles: { some: {} } }
  const visible = owned
    ? { OR: [owned, library ? { published: true, savedBy: { some: { id: userId } } } : published] }
    : published
  const collections = await prisma.collection.findMany({
    where: target
      ? {
          AND: [
            visible,
            {
              titles: {
                some: {
                  tmdbId: target.tmdbId,
                  type: target.kind === 'movie' ? 'MOVIE' : 'TV',
                },
              },
            },
          ],
        }
      : visible,
    orderBy: { updatedAt: 'desc' },
    take: library || target ? undefined : 12,
    select: {
      id: true,
      name: true,
      ownerId: true,
      owner: { select: { username: true } },
      description: true,
      titleOrder: true,
      published: true,
      savedBy: userId ? { where: { id: userId }, select: { id: true } } : false,
      titles: {
        orderBy: { id: 'asc' },
        select: {
          id: true,
          type: true,
          tmdbId: true,
          posterPath: true,
          titleRu: true,
          titleEn: true,
          originalTitle: true,
          year: true,
          userTitles: userId ? { where: { userId }, select: { status: true } } : false,
        },
      },
    },
  })
  return collections.map(list => ({
    id: list.id,
    name: list.name,
    published: list.published,
    description: list.description,
    author: list.owner.username,
    signedIn: Boolean(userId),
    mine: list.ownerId === userId,
    saved: Boolean(list.savedBy?.length),
    titles: orderedTitles(list.titles, list.titleOrder).map(title => ({
      id: title.id,
      tmdbId: title.tmdbId,
      kind: title.type === 'TV' ? 'tv' : 'movie',
      posterPath: title.posterPath,
      year: title.year,
      status: currentStatus(title.userTitles?.[0]?.status ?? null),
      name: (locale === 'ru' && title.titleRu) || title.titleEn || title.originalTitle,
    })),
  }))
}
