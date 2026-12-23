'use client'

import { useLocale, useTranslations } from 'next-intl'

import { useState, useTransition } from 'react'

import type { Episode } from '@/entities/title/api/tmdb'
import { useRouter } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button/button'

import { type Target, updateTracker } from './actions'

import './tracker.scss'

import { Text } from '@/shared/ui/text/text'

export function useTrackerChange(target: Omit<Target, 'locale'>, ratingPath?: string) {
  const locale = useLocale()
  const [pending, start] = useTransition()
  const [failed, setFailed] = useState(false)
  const router = useRouter()
  function save(change: Parameters<typeof updateTracker>[1]) {
    setFailed(false)
    start(async () => {
      try {
        const result = await updateTracker({ ...target, locale }, change)
        if (result === 'login') router.push('/login')
        if (result === 'rate') {
          if (ratingPath) router.push(ratingPath)
          else document.getElementById('overall-rating')?.focus()
        }
        setFailed(result === 'error')
      } catch {
        setFailed(true)
      }
    })
  }
  return { pending, failed, save }
}

export function Rating({
  target,
  score,
  season,
  automatic,
  watched,
}: {
  target: Omit<Target, 'locale'>
  score: number | null
  season?: number
  automatic?: number | null
  watched?: boolean
}) {
  const t = useTranslations('lists')
  const { pending, failed, save } = useTrackerChange(target)
  const prompt = watched && !score && target.kind === 'tv'
  const label = season !== undefined ? t('seasonRating') : prompt ? t('rateSeries') : t('rating')

  return (
    <fieldset
      className='rating-picker'
      disabled={pending}
      id={season === undefined ? 'overall-rating' : undefined}
      tabIndex={season === undefined ? -1 : undefined}
    >
      <Text
        size={'18'}
        aria-live='polite'
      >
        {label} {score ? score + '/10' : automatic ? t('average', { score: automatic }) : ''}
      </Text>

      <div className='flex shrink-0 gap-2'>
        <div className='rating-picker__rating'>
          {Array.from({ length: 10 }, (_, index) => index + 1).map(value => (
            <Button
              className='rating-picker__value'
              variant='custom'
              key={value}
              aria-pressed={score === value}
              onClick={() => save({ action: 'rating', score: value, season })}
            >
              {value}
            </Button>
          ))}
        </div>
        {score && (
          <Button
            variant='text'
            className='rating-picker__reset'
            onClick={() => save({ action: 'rating', score: null, season })}
          >
            {automatic ? t('resetAverage') : t('clearRating')}
          </Button>
        )}
      </div>

      {failed && <p role='alert'>{t('error')}</p>}
    </fieldset>
  )
}

type Watch = { episodeNumber: number }

export function EpisodeList({
  target,
  tracking,
  season,
  episodes,
  watches,
  today,
  score,
}: {
  target: Omit<Target, 'locale'>
  tracking: boolean
  season: number
  episodes: Episode[]
  watches: Watch[]
  today: string
  score: number | null
}) {
  const t = useTranslations('lists')
  const c = useTranslations('catalogue')
  const locale = useLocale()
  const { pending, failed, save } = useTrackerChange(target)
  const [expanded, setExpanded] = useState(true)
  const states = new Set(watches.map(w => w.episodeNumber))
  const seen = episodes.filter(e => states.has(e.episode_number)).length
  const released = !episodes.some(e => e.air_date && e.air_date > today)
  const complete = released && episodes.length > 0 && seen === episodes.length
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' })
  return (
    <div className='episode-tracker'>
      {(tracking || watches.length > 0) && (
        <>
          <div className='episode-tracker__summary'>
            <strong>{t('progress', { seen, total: episodes.length })}</strong>
            {tracking && released && !complete && (
              <Button
                variant='custom'
                disabled={pending}
                onClick={() => save({ action: 'season', season })}
              >
                {t('markSeason')}
              </Button>
            )}
          </div>
          <progress
            value={seen}
            max={episodes.length}
            aria-label={t('seasonProgress')}
          />
        </>
      )}
      {failed && <p role='alert'>{t('error')}</p>}
      {tracking && !complete && <p className='episode-tracker__hint'>{t('finishSeason')}</p>}
      {complete && (
        <Rating
          target={target}
          season={season}
          score={score}
        />
      )}
      <Button
        className='episode-tracker__toggle'
        variant='outline'
        aria-expanded={expanded}
        aria-controls='season-episodes'
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? t('hideEpisodes') : t('showEpisodes')}
        <svg
          width='16'
          height='16'
          viewBox='0 0 16 16'
          aria-hidden='true'
        >
          <path
            d='m3 6 5 5 5-5'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
          />
        </svg>
      </Button>
      <ol
        className='episodes'
        id='season-episodes'
        hidden={!expanded}
      >
        {episodes.map(({ episode_number: number, name, air_date: airDate, runtime }) => {
          const state = states.has(number) ? 'seen' : undefined
          const future = airDate && airDate > today
          return (
            <li
              key={number}
              className={state ? 'episodes__item episodes__item_seen' : 'episodes__item'}
            >
              <div>
                <small>
                  {c('episode')} {number} ·{' '}
                  {airDate ? <time dateTime={airDate}>{date.format(new Date(airDate))}</time> : t('noDate')}
                  {runtime && runtime > 0 ? ' · ' + c('minutes', { value: runtime }) : null}
                </small>
                <strong>{name}</strong>
              </div>
              {tracking && !future ? (
                <div
                  role='group'
                  aria-label={c('episode') + ' ' + number}
                >
                  <Button
                    variant='custom'
                    disabled={pending}
                    className='episodes__action'
                    aria-pressed={Boolean(state)}
                    aria-label={state ? t('unwatch') : t('seen')}
                    onClick={() => save({ action: 'episode', season, episode: number, state: state ? null : 'seen' })}
                  >
                    <span className='episodes__label'>{t('seen')}</span>
                    {state && <span className='episodes__undo'>{t('unwatch')}</span>}
                  </Button>
                </div>
              ) : (
                <small>{future ? t('upcoming') : state ? t(state) : ''}</small>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
