import 'server-only'
import { prisma } from '@seenly/db'
import type { Kind } from '@/entities/title/api/tmdb'
import { auth } from '@/features/auth/server'

export async function loadPicker(kind: Kind, tmdbId: number) {
  const userId = (await auth())?.user?.id
  const lists = userId ? await prisma.collection.findMany({
    where: { ownerId: userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true, name: true,
      titles: { where: { tmdbId, type: kind === 'tv' ? 'TV' : 'MOVIE' }, select: { id: true } },
    },
  }) : []

  return { userId, lists: lists.map(({ id, name, titles }) => ({ id, name, included: titles.length > 0 })) }
}
