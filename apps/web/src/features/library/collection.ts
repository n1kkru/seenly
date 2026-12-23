import type { Kind } from '@/entities/title/api/tmdb'
import type { Membership } from '@/features/library/status-buttons'

export type CollectionTitle = {
  id: string
  kind: Kind
  tmdbId: number | null
  name: string
  year: number | null
  posterPath: string | null
  status: Membership
}

export type Collection = {
  id: string
  name: string
  description: string
  author: string | null
  published: boolean
  mine: boolean
  signedIn: boolean
  saved: boolean
  titles: CollectionTitle[]
}


export function orderedTitles<T extends { id: string }>(titles: T[], order: string[]) {
  const ranks = new Map(order.map((id, index) => [id, index]))
  return [...titles].sort((a, b) => (ranks.get(a.id) ?? order.length) - (ranks.get(b.id) ?? order.length))
}
