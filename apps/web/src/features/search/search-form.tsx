'use client'

import { useTranslations } from 'next-intl'

import { useEffect, useEffectEvent, useRef, useTransition } from 'react'

import { useRouter } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button/button'
import { Text } from '@/shared/ui/text/text'

export function SearchForm({ query }: { query: string }) {
  const t = useTranslations('search')
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const input = useRef<HTMLInputElement>(null)
  const [pending, start] = useTransition()

  const initialQuery = useRef(query)
  const resumeSearch = useEffectEvent((value: string) => search(value))

  useEffect(() => {
    // The browser may already have accepted input before hydration.
    const value = input.current?.value
    if (value !== undefined && value !== initialQuery.current) {
      timer.current = setTimeout(() => resumeSearch(value), 300)
    }
    return () => clearTimeout(timer.current)
  }, [])

  useEffect(() => {
    const field = input.current
    if (field && !timer.current && !pending && field.value.trim() !== query) field.value = query
  }, [query, pending])

  function search(value: string) {
    clearTimeout(timer.current)
    timer.current = undefined
    const q = value.trim()
    start(() => router.replace({ pathname: '/search', query: q ? { q } : {} }, { scroll: false }))
  }

  return (
    <form
      className='catalogue-form'
      role='search'
      aria-busy={pending}
      onSubmit={event => {
        event.preventDefault()
        search(input.current?.value ?? '')
      }}
    >
      <input
        ref={input}
        type='search'
        name='q'
        defaultValue={query}
        maxLength={200}
        aria-label={t('placeholder')}
        placeholder={t('placeholder')}
        onChange={event => {
          clearTimeout(timer.current)
          const value = event.currentTarget.value
          if (!value) search('')
          else timer.current = setTimeout(() => search(value), 300)
        }}
      />
      <Button
        variant='custom'
        type='submit'
      >
        <Text tag='span'>{pending ? '…' : t('submit')}</Text>
      </Button>
    </form>
  )
}
