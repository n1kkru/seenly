'use server'

import { getLocale } from 'next-intl/server'
import { prisma } from '@seenly/db'
import { orderedTitles } from '@/features/library/collection'
import { auth } from '@/features/auth/server'
import { displayName, similarTitles, year, type Kind } from '@/entities/title/api/tmdb'

export async function loadRecommendations(collectionId: string) {
  const ownerId = (await auth())?.user?.id
  if (!ownerId || typeof collectionId !== 'string' || collectionId.length > 100) return []
  const collection = await prisma.collection.findFirst({
    where: { id: collectionId, ownerId },
    select: { titleOrder: true, titles: { orderBy: { id: 'asc' }, where: { tmdbId: { not: null } }, select: { id: true, type: true, tmdbId: true } } },
  })
  if (!collection) return []
  const locale = await getLocale()
  const existing = new Set(collection.titles.map(title => title.type.toLowerCase() + '/' + title.tmdbId))
  const seeds = orderedTitles(collection.titles, collection.titleOrder).slice(0, 3)
  const groups = await Promise.all(seeds.map(async seed => {
    const kind: Kind = seed.type === 'TV' ? 'tv' : 'movie'
    const items = await similarTitles(kind, seed.tmdbId!, locale).catch(() => [])
    return items.map(item => ({
      kind, id: item.id, name: displayName(item), poster: item.poster_path, year: year(item),
      score: item.vote_count ? item.vote_average : null,
    }))
  }))
  const results = []
  for (let index = 0; index < Math.max(...groups.map(group => group.length)); index++) {
    for (const group of groups) {
      const item = group[index]
      if (!item) continue
      const key = item.kind + '/' + item.id
      if (existing.has(key)) continue
      existing.add(key)
      results.push(item)
      if (results.length === 16) return results
    }
  }
  return results
}
