import { Suspense } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { displayName, isPreview, searchTitles, year, type Kind } from '@/entities/title/api/tmdb'
import { loadMemberships } from '@/features/library/read'
import { readFilters, searchQuery, type SearchFilters, type SearchParams } from '@/features/search/filters'
import { SearchForm } from '@/features/search/search-form'
import { SearchPosition } from '@/features/search/search-position'
import { Link } from '@/shared/i18n/navigation'
import { Title } from '@/shared/ui/title/title'
import { TitleGrid } from '@/widgets/title-grid/title-grid'
import { CardSkeletons } from '@/widgets/cards/card-skeletons'
import './search.scss'

async function Results({ filters, locale }: { filters: SearchFilters; locale: string }) {
  const t = await getTranslations('search')
  const catalogue = await getTranslations('catalogue')
  const data = await searchTitles(filters, locale).catch(() => null)
  if (!data) return <p role="alert">{catalogue('error')}</p>
  const { results, pages } = data
  const { signedIn, memberships } = await loadMemberships(results.map(item => item.id))
  const cards = results.map(item => {
    const kind: Kind = item.media_type === 'tv' ? 'tv' : 'movie'
    const membership = memberships.get(kind + '/' + item.id)
    return {
      id: item.id, kind, name: displayName(item), year: year(item), poster: item.poster_path,
      score: item.vote_count ? item.vote_average : null,
      status: membership?.status ?? null, rating: membership?.rating ?? null,
    }
  })
  const { page } = filters
  const from = new URLSearchParams(searchQuery(filters)).toString()
  const href = (page: number) => ({ pathname: '/search', query: searchQuery({ ...filters, page }) })
  const first = Math.max(1, Math.min(page - 2, pages - 4))
  return <>
    {cards.length ? <SearchPosition query={from}>
      <TitleGrid items={cards} signedIn={signedIn} from={from} />
    </SearchPosition> : <p>{t('none')}</p>}
    {(pages > 1 || page > 1) && <nav className="search-page__pagination" aria-label={t('pagination')}>
      {page > 1 && <Link prefetch={false} href={href(page - 1)} aria-label={t('previous')}>←</Link>}
      {Array.from({ length: Math.min(5, pages) }, (_, index) => first + index).map(number =>
        <Link key={number} href={href(number)} prefetch={false} aria-current={page === number ? 'page' : undefined}>
          {number}
        </Link>)}
      {page < pages && <Link prefetch={false} href={href(page + 1)} aria-label={t('next')}>→</Link>}
      {pages === 0 && <Link href={href(1)}>1</Link>}
    </nav>}
  </>
}

export default async function SearchPage({ params, searchParams }: {
  params: Promise<{ locale: string }>; searchParams: Promise<SearchParams>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const filters = readFilters(await searchParams)
  const t = await getTranslations('search')
  return <section className="search-page">
    <Title tag="h1">{t('title')}</Title>
    <SearchForm filters={filters} maxYear={new Date().getUTCFullYear() + 5} />
    {isPreview() && <p>{(await getTranslations('catalogue'))('preview')}</p>}
    <Title>{filters.q ? t('results') : t('popular')}</Title>
    <Suspense key={JSON.stringify(filters)} fallback={<CardSkeletons />}>
      <Results filters={filters} locale={locale} />
    </Suspense>
  </section>
}
