import type { ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { CardImage } from "@/shared/ui/skeleton/card-image";

import { Link } from '@/shared/i18n/navigation'
import { Title } from '@/shared/ui/title/title'

import './card-watching.scss'

type Series = { id: number; name: string; image: string | null; progress?: { seen: number; total: number } }

export function CardWatching({
  series,
  image,
  season,
  episode,
  description,
  future,
  newSeason,
  children,
}: {
  series: Series
  image?: string | null
  season?: number
  episode?: number
  description: string
  future?: string
  newSeason?: boolean
  children?: ReactNode
}) {
  const t = useTranslations('lists')
  const locale = useLocale()
  const home = useTranslations('home')
  const path = image || series.image
  const label = season && episode ? t('episodeLabel', { season, episode }) : ''
  return (
    <li className='card-watching'>
      {path && (
        <CardImage
          className='card-watching__image'
          fill
          unoptimized
          src={'https://image.tmdb.org/t/p/w780' + path}
          alt=''
        />
      )}
      {newSeason && <span className='card-watching__new'>NEW</span>}
      <Link className='card-watching__link' href={{ pathname: '/title/tv/' + series.id, query: season ? { season } : {} }}>
        <Title
          tag='h3'
          color='white'
        >
          {series.name}
        </Title>
        {label && <small className='card-watching__episode'>{label}</small>}
        <p className='card-watching__description'>{description}</p>
        {series.progress && <div className="card-watching__progress">
          <progress className="card-watching__bar" value={series.progress.seen} max={series.progress.total} aria-label={home('progress', series.progress)} />
          {home('progress', series.progress)}
        </div>}
        {future && <time className='card-watching__date' dateTime={future}>{new Date(future).toLocaleDateString(locale, { timeZone: 'UTC' })}</time>}
      </Link>
      {children}
    </li>
  )
}
