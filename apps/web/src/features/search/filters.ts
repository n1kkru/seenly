import type { Kind } from '@/entities/title/api/tmdb'

export type SearchFilters = { q: string; type: Kind | 'all'; year: string; page: number }
export type SearchParams = Record<string, string | string[] | undefined>

export function readFilters({ q, type, year, page }: SearchParams): SearchFilters {
  return {
    q: typeof q === 'string' ? q.trim().slice(0, 200) : '',
    type: type === 'movie' || type === 'tv' ? type : 'all',
    year: typeof year === 'string' && /^(18|19|20|21)\d{2}$/.test(year) ? year : '',
    page: typeof page === 'string' && /^[1-9]\d{0,2}$/.test(page) ? Math.min(Number(page), 500) : 1,
  }
}

export function searchQuery({ q, type, year, page }: SearchFilters) {
  const params: Record<string, string> = {}
  if (q) params.q = q
  if (type !== 'all') params.type = type
  if (year) params.year = year
  if (page > 1) params.page = String(page)
  return params
}
