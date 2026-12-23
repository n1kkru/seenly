import type { CollectionTitle } from '@/features/library/collection'

export function previewTitles(titles: CollectionTitle[]) {
  const withPoster = titles.filter(title => title.posterPath)
  const visible = withPoster.slice(0, titles.length > 5 || withPoster.length < titles.length ? 4 : 5)
  return { visible, remaining: titles.length - visible.length }
}
