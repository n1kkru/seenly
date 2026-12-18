'use client'

import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'

import { type ReactNode, useRef } from 'react'

import { useTrackerChange } from '@/features/library/tracker'
import { Link } from '@/shared/i18n/navigation'
import { ButtonIcon } from '@/shared/ui/button-icon/button-icon'
import { Title } from '@/shared/ui/title/title'

export type Series = { id: number; name: string; image: string | null }

export function Carousel({ children, count }: { children: ReactNode; count: number }) {
  const t = useTranslations('lists')
  const rail = useRef<HTMLDivElement>(null)

  function move(direction: number) {
    const el = rail.current
    if (!el) return
    const end = el.scrollWidth - el.clientWidth
    const step = (el.firstElementChild?.getBoundingClientRect().width ?? 0) + parseFloat(getComputedStyle(el).columnGap)
    const wrap = direction > 0 ? el.scrollLeft >= end - 1 : el.scrollLeft < 1
    el.scrollTo({ left: wrap ? (direction > 0 ? 0 : end) : el.scrollLeft + step * direction })
  }
  return (
    <section
      className='watching'
      aria-label={t('WATCHING')}
    >
      <header>
        <Title tag='h2'>{t('WATCHING')}</Title>
        {count > 2 && (
          <>
            <ButtonIcon
              icon='chevronLeft'
              aria-label={t('previousSlide')}
              onClick={() => move(-1)}
            />
            <ButtonIcon
              icon='chevronRight'
              aria-label={t('nextSlide')}
              onClick={() => move(1)}
            />
          </>
        )}
      </header>
      <div
        ref={rail}
        className='watching__rail'
      >
        {children}
      </div>
    </section>
  )
}

export function Slide({
  series,
  image,
  season,
  episode,
  description,
  future,
  newSeason,
}: {
  series: Series
  image?: string | null
  season?: number
  episode?: number
  description: string
  future?: string
  newSeason?: boolean
}) {
  const t = useTranslations('lists')
  const locale = useLocale()
  const { pending, failed, save } = useTrackerChange({ kind: 'tv', id: series.id }, '/title/tv/' + series.id)
  const path = image || series.image
  const label = season && episode ? t('episodeLabel', { season, episode }) : ''
  return (
    <article className='watching__slide'>
      {path && (
        <Image
          fill
          unoptimized
          src={'https://image.tmdb.org/t/p/w780' + path}
          alt=''
        />
      )}
      {newSeason && <span className='watching__new'>NEW</span>}
      <Link href={{ pathname: '/title/tv/' + series.id, query: season ? { season } : {} }}>
        <Title
          tag='h3'
          color='white'
        >
          {series.name}
        </Title>
        {label && <small>{label}</small>}
        <p>{description}</p>
        {future && <time dateTime={future}>{new Date(future).toLocaleDateString(locale, { timeZone: 'UTC' })}</time>}
      </Link>
      {season && episode && !future && (
        <ButtonIcon
          icon='check'
          className='watching__mark'
          disabled={pending}
          title={t('seen')}
          aria-label={t('seen') + ' · ' + series.name + ' · ' + label}
          onClick={() => save({ action: 'episode', season, episode, state: 'seen' })}
        />
      )}
      {failed && <span role='alert'>{t('error')}</span>}
    </article>
  )
}
