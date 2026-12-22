'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useTransition } from 'react'
import { useRouter } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button/button'
import { readFilters, searchQuery, type SearchFilters } from './filters'

export function SearchForm({ filters, maxYear }: { filters: SearchFilters; maxYear: number }) {
  const t = useTranslations('search')
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const form = useRef<HTMLFormElement>(null)
  const initialQuery = useRef(filters.q)
  const [pending, start] = useTransition()

  function search() {
    clearTimeout(timer.current)
    timer.current = undefined
    const data = new FormData(form.current!)
    const query = searchQuery(readFilters({
      q: String(data.get('q') ?? ''),
      type: String(data.get('type') ?? ''),
      year: String(data.get('year') ?? ''),
    }))
    start(() => router.replace({ pathname: '/search', query }, { scroll: false }))
  }

  useEffect(() => {
    const el = form.current!
    if (new FormData(el).get('q') !== initialQuery.current) {
      timer.current = setTimeout(() => el.requestSubmit(), 300)
    }
    return () => clearTimeout(timer.current)
  }, [])

  useEffect(() => {
    if (pending || timer.current || !form.current) return
    const fields = form.current.elements
    const input = fields.namedItem('q') as HTMLInputElement
    if (input.value.trim() !== filters.q) input.value = filters.q
    const year = fields.namedItem('year') as HTMLSelectElement
    year.value = filters.year
    const types = fields.namedItem('type') as RadioNodeList
    types.value = filters.type
  }, [filters.q, filters.type, filters.year, pending])

  return <form ref={form} className="search-form" role="search" aria-busy={pending}
    onSubmit={event => { event.preventDefault(); search() }}>
    <div className="search-form__row">
      <input className="search-form__input" type="search" name="q" defaultValue={filters.q} maxLength={200}
        aria-label={t('placeholder')} placeholder={t('placeholder')}
        onChange={event => {
          clearTimeout(timer.current)
          if (event.currentTarget.value) timer.current = setTimeout(search, 300)
          else search()
        }} />
      <Button type="submit">{pending ? '…' : t('submit')}</Button>
    </div>
    <div className="search-form__filters">
      <fieldset className="search-form__types">
        <legend className="sr-only">{t('type')}</legend>
        {(['all', 'movie', 'tv'] as const).map(type => (
          <label key={type} className="search-form__type">
            <input type="radio" name="type" className="sr-only" value={type}
              defaultChecked={filters.type === type} onChange={search} />
            {t(type)}
          </label>
        ))}
      </fieldset>
      <select className="search-form__year" name="year" aria-label={t('year')} defaultValue={filters.year} onChange={search}>
        <option value="">{t('year')}</option>
        {Number(filters.year) > maxYear && <option>{filters.year}</option>}
        {Array.from({ length: maxYear - 1799 }, (_, i) => <option key={i}>{maxYear - i}</option>)}
      </select>
    </div>
  </form>
}
